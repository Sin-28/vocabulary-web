import {
  Timestamp,
  serverTimestamp,
  doc,
  collection,
  query,
  orderBy,
  documentId,
  startAfter,
  limit,
  getDocsFromServer,
  getDocFromServer,
  runTransaction,
  type Firestore,
  type DocumentData,
  type DocumentSnapshot,
} from "firebase/firestore";
import {
  id,
  decode,
  type Kind,
  type Locator,
  type Reader,
  type RecordOf,
} from "./model.ts";
export function path<K extends Kind>(at: Locator<K>) {
  const key = id.parse(at.key);
  const { kind } = at;
  const space = () => {
    if (!("sid" in at)) throw Error("invalid");
    return "spaces/" + id.parse(at.sid);
  };
  const user = () => {
    if (!("uid" in at)) throw Error("invalid");
    return "users/" + id.parse(at.uid);
  };
  switch (kind) {
    case "refs":
      if (!("did" in at)) throw Error("invalid");
      return space() + "/decks/" + id.parse(at.did) + "/refs/" + key;
    case "notes":
      return user() + "/" + space() + "/notes/" + key;
    case "tags":
      return user() + "/tags/" + key;
    case "members":
    case "decks":
    case "words":
      return space() + "/" + kind + "/" + key;
    case "users":
    case "admins":
    case "approvals":
    case "requests":
    case "spaces":
      return kind + "/" + key;
    default:
      throw Error("invalid");
  }
}
function times(data: DocumentData, write: boolean): DocumentData {
  const copy = { ...data };
  for (const field of [
    "createdAt",
    "updatedAt",
    "addedAt",
    "decidedAt",
    "fetchedAt",
  ]) {
    if (field in copy) {
      const value = copy[field];
      if (!write && !(value instanceof Timestamp)) throw Error("invalid");
      copy[field] = write ? Timestamp.fromMillis(value) : value.toMillis();
    }
  }
  if (Array.isArray(copy.sources))
    copy.sources = copy.sources.map((v: DocumentData) => times(v, write));
  return copy;
}
export function converter<K extends Kind>(kind: K) {
  return {
    fromFirestore: (snap: DocumentSnapshot) =>
      snap.exists() ? decode(kind, times(snap.data(), false)) : null,
    toFirestore: (input: RecordOf<K>) => times(decode(kind, input), true),
  };
}
export function repository(db: Firestore, signal: AbortSignal) {
  function check() {
    signal.throwIfAborted();
    if (globalThis.navigator?.onLine === false) throw Error("offline");
  }
  const reader: Reader = {
    async read(at) {
      check();
      const snap = await getDocFromServer(doc(db, path(at)));
      check();
      return converter(at.kind).fromFirestore(snap);
    },
  };
  return {
    ...reader,
    async page(sid: string, after?: { stamp: Timestamp; key: string }) {
      check();
      const result = await getDocsFromServer(
        query(
          collection(db, "spaces", id.parse(sid), "words"),
          orderBy("updatedAt"),
          orderBy(documentId()),
          ...(after ? [startAfter(after.stamp, id.parse(after.key))] : []),
          limit(100),
        ),
      );
      check();
      const last = result.docs.at(-1);
      return {
        items: result.docs.map((row) => ({
          key: id.parse(row.id),
          value: converter("words").fromFirestore(row)!,
        })),
        cursor: last
          ? { stamp: last.get("updatedAt") as Timestamp, key: last.id }
          : undefined,
      };
    },
    async register(uid: string) {
      check();
      const ref = doc(db, "requests", id.parse(uid));
      await runTransaction(
        db,
        async (tx) => {
          const existing = await tx.get(ref);
          check();
          if (!existing.exists()) tx.set(ref, { state: "pending" });
          else decode("requests", existing.data());
        },
        { maxAttempts: 2 },
      );
      check();
    },
    async settings(
      uid: string,
      rev: number,
      locale: "ko" | "en",
      theme: "dark" | "light",
    ) {
      check();
      const ref = doc(db, "users", id.parse(uid));
      await runTransaction(
        db,
        async (tx) => {
          const old = converter("users").fromFirestore(await tx.get(ref));
          check();
          if ((old?.rev ?? 0) !== rev) throw Error("conflict");
          const data = decode("users", {
            locale,
            theme,
            rev: rev + 1,
            createdAt: old?.createdAt ?? 1,
            updatedAt: Math.max(old?.updatedAt ?? 0, Date.now()),
            deleted: false,
          });
          const fields = {
            locale: data.locale,
            theme: data.theme,
            rev: data.rev,
            updatedAt: serverTimestamp(),
          };
          if (old) tx.update(ref, fields);
          else
            tx.set(ref, {
              ...fields,
              createdAt: serverTimestamp(),
              deleted: false,
            });
        },
        { maxAttempts: 2 },
      );
      check();
    },
  };
}

import {
  Timestamp,
  serverTimestamp,
  doc,
  getDocFromServer,
  runTransaction,
  type Firestore,
  type DocumentData,
  type DocumentSnapshot,
} from "firebase/firestore";
import {
  id,
  schemas,
  decode,
  type Kind,
  type Locator,
  type Reader,
  type RecordOf,
} from "./model.ts";
export function path<K extends Kind>(at: Locator<K>) {
  const key = id.parse(at.key);
  const { kind } = at;
  if (!Object.hasOwn(schemas, kind)) throw Error("invalid");
  return kind + "/" + key;
}
function times(data: DocumentData, write: boolean): DocumentData {
  const copy = { ...data };
  for (const field of ["createdAt", "updatedAt", "decidedAt", "fetchedAt"]) {
    if (field in copy) {
      const value = copy[field];
      if (!write && !(value instanceof Timestamp)) throw Error("invalid");
      copy[field] = write ? Timestamp.fromMillis(value) : value.toMillis();
    }
  }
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
    async register(uid: string, email?: string) {
      check();
      const ref = doc(db, "requests", id.parse(uid));
      await runTransaction(
        db,
        async (tx) => {
          const existing = await tx.get(ref);
          check();
          if (!existing.exists())
            tx.set(ref, { state: "pending", ...(email ? { email } : {}) });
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
          if (old && rev === 0) return;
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

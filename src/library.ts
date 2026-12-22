import {
  collection,
  doc,
  orderBy,
  documentId,
  query,
  where,
  onSnapshot,
  limit,
  startAfter,
  getDocsFromServer,
  runTransaction,
  serverTimestamp,
  increment,
  type Firestore,
} from "firebase/firestore";
import { converter } from "./repository.ts";
import { id, decode, searchKey } from "./model.ts";
import type { Library, Action, Deck } from "./domain.ts";
export function library(
  db: Firestore,
  uid: string,
  signal: AbortSignal,
): Library {
  function check() {
    signal.throwIfAborted();
    if (globalThis.navigator?.onLine === false) throw Error("offline");
  }
  const deck = (k: string) => doc(db, "decks", id.parse(k));
  const word = (k: string) => doc(db, "words", id.parse(k));
  const time = serverTimestamp();
  const fresh = { createdAt: time, updatedAt: time, rev: 1, deleted: false };
  const bump = { updatedAt: time, rev: increment(1) };
  async function page(k: string, after?: string, key?: string, size = 40) {
    check();
    const result = await getDocsFromServer(
      query(
        collection(db, "words"),
        where("deck", "==", id.parse(k)),
        ...(key ? [where("normalized", "==", key)] : []),
        orderBy(documentId()),
        ...(after ? [startAfter(id.parse(after))] : []),
        limit(key ? 2 : size),
      ),
    );
    check();
    return result.docs.map((x) => ({
      ...converter("words").fromFirestore(x)!,
      id: id.parse(x.id),
    }));
  }
  async function mutate(a: Action) {
    check();
    const survivor = a.type === "drop" ? await owned(db, uid, a.old.id) : "";
    if (a.type === "drop" && !survivor) throw Error("last deck");
    await runTransaction(
      db,
      async (tx) => {
        check();
        if (a.type === "deck" || a.type === "drop") {
          const old = a.old;
          if (old) {
            const snap = converter("decks").fromFirestore(
              await tx.get(deck(old.id)),
            );
            if (!snap || snap.rev !== old.rev) throw Error("conflict");
          }
          check();
          if (a.type === "drop") {
            const remaining = await tx.get(deck(survivor));
            if (
              !remaining.exists() ||
              remaining.data().owner !== uid ||
              remaining.data().closing ||
              remaining.data().deleted
            )
              throw Error("conflict");
            tx.set(doc(db, "anchors", uid), { deck: survivor });
            tx.update(
              deck(a.old.id),
              a.old.closing
                ? { ...bump, deleted: true, name: "Deleted", description: "" }
                : { ...bump, closing: true },
            );
          } else {
            const data = decode("decks", {
              rev: 1,
              deleted: false,
              createdAt: 1,
              updatedAt: 1,
              owner: uid,
              readers: [uid],
              editors: [],
              count: 0,
              last: "",
              lastRev: 0,
              closing: false,
              name: a.name,
              description: a.description,
            });
            if (old)
              tx.update(deck(old.id), {
                ...bump,
                name: data.name,
                description: data.description,
              });
            else {
              tx.set(deck(a.id), { ...data, ...fresh });
              tx.set(doc(db, "anchors", uid), { deck: a.id });
            }
          }
          return;
        }
        const old = a.old;
        const source = old
          ? converter("words").fromFirestore(await tx.get(word(old.id)))
          : null;
        if (
          old &&
          (!source ||
            source.createdAt !== old.createdAt ||
            source.rev !== old.rev ||
            source.deck !== old.deck)
        )
          throw Error("conflict");
        check();
        function count(k: string, n: number, last: string, lastRev: number) {
          tx.update(deck(k), { ...bump, last, lastRev, count: increment(n) });
        }
        if (a.type === "remove" || a.type === "move") {
          count(a.old.deck, -1, a.old.id, a.old.rev);
          if (a.type === "remove") tx.delete(word(a.old.id));
          else {
            count(a.deck, 1, a.old.id, a.old.rev + 1);
            tx.update(word(a.old.id), { ...bump, deck: a.deck });
          }
          return;
        }
        const input = a.type === "save" ? a.data : source!;
        const { term, normalized, senses } = decode("words", {
          term: input.term,
          senses: input.senses,
          normalized: searchKey(input.term),
          deck: a.deck,
          rev: 1,
          createdAt: 1,
          updatedAt: 1,
          deleted: false,
        });
        if (a.type === "save" && old) {
          count(old.deck, 0, old.id, old.rev + 1);
          tx.update(word(old.id), { ...bump, term, normalized, senses });
        } else {
          count(a.deck, 1, a.id, 1);
          tx.set(word(a.id), {
            ...fresh,
            term,
            normalized,
            senses,
            deck: a.deck,
          });
        }
      },
      { maxAttempts: 3 },
    );
    check();
  }
  return {
    uid,
    page,
    async sorted(k, sort, size) {
      const direction = sort === "za" || sort === "new" ? "desc" : "asc";
      const field = sort === "az" || sort === "za" ? "normalized" : "createdAt";
      let cursor:
        import("firebase/firestore").QueryDocumentSnapshot | undefined;
      async function next(): Promise<import("./domain").SortedPage> {
        check();
        const result = await getDocsFromServer(
          query(
            collection(db, "words"),
            where("deck", "==", id.parse(k)),
            orderBy(field, direction),
            orderBy(documentId(), direction),
            ...(cursor ? [startAfter(cursor)] : []),
            limit(size),
          ),
        );
        check();
        cursor = result.docs.at(-1);
        return {
          rows: result.docs.map((x) => ({
            ...converter("words").fromFirestore(x)!,
            id: id.parse(x.id),
          })),
          next,
        };
      }
      return next();
    },
    watch(next, error) {
      check();
      // Listen only to the signed-in user's deck directory. Rebuild subsequent
      // windows when a boundary moves so a revoked deck cannot survive paging.
      const pages: Deck[][] = [];
      const stops: Array<() => void> = [];
      function trim(index: number) {
        pages.splice(index);
        for (const unsubscribe of stops.splice(index)) unsubscribe();
      }
      function listen(index: number, after?: string) {
        const q = query(
          collection(db, "decks"),
          where("readers", "array-contains", uid),
          where("deleted", "==", false),
          orderBy(documentId()),
          ...(after ? [startAfter(after)] : []),
          limit(200),
        );
        const unsubscribe = onSnapshot(
          q,
          { includeMetadataChanges: true },
          (snap) => {
            if (
              signal.aborted ||
              snap.metadata.fromCache ||
              snap.metadata.hasPendingWrites ||
              stops[index] !== unsubscribe
            )
              return;
            try {
              const data = snap.docs.map((x) => ({
                ...converter("decks").fromFirestore(x)!,
                id: id.parse(x.id),
              }));
              const boundary = data.length === 200 ? data[199]!.id : undefined;
              const prior = pages[index];
              if (
                prior &&
                data.length === prior.length &&
                data.every(
                  (b, i) =>
                    b.rev === prior[i]!.rev &&
                    b.id === prior[i]!.id &&
                    b.owner === prior[i]!.owner &&
                    JSON.stringify([b.readers, b.editors]) ===
                      JSON.stringify([prior[i]!.readers, prior[i]!.editors]),
                )
              )
                return;
              pages[index] = data;
              if (
                !boundary ||
                boundary !== prior?.at(-1)?.id ||
                !stops[index + 1]
              ) {
                trim(index + 1);
                if (boundary) listen(index + 1, boundary);
              }
              next(pages.flat());
            } catch (e) {
              error(e);
            }
          },
          error,
        );
        stops[index] = unsubscribe;
      }
      listen(0);
      const stop = () => trim(0);
      signal.addEventListener("abort", stop, { once: true });
      return () => {
        stop();
        signal.removeEventListener("abort", stop);
      };
    },
    async commit(a) {
      if (a.type !== "drop") return mutate(a);
      const old: Deck = { ...a.old };
      if (!old.closing) {
        await mutate(a);
        old.closing = true;
        old.rev++;
      }
      while (old.count) {
        const rows = await page(old.id);
        if (!rows.length) throw Error("conflict");
        for (const row of rows) {
          await mutate({ type: "remove", old: row });
          old.count--;
          old.rev++;
        }
      }
      await mutate({ type: "drop", old });
    },
  };
}
async function owned(db: Firestore, uid: string, exclude = "") {
  let cursor = "";
  for (;;) {
    const rows = await getDocsFromServer(
      query(
        collection(db, "decks"),
        where("readers", "array-contains", uid),
        where("deleted", "==", false),
        orderBy(documentId()),
        ...(cursor ? [startAfter(cursor)] : []),
        limit(200),
      ),
    );
    const found = rows.docs.find(
      (d) => d.id !== exclude && d.data().owner === uid && !d.data().closing,
    );
    if (found) return found.id;
    if (rows.size < 200) return "";
    cursor = rows.docs.at(-1)!.id;
  }
}
export async function ensureDeck(
  db: Firestore,
  uid: string,
  signal: AbortSignal,
  en: boolean,
) {
  signal.throwIfAborted();
  if (await owned(db, uid)) return "";
  const ref = doc(db, "anchors", uid);
  const target = doc(collection(db, "decks"));
  return runTransaction(db, async (tx) => {
    const anchor = await tx.get(ref);
    signal.throwIfAborted();
    if (anchor.exists()) return id.parse(anchor.data().deck);
    const time = serverTimestamp();
    tx.set(target, {
      owner: uid,
      readers: [uid],
      editors: [],
      name: en ? "My deck" : "내 단어장",
      description: "",
      count: 0,
      last: "",
      lastRev: 0,
      closing: false,
      rev: 1,
      createdAt: time,
      updatedAt: time,
      deleted: false,
    });
    tx.set(ref, { deck: target.id });
    return target.id;
  });
}

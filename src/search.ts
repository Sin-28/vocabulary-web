import { searchKey } from "./model.ts";
import type { Deck, Library, Word } from "./domain.ts";
export type Sort = "az" | "za" | "new" | "old";
export function matches(w: Word, key: string) {
  return (
    !key ||
    searchKey(w.term).includes(key) ||
    w.senses.some((s) => searchKey(s.ko).includes(key))
  );
}
export function compare(a: Word, b: Word, sort: Sort) {
  const dir = sort === "za" || sort === "new" ? -1 : 1;
  const field = sort === "az" || sort === "za" ? "normalized" : "createdAt";
  return (
    dir *
    (a[field] < b[field]
      ? -1
      : a[field] > b[field]
        ? 1
        : a.id < b.id
          ? -1
          : a.id > b.id
            ? 1
            : 0)
  );
}
// Merge authorized decks without fetching their entire contents.
export async function* browse(
  api: Library,
  decks: Deck[],
  sort: Sort,
  signal: AbortSignal,
) {
  const streams = decks
    .filter((d) => !d.closing && d.count)
    .map((d) => ({
      left: d.count,
      rows: [] as Word[],
      read: () => api.sorted(d.id, sort, decks.length === 1 ? 40 : 5),
    }));
  while (streams.length) {
    let winner = streams[0]!;
    for (const s of streams) {
      if (!s.rows.length) {
        signal.throwIfAborted();
        const page = await s.read();
        signal.throwIfAborted();
        s.rows = page.rows;
        if (!s.rows.length) throw Error("conflict");
        s.read = page.next;
      }
      if (compare(s.rows[0]!, winner.rows[0]!, sort) < 0) winner = s;
    }
    const word = winner.rows.shift()!;
    if (!--winner.left) streams.splice(streams.indexOf(winner), 1);
    yield word;
  }
}

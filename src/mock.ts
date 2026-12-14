import { compare } from "./search";
import type { Library, Deck, Word } from "./domain";
import { decode, searchKey } from "./model";
export function memory(size = 3): Library {
  const uid = "demo";
  const base = {
    createdAt: 1797206400000,
    updatedAt: 1797206400000,
    rev: 1,
    deleted: false,
  } as const;
  let decks: Deck[] = ["Everyday", "Travel"].map((name, i) => ({
    ...base,
    name,
    description: "",
    owner: uid,
    readers: [uid],
    editors: [],
    closing: false,
    last: "",
    lastRev: 0,
    count: i ? 0 : size,
    id: String(i),
  }));
  let words: Word[] = Array.from({ length: size }, (_, i) => {
    const term =
      ["take off", "light", "a very long expression for an ordinary day"][i] ??
      "sample " + i;
    return {
      ...base,
      term,
      deck: "0",
      normalized: searchKey(term),
      id: String(i),
      senses: i
        ? [{ ko: "빛" }]
        : [
            { ko: "이륙하다", pos: "동사", example: "We take off at noon." },
            { ko: "벗다" },
          ],
    };
  });
  let notify = () => {};
  return {
    uid,
    watch(cb) {
      notify = () => cb([...decks]);
      notify();
      return () => {
        notify = () => {};
      };
    },
    async sorted(deck, sort, size) {
      const data = words
        .filter((w) => w.deck === deck)
        .sort((a, b) => compare(a, b, sort));
      let i = 0;
      async function next(): Promise<import("./domain").SortedPage> {
        performance.mark("demo-page");
        return { rows: data.slice(i, (i += size)), next };
      }
      return next();
    },
    async page(deck, after, key, size = 40) {
      performance.mark("demo-page");
      const start = after ? words.findIndex((w) => w.id === after) + 1 : 0;
      const result: Word[] = [];
      for (
        let i = start;
        i < words.length && result.length < (key ? 2 : size);
        i++
      ) {
        const w = words[i]!;
        if (w.deck === deck && (!key || w.normalized === key)) result.push(w);
      }
      return result;
    },
    async commit(a) {
      const now = Date.now();
      if (a.type === "drop") {
        decks = decks.filter((b) => b.id !== a.old.id);
        words = words.filter((w) => w.deck !== a.old.id);
      } else if (a.type === "deck") {
        const old = a.old;
        const value = decode("decks", {
          ...base,
          owner: uid,
          readers: [uid],
          editors: [],
          closing: false,
          last: "",
          lastRev: 0,
          count: 0,
          name: a.name,
          description: a.description,
        });
        if (old)
          decks = decks.map((b) =>
            b.id === old.id
              ? {
                  ...b,
                  name: value.name,
                  description: value.description,
                  rev: b.rev + 1,
                }
              : b,
          );
        else decks.push({ ...value, id: a.id });
      } else if (a.type === "remove")
        words = words.filter((w) => w.id !== a.old.id);
      else {
        const old = a.type === "copy" ? undefined : a.old;
        const data = a.type === "save" ? a.data : a.old;
        const value = decode("words", {
          ...base,
          term: data.term,
          senses: data.senses,
          normalized: searchKey(data.term),
          deck: a.deck,
          createdAt: old?.createdAt ?? now,
          updatedAt: now,
          rev: (old?.rev ?? 0) + 1,
        });
        words = words
          .filter((w) => w.id !== old?.id)
          .concat({ ...value, id: old?.id ?? a.id });
      }
      decks = decks.map((b) => ({
        ...b,
        count: words.filter((w) => w.deck === b.id).length,
      }));
      notify();
    },
  };
}

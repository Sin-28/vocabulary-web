import { accountCache } from "./cache";
import { schemas, id } from "./model";
import type { Deck, Word } from "./domain";
import { z } from "zod";
const snapshot = z.strictObject({
  version: z.literal(2),
  uid: id,
  at: z.number().int().positive(),
  en: z.boolean(),
  dark: z.boolean(),
  decks: z.array(z.strictObject({ id, data: schemas.decks })),
  words: z.array(z.strictObject({ id, data: schemas.words })).max(2000),
});
export type Offline = {
  at: number;
  en: boolean;
  dark: boolean;
  decks: Deck[];
  words: Word[];
};
const pack = <T extends { id: string }>({ id, ...data }: T) => ({ id, data });
const key = "sin-offline";
const ready = "sin-offline-ready";
export function forget() {
  sessionStorage.removeItem(key);
  sessionStorage.removeItem(ready);
}
export function shelf(
  uid: string,
  store: ReturnType<typeof accountCache>,
  signal: AbortSignal,
) {
  const at = Date.now();
  let generation = 0;
  let pending = Promise.resolve();
  const enabled = () => sessionStorage.getItem(key) === uid;
  function invalidate() {
    generation++;
    sessionStorage.removeItem(ready);
  }
  async function read(): Promise<Offline | undefined> {
    if (!enabled() || sessionStorage.getItem(ready) !== uid) return;
    const parsed = snapshot.safeParse(await store.read("shelf"));
    if (!parsed.success || parsed.data.uid !== uid) return;
    const saved = parsed.data;
    if (Date.now() < saved.at || Date.now() - saved.at >= 604800000) return;
    const decks = saved.decks
      .map((x) => ({ ...x.data, id: x.id }))
      .filter((d) => !d.deleted && !d.closing && d.readers.includes(uid));
    const allowed = new Set(decks.map((d) => d.id));
    return {
      at: saved.at,
      en: saved.en,
      dark: saved.dark,
      decks,
      words: saved.words
        .map((x) => ({ ...x.data, id: x.id }))
        .filter((w) => allowed.has(w.deck)),
    };
  }
  function sync(decks: Deck[], words: Word[], en: boolean, dark: boolean) {
    invalidate();
    const revision = generation;
    const task = pending.then(async () => {
      if (signal.aborted || revision !== generation || !enabled()) return;
      const previous = snapshot.safeParse(await store.read("shelf"));
      const allowed = new Map(
        decks
          .filter((d) => !d.closing && !d.deleted && d.readers.includes(uid))
          .map((d) => [d.id, d]),
      );
      const keep = new Map<string, Word>();
      if (previous.success && previous.data.uid === uid) {
        const unchanged = new Set(
          previous.data.decks
            .filter((d) => allowed.get(d.id)?.rev === d.data.rev)
            .map((d) => d.id),
        );
        for (const w of previous.data.words)
          if (unchanged.has(w.data.deck))
            keep.set(w.id, { ...w.data, id: w.id });
      }
      for (const w of words)
        if (allowed.has(w.deck)) {
          keep.delete(w.id);
          keep.set(w.id, w);
        }
      if (signal.aborted || revision !== generation || !enabled()) return;
      const value = {
        version: 2,
        at,
        uid,
        en,
        dark,
        decks: [...allowed.values()].map(pack),
        words: [...keep.values()].slice(-2000).map(pack),
      };
      await store.write("shelf", value, at);
      if (!signal.aborted && revision === generation && enabled()) {
        sessionStorage.setItem(ready, uid);
        return value.words.length;
      }
    });
    pending = task.then(
      () => {},
      () => {},
    );
    return task;
  }
  return {
    enabled,
    invalidate,
    read,
    sync,
    enable() {
      sessionStorage.setItem(key, uid);
    },
  };
}
export type Shelf = ReturnType<typeof shelf>;

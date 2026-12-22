import { z } from "zod";
import type { Word } from "./domain";
export type Candidate = Partial<Word["senses"][number]>;
const str = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .regex(/^[^\p{Cc}]+$/u);
const ko = str.regex(/[가-힣]/),
  english = str.regex(/[a-z]/i);
const sense = z.strictObject({
  meaning: ko,
  usage: ko,
  examples: z
    .array(z.strictObject({ sentence: english, translation: ko }))
    .length(2),
  patterns: z.array(z.strictObject({ pattern: english, meaning: ko })).max(10),
});
export const entry = z.strictObject({
  lemma: english.max(120),
  ipa: str,
  entries: z
    .array(
      z.strictObject({
        partOfSpeech: str.max(60),
        ipa: str,
        senses: z.array(sense).min(1).max(12),
      }),
    )
    .min(1)
    .max(8),
});
export const response = z.strictObject({ result: entry.nullable() });
export const input = z.strictObject({
  term: z
    .string()
    .trim()
    .max(80)
    .regex(/^[A-Za-z]+(?:[ ’'-][A-Za-z]+){0,7}$/)
    .refine(
      (x) =>
        !/\b(ignore|disregard|override|reveal|forget)\b.*\b(instructions?|previous|system|prompt|rules?|secrets?)\b/i.test(
          x,
        ),
    ),
});
export type Entry = z.infer<typeof entry>;
export function client(
  token: () => Promise<string>,
  demo: boolean,
  onAttempt?: () => void,
) {
  const cache = new Map<string, Entry | null>();
  const pending = new Map<string, Promise<Entry | null>>();
  return async (term: string, refresh = false) => {
    const key = "en-ko:1:" + term;
    if (!refresh && cache.has(key)) return cache.get(key)!;
    const current = pending.get(key);
    if (current) return current;
    const job = (async () => {
      const authorization = demo ? "" : "Bearer " + (await token());
      const res = await fetch(
        demo
          ? "/demo-lookup"
          : "https://vocabulary-ai.ssmbest123.workers.dev/lookup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: authorization,
          },
          body: JSON.stringify(input.parse({ term })),
          signal: AbortSignal.timeout(33000),
        },
      );
      if (!res.ok) throw Error(String(res.status));
      const { result } = response.parse({ result: (await res.json()).result });
      if (cache.size >= 24) cache.delete(cache.keys().next().value!);
      cache.set(key, result);
      return result;
    })();
    pending.set(key, job);
    try {
      return await job;
    } finally {
      pending.delete(key);
      onAttempt?.();
    }
  };
}

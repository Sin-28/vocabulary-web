import { z } from "zod";
import type { Word } from "./domain";
export type Provider = "free" | "en" | "ko";
export type Candidate = Partial<Word["senses"][number]>;
const freeSchema = z.array(
  z.object({
    word: z.string(),
    meanings: z.array(
      z.object({
        partOfSpeech: z.string(),
        definitions: z.array(z.object({ example: z.string().optional() })),
      }),
    ),
  }),
);
const wikiSchema = z.object({
  parse: z.object({
    title: z.string(),
    revid: z.number().int().positive(),
    text: z.string(),
  }),
});
export function extract(
  source: Provider,
  data: unknown,
  term: string,
): Candidate[] {
  if (source === "free")
    return freeSchema
      .parse(data)
      .filter((x) => x.word.toLowerCase() === term.toLowerCase())
      .flatMap((x) =>
        x.meanings.flatMap((m) =>
          m.definitions.map((d) => ({
            pos: m.partOfSpeech,
            ...(d.example ? { example: d.example } : {}),
          })),
        ),
      )
      .slice(0, 30);
  if (
    z
      .object({ error: z.object({ code: z.literal("missingtitle") }) })
      .safeParse(data).success
  )
    return [];
  const { parse: p } = wikiSchema.parse(data);
  if (p.title.toLowerCase() !== term.toLowerCase()) return [];
  if (!Number.isSafeInteger(p.revid)) return [];
  const template = document.createElement("template");
  template.innerHTML = p.text;
  const root = template.content;
  root
    .querySelectorAll(
      "script,style,sup,.IPA,.reference,.mw-editsection,.citation,.quotation,blockquote,.citation-whole,.ref",
    )
    .forEach((x) => x.remove());
  const result: Candidate[] = [];
  let english = false,
    pos = "";
  const origin = source + "-" + p.revid;
  for (const el of root.querySelectorAll(
    "h2,h3,h4,h5,h6,ol>li,.translations [lang=ko],.NavContent [lang=ko]",
  )) {
    const value = el.textContent.trim();
    if (el.matches("h2")) {
      english = value === (source === "ko" ? "영어" : "English");
      pos = "";
      continue;
    }
    if (!english) continue;
    if (el.matches("h3,h4,h5,h6")) {
      if (value !== "Translations")
        pos =
          value.match(
            /^(Noun|Verb|Adjective|Adverb|Phrase|Idiom|Pronoun|Preposition|Conjunction|Interjection|Proper noun|명사|동사|형용사|부사|숙어|구|대명사|전치사|감탄사)(?:\s|$)/,
          )?.[1] ?? "";
      continue;
    }
    if (source === "en") {
      if (
        el.matches("li") ||
        el.parentElement?.closest("[lang=ko]") ||
        !/[가-힣]/.test(value)
      )
        continue;
      result.push({ ko: value, origin, ...(pos ? { pos } : {}) });
    } else {
      if (
        !el.matches("li") ||
        el.closest("ul,dd") ||
        !pos ||
        el.querySelector("cite")
      )
        continue;
      const line = el.cloneNode(true) as Element;
      line
        .querySelectorAll("ul,ol,dl,blockquote,table")
        .forEach((x) => x.remove());
      const ko = line.textContent.trim().split("\n")[0]!.trim();
      if (!/[가-힣]/.test(ko)) continue;
      const example = el
        .querySelector(
          ":scope > dl > dd .e-example[lang=en],:scope > ul > li .e-example[lang=en]",
        )
        ?.textContent.trim();
      result.push({
        ko,
        pos,
        origin,
        ...(example && /[a-z]/i.test(example) && !/[가-힣]/.test(example)
          ? { example }
          : {}),
      });
    }
    if (result.length >= 30) break;
  }
  return result.filter(
    (x) => x.ko && x.ko.length <= 1000 && !/[\r\n\t]/.test(x.ko),
  );
}
export const issues = {
  empty: ["결과 없음", "No results"],
  offline: ["오프라인", "Offline"],
  network: ["네트워크 연결 실패", "Network failure"],
  timeout: ["시간 초과", "Timeout"],
  rate: ["요청 제한", "Rate limited"],
  server: ["공급자 오류", "Provider error"],
  invalid: ["잘못된 응답", "Invalid response"],
  structure: ["지원하지 않는 구조", "Unsupported response"],
  unknown: ["원인 불명", "Unknown error"],
};
export type Result = {
  source: Provider;
  items: Candidate[];
  error?: keyof typeof issues;
};
const cooldown = new Map<Provider, number>();
export async function lookup(
  source: Provider,
  term: string,
  abort: AbortSignal,
): Promise<Result> {
  const fail = (error: keyof typeof issues): Result => ({
    source,
    items: [],
    error,
  });
  if (!navigator.onLine) return fail("offline");
  if ((cooldown.get(source) ?? 0) > Date.now()) return fail("rate");
  cooldown.set(source, Date.now() + 1200);
  const signal = AbortSignal.any([abort, AbortSignal.timeout(9000)]);
  const free = source === "free";
  const url = free
    ? "https://api.dictionaryapi.dev/api/v2/entries/en/" +
      encodeURIComponent(term)
    : "https://" +
      source +
      ".wiktionary.org/w/api.php?" +
      new URLSearchParams({
        action: "parse",
        page: term,
        format: "json",
        formatversion: "2",
        prop: "text|revid",
        origin: "*",
      });
  try {
    const res = await fetch(url, {
      signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      redirect: "error",
      headers: free
        ? {}
        : {
            "Api-User-Agent":
              "SinVocab/0.1 (https://github.com/Sin-28/vocabulary-web)",
          },
    });
    if (res.status === 429) {
      const retry = res.headers.get("Retry-After");
      const until =
        retry && /^\d+$/.test(retry)
          ? Date.now() + Number(retry) * 1000
          : Date.parse(retry ?? "");
      cooldown.set(source, Math.max(Date.now() + 60000, until || 0));
      return fail("rate");
    }
    if (res.status === 404) return fail("empty");
    if (!res.ok) return fail("server");
    const raw = await res.text();
    if (raw.length > 4_000_000) return fail("structure");
    const items = extract(source, JSON.parse(raw), term);
    return items.length ? { source, items } : fail("empty");
  } catch (e) {
    return fail(
      signal.aborted
        ? "timeout"
        : e instanceof SyntaxError
          ? "invalid"
          : e instanceof z.ZodError
            ? "structure"
            : e instanceof TypeError
              ? "network"
              : "unknown",
    );
  }
}

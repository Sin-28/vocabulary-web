/* global performance, AbortSignal, URLSearchParams, Audio, URL */
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route("http://localhost:4173/", (r) =>
    r.fulfill({ contentType: "text/html", body: "<title>PoC</title>" }),
  );
  await page.goto("http://localhost:4173/");
  await page.route("http://localhost:4173/**", (r) => r.abort());
  page.on("requestfailed", (r) =>
    console.error(new URL(r.url()).hostname, r.failure().errorText),
  );
  page.on("response", (r) => {
    if (r.status() === 429) stopped.add("all");
    if (r.status() >= 400) console.error(r.status(), new URL(r.url()).hostname);
  });
  const terms = process.argv.slice(2);
  const prior = readFileSync("poc/sample.jsonl", "utf8")
    .trim()
    .split("\n")
    .map((x) => JSON.parse(x));
  const stopped = new Set();
  const run = async (langs) => {
    for (const word of terms.length
      ? terms
      : readFileSync("poc/terms.txt", "utf8").trim().split(/[,\n]/)) {
      if (!word.trim() || word.length > 120) continue;
      for (const lang of langs) {
        if (
          !terms.length &&
          !process.env.REFRESH &&
          prior.some((x) => x.word === word && x.lang === lang)
        )
          continue;
        if (stopped.size) return;
        const result = await page.evaluate(
          async ({ word, lang }) => {
            const free = lang === "free";
            const url = free
              ? "https://api.dictionaryapi.dev/api/v2/entries/en/" +
                encodeURIComponent(word)
              : "https://" +
                lang +
                ".wiktionary.org/w/api.php?" +
                new URLSearchParams({
                  action: "parse",
                  page: word,
                  redirects: "1",
                  format: "json",
                  formatversion: "2",
                  prop: "text|revid",
                  origin: "*",
                });
            const t = performance.now();
            try {
              const res = await fetch(url, {
                credentials: "omit",
                signal: AbortSignal.timeout(9000),
                headers: free
                  ? {}
                  : {
                      "Api-User-Agent":
                        "SinVocab/0.1 (https://github.com/Sin-28/vocabulary-web)",
                    },
              });
              if (!res.ok)
                return {
                  status: res.status,
                  ms: Math.round(performance.now() - t),
                };
              const data = await res.json();
              const ms = Math.round(performance.now() - t);
              if (data.error) return { status: data.error.code, ms };
              if (free) {
                const ph = data.flatMap((x) => x.phonetics),
                  defs = data.flatMap((x) =>
                    x.meanings.flatMap((y) => y.definitions),
                  );
                const clip = ph.find(
                  (x) =>
                    x.audio?.startsWith("https://api.dictionaryapi.dev/") &&
                    x.license,
                );
                let audio = false,
                  mime;
                if (
                  clip &&
                  [
                    "apple",
                    "lead",
                    "robust",
                    "look after",
                    "run",
                    "equipment",
                    "read",
                    "set",
                  ].includes(word)
                ) {
                  try {
                    const a = await fetch(clip.audio, {
                      redirect: "error",
                      signal: AbortSignal.timeout(6000),
                    });
                    mime = a.headers.get("content-type");
                    if (a.ok && mime.startsWith("audio/")) {
                      const player = new Audio(
                        URL.createObjectURL(await a.blob()),
                      );
                      player.muted = true;
                      await player.play();
                      audio = true;
                    }
                  } catch {
                    audio = false;
                  }
                }
                return {
                  ms,
                  license: data[0].license?.name,
                  clip: clip?.license?.name,
                  mime,
                  audio,
                  ipa: ph.some((x) => /^\/.+\/$/.test(x.text)),
                  pos: data.some((x) => x.meanings.some((y) => y.partOfSpeech)),
                  defs: defs.length,
                  examples: defs.filter((x) => x.example).length,
                };
              }
              const template = globalThis.document.createElement("template");
              template.innerHTML = data.parse.text;
              const doc = template.content;
              const h = [...doc.querySelectorAll("h2")].find(
                (x) =>
                  x.textContent.trim() === (lang === "ko" ? "영어" : "English"),
              );
              if (!h) return { ms, status: "no-English" };
              const section = globalThis.document.createElement("section");
              for (
                let el = h.parentElement.nextElementSibling;
                el && !el.matches("h2,.mw-heading2") && !el.querySelector("h2");
                el = el.nextElementSibling
              )
                section.append(el.cloneNode(true));
              const defs = [...section.querySelectorAll("ol > li")].filter(
                (x) => !x.closest("ul,dd"),
              );
              const ko =
                lang === "ko"
                  ? defs.filter((x) =>
                      /[가-힣]/.test(x.textContent.split("\n")[0]),
                    ).length
                  : 0;
              return {
                ms,
                rev: data.parse.revid,
                ko,
                defs: defs.length,
                ipa: [...section.querySelectorAll(".IPA")].some((x) =>
                  /^\/.+\/$/.test(x.textContent.trim()),
                ),
                pos: [...section.querySelectorAll("h3,h4,h5")].some((x) =>
                  /^(Noun|Verb|Adjective|Adverb|Phrase|Idiom|명사|동사|형용사|부사|숙어|구)( |$)/.test(
                    x.textContent,
                  ),
                ),
                examples: section.querySelectorAll(
                  '.h-usage-example [lang="en"],.e-example[lang="en"]',
                ).length,
                clips: section.querySelectorAll("audio").length,
              };
            } catch (e) {
              return { status: e.name };
            }
          },
          { word, lang },
        );
        console.log(JSON.stringify({ word, lang, ...result }));
        if (
          [429, 403, "TypeError", "TimeoutError", "ratelimited"].includes(
            result.status,
          )
        )
          stopped.add(lang);
        await new Promise((resolve) => globalThis.setTimeout(resolve, 1600));
      }
    }
  };
  await Promise.all([run(["free"]), run(["ko"]), run(["en"])]);
} finally {
  await browser.close();
}

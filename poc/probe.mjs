/* global AbortSignal, URLSearchParams, document */
import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch();
try {
  const p = await b.newPage();
  await p.route("http://localhost:4173/", (r) =>
    r.fulfill({ contentType: "text/html", body: "<title>probe</title>" }),
  );
  await p.goto("http://localhost:4173/");
  const results = await p.evaluate(async () => {
    async function wiki(lang, args) {
      const r = await fetch(
        "https://" +
          lang +
          ".wiktionary.org/w/api.php?" +
          new URLSearchParams({
            origin: "*",
            format: "json",
            formatversion: 2,
            ...args,
          }),
        {
          signal: AbortSignal.timeout(9000),
          credentials: "omit",
          headers: {
            "Api-User-Agent":
              "SinVocab/0.1 (https://github.com/Sin-28/vocabulary-web)",
          },
        },
      );
      if (!r.ok) throw Error(String(r.status));
      const result = await r.json();
      if (result.error) throw Error(result.error.code);
      return result;
    }
    const sleep = () => new Promise((r) => globalThis.setTimeout(r, 1600));
    const redirects = await wiki("ko", {
      action: "query",
      list: "allpages",
      apfrom: "apple",
      apfilterredir: "redirects",
      aplimit: 50,
    });
    await sleep();
    const alias = redirects.query.allpages[0]?.title ?? "사과";
    const resolved = await wiki("ko", {
      action: "query",
      titles: alias,
      redirects: 1,
    });
    await sleep();
    const t = globalThis.performance.now();
    const requests = await Promise.allSettled(
      ["ko", "en", "free"].map(async (provider) => {
        if (provider === "free") {
          const r = await fetch(
            "https://api.dictionaryapi.dev/api/v2/entries/en/apple",
            { signal: AbortSignal.timeout(9000) },
          );
          const records = await r.json();
          return {
            provider,
            term: records[0].word,
            ipa: records.some((r) =>
              r.phonetics.some((x) => /^\/.+\/$/.test(x.text)),
            ),
            pos: records.some((x) =>
              x.meanings.some((y) => y.partOfSpeech === "noun"),
            ),
          };
        }
        const { parse } = await wiki(provider, {
          action: "parse",
          page: "apple",
          prop: "text",
          section: 0,
        });
        return { provider, term: parse.title, leadOnly: !!parse.text };
      }),
    );
    const latency = Math.round(globalThis.performance.now() - t);
    if (requests.some((x) => x.status === "rejected"))
      throw Error("provider failure");
    await sleep();
    const { parse } = await wiki("ko", {
      action: "parse",
      page: "apple",
      prop: "text|revid",
    });
    const tpl = document.createElement("template");
    tpl.innerHTML = parse.text;
    const head = tpl.content.querySelector('h2[id="영어"]');
    let meaning = false;
    for (
      let el = head.parentElement.nextElementSibling;
      el && !el.querySelector("h2");
      el = el.nextElementSibling
    ) {
      if (
        [...el.querySelectorAll("ol>li")].some((x) =>
          x.textContent.includes("사과"),
        )
      )
        meaning = true;
    }
    return {
      redirect: !!resolved.query.redirects?.length,
      meaning,
      latency,
      providers: requests.map((x) => x.value),
    };
  });
  console.log(results);
  assert.ok(
    results.redirect &&
      results.meaning &&
      results.providers.every((x) => x.term === "apple"),
  );
} finally {
  await b.close();
}

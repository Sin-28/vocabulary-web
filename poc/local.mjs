/* global indexedDB, performance, navigator */
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { statSync, readdirSync } from "node:fs";
const size = (p) =>
  statSync(p).isDirectory()
    ? readdirSync(p).reduce((s, x) => s + size(p + "/" + x), 0)
    : statSync(p).size;
console.log("dist", size("dist"));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route("http://localhost:4173/", (r) =>
    r.fulfill({ contentType: "text/html", body: "<title>local</title>" }),
  );
  await page.goto("http://localhost:4173/");
  console.log(browser.version());
  const cdp = await page.context().newCDPSession(page);
  for (const n of [1000, 10000, 20000, 50000, 100000]) {
    await cdp.send("HeapProfiler.collectGarbage");
    const base = (await cdp.send("Runtime.getHeapUsage")).usedSize;
    const result = await page.evaluate(async (n) => {
      const req = (r) =>
        new Promise((ok, fail) => {
          r.onsuccess = () => ok(r.result);
          r.onerror = () => fail(r.error);
        });
      const open = indexedDB.open("poc-a");
      open.onupgradeneeded = () => open.result.createObjectStore("data");
      const db = await req(open);
      const tx = (mode, fn) =>
        new Promise((ok, fail) => {
          const t = db.transaction("data", mode);
          t.oncomplete = () => ok();
          t.onabort = () => fail(t.error);
          fn(t.objectStore("data"));
        });
      const row = (i) => ({
        id: "w" + i,
        term: "Sample " + i,
        senses: [
          {
            id: "s1",
            ko: "의미 " + i,
            pos: "noun",
            example: "Test sample " + i,
          },
          { id: "s2", ko: "예시 " + i },
        ],
        source: { provider: "synthetic", revision: 1 },
        createdAt: 1,
        updatedAt: 2,
        rev: 1,
      });
      const ref = { addedAt: 1, updatedAt: 2, rev: 1 },
        meta = { star: true, tags: ["t1", "t2"], memo: "memo", rev: 1 };
      const start = performance.now();
      await tx("readwrite", (s) => {
        for (let i = 0; i < n; i++)
          s.put({ word: row(i), ref, meta: { ...meta, star: i % 2 === 0 } }, i);
      });
      const write = performance.now() - start;
      const storage = (await navigator.storage.estimate()).usageDetails
        .indexedDB;
      const t = performance.now();
      const data = await req(
        db.transaction("data").objectStore("data").getAll(),
      );
      const load = performance.now() - t;
      const metrics = {};
      function timed(key, fn) {
        const t = performance.now();
        const val = fn();
        metrics[key] = +(performance.now() - t).toFixed(2);
        return val;
      }
      const json = JSON.stringify(data);
      timed("parse", () => JSON.parse(json));
      const norm = (s) =>
        s.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();
      const idx = timed("index", () =>
        data.map(({ word, meta }) => ({
          en: norm(word.term),
          ko: word.senses.map((s) => norm(s.ko)),
          meta,
        })),
      );
      const en = timed("en", () => idx.filter((x) => x.en.includes("ple 9")));
      const ko = timed("ko", () =>
        idx.filter((x) => x.ko.some((s) => s.includes("시 9"))),
      );
      if (en.length !== ko.length || !ko.length) throw Error("search");
      timed("filter", () =>
        idx.filter((x) => x.meta.star && x.meta.tags.includes("t2")),
      );
      const cmp = new Intl.Collator("en").compare;
      timed("sort", () => idx.slice().sort((a, b) => cmp(a.en, b.en)));
      timed("duplicate", () => idx.filter((x) => x.en === "sample 77"));
      globalThis.retained = [idx, data];
      db.close();
      return {
        n,
        write: Math.round(write),
        load: Math.round(load),
        storage,
        ...metrics,
        bytes: [row(99999), ref, meta].map(
          (x) => new globalThis.Blob([JSON.stringify(x)]).size,
        ),
      };
    }, n);
    await cdp.send("HeapProfiler.collectGarbage");
    console.log(
      JSON.stringify({
        ...result,
        heap: (await cdp.send("Runtime.getHeapUsage")).usedSize - base,
      }),
    );
    await page.evaluate(() => {
      delete globalThis.retained;
    });
  }
  await page.context().setOffline(true);
  const checks = await page.evaluate(async () => {
    const req = (r) =>
      new Promise((ok, fail) => {
        r.onsuccess = () => ok(r.result);
        r.onerror = () => fail(r.error);
      });
    const db = await req(indexedDB.open("poc-a"));
    let active = "a",
      epoch = 1;
    function cache(uid, version, write = false) {
      if (
        uid !== active ||
        uid !== "a" ||
        version !== epoch ||
        (write && !navigator.onLine)
      )
        return null;
      return req(db.transaction("data").objectStore("data").get(0));
    }
    const checks = [
      !!(await cache("a", 1)),
      !cache("b", 1),
      !cache("a", 1, true),
    ];
    epoch++;
    await req(db.transaction("data", "readwrite").objectStore("data").clear());
    checks.push(!cache("a", 1), !(await cache("a", 2)));
    active = "b";
    db.close();
    await req(indexedDB.deleteDatabase("poc-a"));
    checks.push(
      !cache("a", 2),
      !(await indexedDB.databases()).some((x) => x.name === "poc-a"),
    );
    return checks;
  });
  assert.deepEqual(checks, Array(7).fill(true));
  console.log("O01 isolation, offline, purge, switch PASS");
} finally {
  await browser.close();
}

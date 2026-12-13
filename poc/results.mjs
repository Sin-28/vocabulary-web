import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const terms = readFileSync("poc/terms.txt", "utf8").trim().split(/[,\n]/);
const data = readFileSync("poc/sample.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((x) => JSON.parse(x));
const rows = [];
for (const lang of ["free", "ko", "en", "union"]) {
  const totals = {
    lang,
    found: 0,
    ko: 0,
    ipa: 0,
    pos: 0,
    examples: 0,
    clips: 0,
    core: 0,
    multi: 0,
    expression: 0,
    defs: 0,
  };
  const times = [];
  for (const word of terms) {
    const hits = data.filter(
      (x) => x.word === word && (lang === "union" || x.lang === lang),
    );
    assert.equal(hits.length, lang === "union" ? 3 : 1, word + " " + lang);
    const good = hits.filter((x) => !x.status && x.defs > 0);
    if (lang !== "union" && hits[0].ms) times.push(hits[0].ms);
    if (!good.length) continue;
    totals.found++;
    if (word.includes(" ")) totals.expression++;
    if (good.some((x) => x.defs > 1)) totals.multi++;
    for (const k of ["ko", "ipa", "pos", "examples", "clips"])
      if (good.some((x) => (k === "clips" ? x.clip || x.clips : x[k])))
        totals[k]++;
    if (["ko", "ipa", "pos", "examples"].every((k) => good.some((x) => x[k])))
      totals.core++;
    totals.defs += good.reduce((s, x) => s + x.defs, 0);
  }
  times.sort((a, b) => a - b);
  rows.push({
    ...totals,
    n: times.length,
    p50: times[Math.ceil(times.length * 0.5) - 1],
    p95: times[Math.ceil(times.length * 0.95) - 1],
  });
}
console.table(rows);
for (const lang of ["free", "ko", "en"]) {
  const sample = data.filter((x) => x.lang === lang && terms.includes(x.word));
  console.log(
    lang,
    "ko/ex examples",
    sample.reduce((s, x) => s + (x.ko || 0), 0),
    sample.reduce((s, x) => s + (x.examples || 0), 0),
  );
}

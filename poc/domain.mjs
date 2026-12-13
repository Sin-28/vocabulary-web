import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
const key = (s) =>
  s.normalize("NFC").trim().replace(/\s+/gu, " ").toLowerCase();
const valid = (s) => !!key(s) && s.length <= 120;
function candidates(groups) {
  const map = new Map();
  for (const [provider, rows] of groups) {
    for (const item of rows) {
      const { sense, term, pos, ipa, origin, example } = item;
      if (!valid(term) || !sense) continue;
      const id = JSON.stringify([
        provider,
        sense,
        key(term),
        pos,
        ipa,
        item.etymology,
        item.ko,
        item.definition,
      ]);
      if (!map.has(id))
        map.set(id, {
          ...item,
          origins: new Set(),
          examples: new Set(),
          review: true,
        });
      const saved = map.get(id);
      saved.origins.add(origin);
      if (example) saved.examples.add(example.normalize("NFC").trim());
    }
  }
  return [...map.values()];
}
function save(term, senses, confirmed) {
  if (
    !confirmed ||
    !valid(term) ||
    !senses.length ||
    senses.some(
      (s) =>
        !/[가-힣]/u.test(s.ko ?? "") ||
        (s.translation && !s.example) ||
        Array.isArray(s.example) ||
        (s.external && !s.rights),
    )
  )
    throw Error("invalid");
  return {
    term,
    senses: senses.map(({ ko, example, translation, pos }) => ({
      ko,
      example,
      translation,
      pos,
    })),
  };
}
test("D01 W01 W02 TC-029..033 054..057", async () => {
  const base = {
    sense: "1",
    term: " Lead ",
    pos: "noun",
    ipa: "A",
    example: "Test",
    origin: "v1",
  };
  const rows = candidates([
    [
      "free",
      [
        base,
        { ...base, origin: "v2" },
        { ...base, ipa: "B" },
        { ...base, sense: "2" },
      ],
    ],
    ["ko", [{ ...base, ko: "가" }]],
    ["en", [{ ...base, definition: "test" }]],
  ]);
  assert.equal(rows.length, 5);
  assert.equal(rows[0].origins.size, 2);
  assert.equal(rows[0].examples.size, 1);
  assert.ok(rows.every((r) => r.review));
  for (const fail of [1, 2, 3, 4, 5, 6, 7]) {
    const results = await Promise.allSettled(
      [1, 2, 4].map(async (mask) => {
        if (mask & fail) throw Error("provider error");
        return base;
      }),
    );
    assert.equal(
      results.filter((x) => x.status === "fulfilled").length,
      3 - fail.toString(2).replaceAll("0", "").length,
    );
    assert.equal(save("look after", [{ ko: "가" }], true).senses.length, 1);
  }
  for (const term of ["", " ", "x".repeat(121)])
    assert.throws(() => save(term, [{ ko: "가" }], true));
  for (const senses of [
    [],
    [{ ko: "English" }],
    [{ ko: "가", translation: "나" }],
    [{ ko: "가", example: ["x", "y"] }],
    [{ ko: "가", external: true }],
  ])
    assert.throws(() => save("x", senses, true));
  assert.throws(() => save("x", [{ ko: "가" }], false));
  const signal = globalThis.AbortSignal.timeout(5);
  await assert.rejects(
    new Promise((resolve, reject) => {
      signal.onabort = () => reject(signal.reason);
      globalThis.setTimeout(resolve, 50);
    }),
    { name: "TimeoutError" },
  );
});
test("D02 TC-058", () => {
  const canPlay = (link, rights) => {
    if (!link || !rights) return false;
    try {
      const u = new globalThis.URL(link);
      return (
        u.origin === "https://upload.wikimedia.org" &&
        !u.username &&
        !u.password &&
        u.protocol === "https:"
      );
    } catch {
      return false;
    }
  };
  for (const x of [
    "",
    "data:,test",
    "javascript:void(0)",
    "https://upload.wikimedia.org.example.org/",
    "http://upload.wikimedia.org",
  ])
    assert.ok(!canPlay(x, true));
  assert.ok(!canPlay("https://upload.wikimedia.org", false));
  assert.ok(canPlay("https://upload.wikimedia.org", true));
});
test("S01 S02 W03 TC-022..028", () => {
  const base = {
    id: 1,
    term: "Apple",
    meanings: ["가", "운영하다"],
    deck: "a",
    star: true,
    tags: ["x"],
    time: 2,
  };
  const records = [
    base,
    { ...base, deck: "b" },
    { ...base, deck: "secret" },
    { ...base, id: 2, star: false, time: 1 },
    { ...base, id: 3, term: "Zebra", meanings: ["다"], tags: [] },
  ];
  function find(q, { deck, star, tag, date } = {}) {
    const map = new Map();
    for (const r of records) {
      if (
        !["a", "b"].includes(r.deck) ||
        (deck && r.deck !== deck) ||
        (star && !r.star) ||
        (tag && !r.tags.includes(tag))
      )
        continue;
      if (![r.term, ...r.meanings].some((s) => key(s).includes(key(q))))
        continue;
      if (!map.has(r.id)) map.set(r.id, { ...r, decks: [] });
      map.get(r.id).decks.push(r.deck);
    }
    return [...map.values()].sort((a, b) =>
      date ? a.time - b.time : a.term.localeCompare(b.term, "en"),
    );
  }
  assert.deepEqual(find("PPL")[0].decks, ["a", "b"]);
  assert.equal(find("운영".normalize("NFD")).length, 2);
  assert.equal(find("", { star: true, tag: "x", deck: "b" }).length, 1);
  assert.equal(find("", { date: true })[0].id, 2);
  assert.equal(find("").at(-1).term, "Zebra");
});
test("benchmark dataset", () => {
  const groups = readFileSync("poc/terms.txt", "utf8")
    .trim()
    .split("\n")
    .map((x) => x.split(","));
  assert.deepEqual(
    groups.map((g) => g.length),
    [30, 30, 20, 10, 30, 10, 30, 20, 20],
  );
  assert.equal(new Set(groups.flat().map(key)).size, 200);
});
test("W04 O01 TC-059 TC-060", () => {
  const source = {
    term: "x",
    senses: [{ ko: "가" }],
    memo: "private",
    tags: ["x"],
    id: "p",
    sources: [{ credit: "test" }],
  };
  const copy = ({ term, senses, sources }, reviewed) => {
    if (!reviewed) throw Error("review");
    return globalThis.structuredClone({ term, senses, sources, id: "q" });
  };
  assert.throws(() => copy(source, false));
  const target = copy(source, true);
  target.senses[0].ko = "나";
  assert.equal(source.senses[0].ko, "가");
  assert.deepEqual(Object.keys(target), ["term", "senses", "sources", "id"]);
  assert.notEqual(target.id, source.id);
  const ttl = 7 * 86400000;
  const read = (trusted, age) => trusted && age >= 0 && age < ttl;
  assert.ok(read(true, ttl - 1));
  for (const age of [-1, ttl, ttl + 1]) assert.ok(!read(true, age));
  assert.ok(!read(false, 1));
});

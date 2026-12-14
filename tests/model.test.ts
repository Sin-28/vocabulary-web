import { test, expect } from "vitest";
import { config } from "../src/config";
import { decode, permitted, searchKey } from "../src/model";
import { failure, formats, translate } from "../src/messages";
import { previewReader } from "../src/mock";
import { path } from "../src/repository";
const word = {
  term: "  New   York ",
  rev: 1,
  updatedAt: 2,
  createdAt: 1,
  deleted: false,
  refCount: 0,
  senses: [
    {
      id: "a",
      ko: "뉴욕",
      pos: "noun",
      example: { en: "New York.", translation: "뉴욕." },
    },
    { id: "b", ko: "뉴욕주" },
  ],
  pronunciations: [{ id: "p", ipa: "njuː" }],
};
test("C01 W01 W02 W03 D02 strict boundary", () => {
  const saved = decode("words", word);
  expect(saved.term).toBe("New York");
  expect(searchKey(word.term)).toBe("new york");
  expect(searchKey("Cafe\u0301")).toBe("café");
  for (const patch of [
    { rev: 0 },
    { updatedAt: 0 },
    { deleted: 0 },
    { refCount: -1 },
    { term: " " },
    { term: "한글" },
    { senses: [] },
    { senses: [{ ko: "only", id: "s" }] },
    { senses: [word.senses[0], word.senses[0]] },
    { senses: [{ ko: "뜻", id: "x", example: [] }] },
    { audio: "bad" },
    { pronunciations: [{ id: "p", ipa: "https://invalid" }] },
    {
      senses: Array.from({ length: 50 }, (_, i) => ({
        id: String(i),
        ko: "뜻".repeat(1000),
      })),
    },
  ])
    expect(() => decode("words", { ...word, ...patch })).toThrow();
});
test("R04 W05 paths and preview read contract", async () => {
  const at = { kind: "words", key: "w", sid: "s" } as const;
  const reader = previewReader(new Map([[JSON.stringify(at), word]]));
  expect((await reader.read(at))?.term).toBe("New York");
  expect(await reader.read({ ...at, sid: "b" })).toBeNull();
  expect(path({ kind: "notes", key: "w", uid: "u", sid: "s" })).toBe(
    "users/u/spaces/s/notes/w",
  );
  expect(() => path({ ...at, sid: "../x" })).toThrow();
});
test("R01 C03 O01 independent guards", () => {
  expect(permitted(false, true, "Owner", "home", true)).toBe(false);
  expect(permitted(true, true, null, "edit", true)).toBe(false);
  expect(permitted(true, false, "Viewer", "edit", true)).toBe(false);
  expect(permitted(true, false, "Editor", "edit", true)).toBe(true);
  expect(permitted(true, false, "Owner", "admin", true)).toBe(false);
  expect(permitted(true, true, "Owner", "edit", false)).toBe(false);
});
test("R02 R04 environment isolation", () => {
  const env = {
    VITE_APP_MODE: "production",
    VITE_PROJECT_ID: "example",
    VITE_WEB_KEY: "sample",
    VITE_APP_ID: "app",
    VITE_AUTH_DOMAIN: "example.firebaseapp.com",
  };
  expect(config(false, "development", {})).toBeNull();
  expect(config(false, "test", env)?.options.projectId).toBe("demo-vocabulary");
  expect(config(true, "production", env)?.emulator).toBe(false);
  for (const VITE_APP_MODE of ["prototype", "emulator", ""])
    expect(() =>
      config(true, "production", { ...env, VITE_APP_MODE }),
    ).toThrow();
  expect(() => config(false, "development", env)).toThrow();
});
test("R01 sanitized failures and locale", () => {
  for (const [code, label] of [
    ["auth/popup-blocked", "popup"],
    ["auth/popup-closed-by-user", "cancelled"],
    ["auth/user-token-expired", "expired"],
    ["resource-exhausted", "quota"],
    ["permission-denied", "denied"],
  ]) {
    const key = failure(Object.assign(Error("sensitive"), { code }));
    expect(key).toBe(label);
    expect(translate(key, true)).not.toContain("sensitive");
  }
  expect(formats(true).number.format(1000)).toBe("1,000");
});

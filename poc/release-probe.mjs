// Run after the production build. Never print bundle contents.
import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
const files = readdirSync("dist/assets").filter((name) => name.endsWith(".js"));
assert(files.length);
const code = files
  .map((name) => readFileSync("dist/assets/" + name, "utf8"))
  .join("\n");
assert(code.includes("https://vocabulary-ai.ssmbest123.workers.dev/lookup"));
assert(
  !/GEMINI_API_KEY|GROQ_API_KEY|api\.groq\.com|generativelanguage\.googleapis\.com|dictionaryapi\.dev|wiktionary\.org\/w\/api/.test(
    code,
  ),
);
console.log("AI03 client endpoint isolation passed");

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const read = (file) => fs.readFileSync(file, "utf8");
const rows = (name) =>
  read("docs/project/REQUIREMENTS_" + name + ".md")
    .split("\n")
    .filter((line) => /^\| [A-Z]\d\d /.test(line))
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
const requirements = new Map();
for (const [key, status] of rows("REGISTER")) {
  assert(!requirements.has(key), key);
  assert(
    [
      "CONFIRMED",
      "PROVISIONAL",
      "PROPOSED",
      "DEFERRED",
      "EXCLUDED",
      "TECHNICAL_REVIEW",
    ].includes(status),
    key,
  );
  requirements.set(key, status);
}
assert(requirements.size >= 25);
const covered = new Set(),
  seen = new Set();
for (const row of rows("TRACEABILITY")) {
  const [key, story, ac, given, when, then, phase, test] = row;
  assert(
    row.length === 8 && given && when && then && requirements.has(key),
    key,
  );
  const id = story.match(/^US-(\d{3}) .+/)?.[1];
  assert(
    id &&
      !seen.has(id) &&
      ac === "AC-" + id &&
      test === "TC-" + id &&
      /^P(0[4-9]|10)$/.test(phase),
    story,
  );
  seen.add(id);
  covered.add(key);
}
for (const [key, status] of requirements)
  if (["CONFIRMED", "PROVISIONAL"].includes(status))
    assert(covered.has(key), key);
assert(seen.size >= 60);
for (let i = 1; i <= 60; i++) assert(seen.has(String(i).padStart(3, "0")));
const files = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
  { encoding: "utf8" },
).split("\0");
for (const file of files.filter((f) => f.endsWith(".md"))) {
  for (const [, link] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(https?:|#)/.test(link)) continue;
    assert(
      fs.existsSync(path.resolve(path.dirname(file), link.split("#")[0])),
      file + " " + link,
    );
  }
}
console.log(
  requirements.size,
  "requirements,",
  seen.size,
  "scenarios, local links OK",
);

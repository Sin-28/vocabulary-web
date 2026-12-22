import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import Ajv from "ajv";
const read = (p) => fs.readFileSync(p, "utf8");
const json = (p) => JSON.parse(read(p));
const hash = (p) =>
  createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const state = json("PROJECT_STATE.json");
const check = new Ajv().compile(json("PROJECT_STATE.schema.json"));
assert(check(state), JSON.stringify(check.errors));
assert(state.currentSubphase.startsWith(state.currentPhase + "."));
assert.equal(new Date(state.lastUpdated).toISOString(), state.lastUpdated);
assert.equal(state.projectVersion, json("package.json").version);
const tasks = [
  ...state.completedTasks,
  ...state.pendingTasks,
  ...state.blockedTasks,
  ...state.inProgressTasks,
];
assert.equal(new Set(tasks).size, tasks.length);
if (state.currentPhase === "P00")
  assert.deepEqual(
    tasks.sort(),
    Array.from(
      { length: 12 },
      (_, i) => "P00." + String(i + 1).padStart(2, "0"),
    ),
  );
if (state.phaseStatus === "COMPLETE") {
  assert.equal(state.validationStatus, "PASS");
  assert.equal(tasks.length, state.completedTasks.length);
  assert(
    state.lastSuccessfulTest &&
      state.completedTasks.includes(state.currentSubphase),
  );
}
if (state.phaseStatus === "BLOCKED") assert(state.blockedTasks.length);
assert.equal(
  hash("Web_Structure.txt"),
  "a96de3b29672ea272adb3c4cd1cf0a3d80b97dd1828604283765d1bd54b51ad0",
);
const skills = json("skills.lock.json");
const list = (p) => fs.readdirSync(p).sort();
assert.deepEqual(skills.map((s) => s.id).sort(), list(".agents/skills"));
assert(skills.length >= 14);
function skillFiles(root, prefix = "") {
  return list(root).flatMap((name) => {
    const path = root + "/" + name;
    const stat = fs.lstatSync(path);
    if (stat.isDirectory()) {
      const nested = skillFiles(path, prefix + name + "/");
      assert(nested.length, path);
      return nested;
    }
    assert(stat.isFile(), path);
    return [prefix + name];
  });
}
for (const s of skills) {
  for (const key of "id name description sourceRepository sourcePath version license location compatibility adoption securityReview activation lastVerified localModifications updatePolicy".split(
    " ",
  ))
    assert(typeof s[key] === "string" && s[key].trim(), key);
  assert(Array.isArray(s.dependencies));
  assert(
    /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id) &&
      s.name === s.id &&
      s.id.length <= 64,
  );
  assert.equal(s.location, ".agents/skills/" + s.id);
  assert(!fs.lstatSync(s.location).isSymbolicLink());
  const external = s.sourceRepository !== "local";
  if (external) assert(/^[a-f0-9]{40}$/.test(s.version) && s.sha256.LICENSE);
  assert.deepEqual(Object.keys(s.sha256).sort(), skillFiles(s.location).sort());
  for (const [file, digest] of Object.entries(s.sha256)) {
    const p = s.location + "/" + file;
    assert(fs.lstatSync(p).isFile());
    assert.equal(hash(p), digest, p);
  }
  assert(
    read(s.location + "/SKILL.md").startsWith(
      "---\nname: " + s.id + "\ndescription: " + s.description + "\n",
    ),
  );
}
console.log("State, baseline and skills validated:", skills.length);
const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
const secret =
  /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|AIza|AKIA|sk-proj-)[A-Za-z0-9_-]{16,}|["']?(?:password|client_secret|private_key|api_key|access_token|refresh_token|_authToken)["']?\s*[:=]\s*["']?[^\s"']{10,}/i;
const scan = (p, data) => assert(!secret.test(data), "Possible secret: " + p);
for (const p of git(
  "ls-files",
  "--cached",
  "--others",
  "--exclude-standard",
  "-z",
)
  .split("\0")
  .filter(Boolean)) {
  assert(
    !/(^|\/)\.env(?!\.example$)|\.(pem|key)$|adminsdk.*json$/i.test(p),
    "Sensitive path: " + p,
  );
  if (fs.existsSync(p) && fs.lstatSync(p).isFile()) scan(p, read(p));
}
scan(
  "staged diff",
  git("diff", "--cached", "--no-ext-diff", "--no-textconv", "--unified=0"),
);
console.log("Secret scan passed");

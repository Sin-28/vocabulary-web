// The Firebase Web SDK identifiers are public client configuration.
// Never forward CLI credentials, full SDK responses or error bodies to logs.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const project = "sinvocab";
function metadata(args) {
  const raw = execFileSync(
    resolve("node_modules/.bin/firebase"),
    [...args, "--project", project, "--json"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
  const data = JSON.parse(raw);
  assert(data.status === "success");
  return data.result;
}
let stage = "web app";
try {
  const apps = metadata(["apps:list", "WEB"]).filter(
    (x) => x.platform === "WEB" && x.state === "ACTIVE",
  );
  assert(apps.length === 1);
  stage = "public SDK metadata";
  const config = metadata(["apps:sdkconfig", "WEB", apps[0].appId]).sdkConfig;
  assert(
    config.projectId === project &&
      config.appId === apps[0].appId &&
      config.authDomain === project + ".firebaseapp.com" &&
      config.apiKey,
  );
  stage = "production build";
  execFileSync("npm", ["run", "build"], {
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      VITE_APP_MODE: "production",
      VITE_PROJECT_ID: project,
      VITE_AUTH_DOMAIN: config.authDomain,
      VITE_WEB_KEY: config.apiKey,
      VITE_APP_ID: config.appId,
    },
  });
  stage = "asset verification";
  const files = readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((x) => x.isFile())
    .map((x) => x.parentPath + "/" + x.name)
    .sort();
  const hash = createHash("sha256");
  let size = 0,
    content = "";
  for (const path of files) {
    assert(
      /^dist\/(index\.html|icon\.svg|manifest\.webmanifest|sw\.js|assets\/[\w-]+\.(js|css))$/.test(
        path,
      ),
    );
    const bytes = readFileSync(path);
    hash.update(path).update(bytes);
    size += bytes.length;
    content += bytes.toString();
  }
  assert(content.includes(config.appId) && content.includes(config.authDomain));
  assert(
    !/BEGIN PRIVATE KEY|demo-only|demo-vocabulary|127\.0\.0\.1:9099|googleapis\.com\/oauth2\/v4\/token|sample 100000/.test(
      content,
    ),
  );
  console.log(
    project,
    "verified",
    files.length,
    "files",
    size,
    "bytes",
    hash.digest("hex"),
  );
} catch {
  console.error("Release build stopped at", stage);
  process.exitCode = 1;
}

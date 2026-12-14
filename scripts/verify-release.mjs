/* global navigator,caches */
import { createServer } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { extname } from "node:path";
import assert from "node:assert/strict";
import { chromium } from "playwright";
const mime = {
  ".js": "application/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};
const files = new Map();
for (const item of readdirSync("dist", {
  recursive: true,
  withFileTypes: true,
})) {
  if (item.isFile()) {
    const path = item.parentPath + "/" + item.name;
    files.set(path.slice(4), readFileSync(path));
  }
}
let version = 0;
const server = createServer((req, res) => {
  const path = req.url === "/" ? "/index.html" : req.url;
  if (!files.has(path)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader("Content-Type", mime[extname(path)]);
  res.setHeader("Cache-Control", "no-store");
  const body = files.get(path);
  res.end(
    path === "/sw.js" && !version
      ? body.toString().replace(/sin-shell-[0-9a-f]{16}/, "sin-shell-legacy")
      : body,
  );
});
const browser = await chromium.launch();
try {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = "http://127.0.0.1:" + server.address().port + "/";
  const context = await browser.newContext({
    viewport: { width: 320, height: 720 },
  });
  await context.route("**/*", (route) =>
    route.request().url().startsWith(url) ? route.continue() : route.abort(),
  );
  let page = await context.newPage();
  await page.goto(url);
  await page
    .getByText("Google로 로그인", { exact: true })
    .waitFor({ timeout: 8000 });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  version = 1;
  await page.evaluate(async () => {
    await (await navigator.serviceWorker.ready).update();
  });
  await page.waitForSelector("#update-notice", { timeout: 5000 });
  assert.equal(
    await page.evaluate(
      async () => !!(await navigator.serviceWorker.ready).waiting,
    ),
    true,
  );
  await page.close();
  page = await context.newPage();
  await page.goto(url);
  await page.waitForFunction(
    async () => !(await caches.keys()).includes("sin-shell-legacy"),
    null,
    { timeout: 6000 },
  );
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "onLine", { get: () => true }),
  );
  await context.setOffline(true);
  await page.reload();
  await page
    .getByText("Google로 로그인", { exact: true })
    .waitFor({ timeout: 8000 });
  assert.equal(
    await page.getByText("Google로 로그인", { exact: true }).isDisabled(),
    true,
  );
  console.log(
    "Production shell on loopback: login, waiting worker, activation, offline login lock passed",
  );
} finally {
  await browser.close();
  server.close();
}

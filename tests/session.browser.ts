import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, setDoc, getDocs, collection } from "firebase/firestore";
test("R01 R04 authentication, switching and revocation", async ({
  page,
  context,
}) => {
  const env = await initializeTestEnvironment({
    projectId: "demo-vocabulary",
    firestore: { host: "127.0.0.1", port: 8080 },
  });
  try {
    await context.route(/^https?:\/\/(?!127\.0\.0\.1:)/, (r) => {
      const host = new URL(r.request().url()).hostname;
      return host === "apis.google.com" &&
        r.request().resourceType() === "script" &&
        r.request().url().startsWith("https:")
        ? r.continue()
        : r.abort();
    });
    const status = page.getByRole("status");
    async function login() {
      const popup = context.waitForEvent("page", { timeout: 7000 });
      await page.getByText("Google로 로그인").click();
      const p = await popup;
      await p.waitForLoadState();
      await p.getByText(/Add new account/i).click({ timeout: 3000 });
      await p.getByText(/Auto-generate/i).click({ timeout: 3000 });
      await p
        .getByText(/Sign in with Google/i)
        .last()
        .click({ timeout: 3000 });
      await expect(status).toContainText("승인 대기");
    }
    const prior = new Set<string>();
    await env.withSecurityRulesDisabled(async (c) => {
      for (const r of (await getDocs(collection(c.firestore(), "requests")))
        .docs)
        prior.add(r.id);
    });
    await page.goto("/#admin");
    await page.getByRole("checkbox").check();
    await login();
    await env.withSecurityRulesDisabled(async (c) => {
      const db = c.firestore();
      const requests = await getDocs(collection(db, "requests"));
      const uid = requests.docs.find((x) => !prior.has(x.id))!.id;
      const approval = doc(db, "approvals", uid);
      await setDoc(approval, { state: "approved" });
      await expect(page.getByRole("heading")).toHaveText(
        "접근 권한이 없습니다",
      );
      const admin = doc(db, "admins", uid);
      await setDoc(admin, { enabled: true });
      await expect(page.getByRole("heading")).toHaveText("서비스 관리");
      await setDoc(admin, { enabled: false });
      await expect(page.getByRole("heading")).toHaveText(
        "접근 권한이 없습니다",
      );
      await page.getByRole("link").click();
      await expect(page.getByRole("heading")).toHaveText("단어장");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(320);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await page.getByText("English").click();
      await expect(status).toContainText("Approved");
      await page.getByText("Toggle theme").click();
      await expect(page.locator(".dark")).toBeVisible();
      await page.reload();
      await expect(status).toContainText("Approved");
      await context.setOffline(true);
      await expect(page.getByRole("heading")).toHaveCount(0);
      await context.setOffline(false);
      await expect(status).toContainText("Approved");
      const dbName = "sinvocab-v1-" + uid;
      await page.evaluate(async (name) => {
        await new Promise<void>((resolve, reject) => {
          const request = indexedDB.open(name, 1);
          request.onupgradeneeded = () =>
            request.result.createObjectStore("records");
          request.onsuccess = () => {
            request.result.close();
            resolve();
          };
          request.onerror = () => reject(Error("storage"));
        });
      }, dbName);
      await page.getByText("Account").click();
      await page.getByText("Sign out", { exact: true }).click();
      await expect(page.getByText("Google로 로그인")).toBeVisible();
      await expect(page.locator(".dark")).toHaveCount(0);
      expect(
        await page.evaluate(
          async (name) =>
            (await indexedDB.databases()).some((db) => db.name === name),
          dbName,
        ),
      ).toBe(false);
      await page.goBack();
      await expect(page.getByRole("heading")).toHaveCount(0);
      await page.goto("/#home");
      await login();
      await expect(page.getByRole("heading")).toHaveCount(0);
      const second = (await getDocs(collection(db, "requests"))).docs.find(
        (x) => x.id !== uid && !prior.has(x.id),
      )!;
      const ref = doc(db, "approvals", second.id);
      await setDoc(ref, { state: "approved" });
      await expect(status).toContainText("승인된 사용자");
      await setDoc(ref, { state: "revoked" });
      await expect(status).toContainText("철회");
      await page.reload();
      await expect(status).toContainText("로그인이 필요");
      await expect(page.getByRole("heading")).toHaveCount(0);
    });
  } finally {
    await env.cleanup();
  }
});
test("O01 R04 IDB isolation, expiry, blocked account and shared device", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    const modulePath = "/src/cache.ts";
    const { accountCache } = (await import(
      /* @vite-ignore */ modulePath
    )) as typeof import("../src/cache");
    const a = accountCache("a", true),
      b = accountCache("b", true),
      shared = accountCache("c");
    const start = Date.now();
    await a.write("key", "only-a", start);
    await shared.write("key", "no", start);
    const checks = [
      (await a.read("key", start + 604799999)) === "only-a",
      (await a.read("key", start + 604800000)) === undefined,
      (await b.read("key")) === undefined,
      (await shared.read("key")) === undefined,
    ];
    const late = a.read("key");
    await a.clear();
    const reopened = accountCache("a", true);
    checks.push(
      (await late) === undefined,
      (await reopened.read("key")) === undefined,
    );
    await Promise.all([reopened.clear(), b.clear(), shared.clear()]);
    return checks;
  });
  expect(result).toEqual([true, true, true, true, true, true]);
});

import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, setDoc, getDocs, collection } from "firebase/firestore";
test("R01 R04 authentication, switching and revocation", async ({
  page,
  context,
}) => {
  test.setTimeout(60000);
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
    await page.route("**/demo-remaining", (route) =>
      route.fulfill({ json: { percent: 97.5 } }),
    );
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
      await expect(page.getByRole("heading")).toHaveText("내 단어장");
      await expect(page.locator(".ai-remaining")).toContainText("97.5%");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(320);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

      await expect(
        page.getByText("최소 하나의 단어장은 유지해야 합니다."),
      ).toBeDisabled();
      await page.locator("header summary").click();
      await page.getByText("프로필", { exact: true }).click();
      await expect(page.locator("h1")).toHaveText("계정");
      await expect(page.locator(".ai-remaining")).toHaveCount(0);
      await expect(page.getByText("AI 잔여량")).toHaveCount(0);
      await page.route("**/demo-usage", (route) =>
        route.fulfill({
          json: {
            geminiLimit: 20,
            geminiLeft: 7,
            groqLeft: 92,
            geminiCalls: 4,
            reference: { limit: 20, used: 10, calls: 2, at: Date.now() },
            groq: {
              status: 200,
              requests: 97,
              requestLimit: 100,
              tokens: 7120,
              tokenLimit: 8000,
              at: Date.now(),
            },
            canTest: true,
            test: null,
          },
        }),
      );
      await setDoc(admin, { enabled: true });
      await expect(page.locator(".meter-value")).toHaveText([
        "검색 가능 7회",
        "검색 가능 92회",
      ]);
      await expect(page.getByText("내 검색", { exact: false })).toHaveCount(0);
      await expect(page.locator(".provider-value")).toHaveText([
        "8 / 20",
        "97 / 100",
      ]);
      await page.getByText("대체 호출 점검").click();
      await expect(page.getByText("Groq 실제 호출")).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(320);
      await setDoc(admin, { enabled: false });
      await expect(page.locator(".ai-remaining")).toHaveCount(0);
      await expect(page.getByText("AI 잔여량")).toHaveCount(0);
      const nick = page.getByLabel("닉네임");
      await nick.fill("   ");
      await expect(
        page.getByRole("button", { name: "저장", exact: true }),
      ).toBeDisabled();
      await nick.fill("학습자 A");
      await page.getByRole("button", { name: "저장", exact: true }).click();
      await expect(
        page.getByText("저장했습니다.", { exact: true }),
      ).toBeVisible();
      await page.getByText("돌아가기", { exact: true }).click();
      await page.locator("header summary").click();
      await page.getByText("프로필", { exact: true }).click();
      await expect(nick).toHaveValue("학습자 A");
      await page.getByText("돌아가기", { exact: true }).click();
      const click = async (name: string) =>
        page
          .getByRole("button", { name, exact: true })
          .click({ timeout: 4000 });
      const input = async (name: string, value: string) =>
        page.getByLabel(name, { exact: true }).fill(value);
      const select = async (name: string) =>
        page
          .getByRole("combobox", { name: "단어장", exact: true })
          .selectOption({ label: name });
      const row = (term: string) =>
        page.locator(".entry").filter({ hasText: term });
      for (const title of ["A", "B"]) {
        await click("단어장 만들기");
        await input("이름", title);
        await click("저장");
        await expect(page.getByRole("dialog")).toHaveCount(0);
      }
      await select("개인 · A (0)");
      await click("단어장 수정");
      await input("이름", "One");
      await click("저장");
      await expect(page.locator("h1")).toHaveText("One");
      await click("단어 추가");
      await input("영어 단어 또는 표현", "pick up");
      await input("한국어 뜻 1", "집다");
      await input("품사 1", "verb");
      await input("영어 예문 1", "Pick up the phone.");
      await click("뜻 추가");
      await input("한국어 뜻 2", "받다");
      await click("저장");
      await row("pick up").click();
      await expect(page.getByText("Pick up the phone.")).toBeVisible();
      await row("pick up").click();
      await row("pick up").click();
      await click("독립 복사");
      await page.getByLabel("저장 단어장").selectOption({ label: "B" });
      await click("확인");
      await click("계속");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await select("개인 · B (1)");
      await row("pick up").click();
      await click("수정");
      await input("영어 단어 또는 표현", "keep");
      await click("저장");
      await expect(row("keep")).toBeVisible();
      await select("전체 단어 · 2");
      await row("pick up").click();
      await click("삭제");
      await click("확인");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(row("pick up")).toHaveCount(0);
      await expect(row("keep")).toBeVisible();
      await row("keep").click();
      await click("이동");
      await page.getByLabel("저장 단어장").selectOption({ label: "One" });
      await click("확인");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await select("개인 · One (1)");
      await expect(row("keep")).toBeVisible();
      await select("개인 · B (0)");
      await click("단어장 삭제");
      await click("확인");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(row("keep")).toBeVisible();
      const owned = (await getDocs(collection(db, "decks"))).docs.find(
        (d) => d.data().name === "One",
      )!;
      await setDoc(owned.ref, {
        ...owned.data(),
        owner: "another",
        readers: ["another", uid],
        editors: [uid],
      });
      await expect(
        page.getByRole("option", { name: "공동 · One (1)" }),
      ).toHaveCount(1);
      await row("keep").click();
      await click("수정");
      await setDoc(owned.ref, {
        ...owned.data(),
        owner: "another",
        readers: ["another", uid],
        editors: [],
      });
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await row("keep").click();
      await expect(
        page.getByRole("button", { name: "수정", exact: true }),
      ).toHaveCount(0);
      await expect(
        page.getByRole("button", { name: "독립 복사" }),
      ).toBeVisible();
      await setDoc(owned.ref, {
        ...owned.data(),
        owner: "another",
        readers: ["another"],
      });
      await expect(row("keep")).toHaveCount(0);
      await setDoc(owned.ref, owned.data());
      await expect(row("keep")).toBeVisible();
      await page.getByText("English").click();
      await expect(status).toContainText("Approved");
      await page.getByText("Toggle theme").click();
      await expect(page.locator(".dark")).toBeVisible();
      await page.reload();
      await expect(status).toContainText("Approved");
      await expect(row("keep")).toBeVisible();
      await context.setOffline(true);
      await expect(page.getByRole("heading")).toHaveCount(0);
      await expect(row("keep")).toHaveCount(0);
      await context.setOffline(false);
      await expect(status).toContainText("Approved");
      await page.getByText("Keep viewed words on this device").click();
      await expect(page.getByText(/Offline saved · [1-9]/)).toBeVisible();
      await context.setOffline(true);
      await expect(page.locator("h1")).toHaveText("Saved words");
      await page.getByRole("searchbox").fill("KEE");
      await row("keep").click();
      await expect(page.locator(".detail")).toBeVisible();
      await expect(page.getByText("Edit", { exact: true })).toHaveCount(0);
      await expect(page.getByText("Independent copy")).toHaveCount(0);
      await expect(page.getByText("Dictionary", { exact: true })).toHaveCount(
        0,
      );
      await context.setOffline(false);
      await expect(status).toContainText("Approved");
      await expect(row("keep")).toBeVisible();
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
      await expect(page.locator(".entry")).toHaveCount(0);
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

test("C03 administrator and two verified accounts share then revoke", async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(60000);
  const env = await initializeTestEnvironment({
    projectId: "demo-vocabulary",
    firestore: { host: "127.0.0.1", port: 8080 },
  });
  const contexts = await Promise.all([
    // Exercise the Safari transport selection in one of the two clients.
    browser.newContext({
      baseURL: baseURL!,
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
    }),
    browser.newContext({ baseURL: baseURL! }),
  ]);
  try {
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      const seen = new Set(
        (await getDocs(collection(db, "requests"))).docs.map((x) => x.id),
      );
      async function account(index: number) {
        const context = contexts[index]!;
        context.setDefaultTimeout(5000);
        await context.route(/^https?:\/\/(?!127\.0\.0\.1:)/, (r) =>
          new URL(r.request().url()).hostname === "apis.google.com" &&
          r.request().resourceType() === "script"
            ? r.continue()
            : r.abort(),
        );
        const page = await context.newPage();
        await page.goto("/");
        const popup = context.waitForEvent("page");
        await page.getByText("Google로 로그인").click();
        const p = await popup;
        await p.getByText(/Add new account/i).click();
        await p.getByText(/Auto-generate/i).click();
        await p
          .getByText(/Sign in with Google/i)
          .last()
          .click();
        await expect(page.getByRole("status")).toContainText("승인 대기");
        const user = (await getDocs(collection(db, "requests"))).docs.find(
          (x) => !seen.has(x.id),
        )!;
        seen.add(user.id);
        return { page, user };
      }
      const { page: owner, user } = await account(0);
      await setDoc(doc(db, "admins", user.id), { enabled: true });
      await setDoc(doc(db, "approvals", user.id), { state: "approved" });
      const { page: guest, user: other } = await account(1);
      const email = other.data().email;
      expect(typeof email).toBe("string");
      await owner.getByText("서비스 관리", { exact: true }).click();
      await owner.getByText("승인 요청 조회").click();
      owner.on("dialog", (d) => d.accept());
      await owner
        .locator("article")
        .filter({ hasText: email })
        .getByRole("button", { name: "승인", exact: true })
        .click();
      await expect(guest.locator("h1")).toHaveText("내 단어장");
      await owner.getByRole("link", { name: "전체 단어" }).click();
      await owner.getByText("단어장 만들기", { exact: true }).click();
      await owner.getByLabel("이름", { exact: true }).fill("Shared");
      await owner.getByText("저장", { exact: true }).click();
      await owner
        .getByRole("combobox", { name: "단어장", exact: true })
        .selectOption({ label: "개인 · Shared (0)" });
      await owner.locator(".community summary").click();
      await owner.getByLabel("초대할 Google 이메일").fill(email);
      await owner.getByRole("button", { name: "초대", exact: true }).click();
      await guest
        .getByRole("combobox", { name: "단어장", exact: true })
        .selectOption({ label: "전체 단어 · 0" });
      await guest.locator(".community summary").click();
      await guest.getByText("수락", { exact: true }).click();
      await guest
        .getByRole("combobox", { name: "단어장", exact: true })
        .selectOption({ label: "공동 · Shared (0)" });
      await expect(guest.getByText("단어 추가", { exact: true })).toHaveCount(
        0,
      );
      await owner.getByText("편집자 전환").click();
      await expect(guest.getByText("단어 추가", { exact: true })).toBeVisible();
      await owner.getByText("구성원 제외").click();
      await expect(
        guest.getByText("삭제되었거나 접근 권한이 없습니다."),
      ).toBeVisible();
    });
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
    await env.cleanup();
  }
});

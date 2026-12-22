import type { Deck, Word } from "../src/domain";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const url = "http://127.0.0.1:5175/";
for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
  test("R03 W01 responsive " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.goto(url);
    const rows = page.locator(".entry");
    await expect(rows).toHaveCount(3);
    await rows.filter({ hasText: "take off" }).press("Enter");
    await rows.nth(1).press("Space");
    await expect(page.locator(".detail")).toHaveCount(2);
    await expect(page.getByText("We take off at noon.")).toBeVisible();
    for (const dark of [false, true]) {
      if (dark) {
        await page.getByText("English").click();
        await page.getByRole("button", { name: "Toggle theme" }).click();
        await expect(page.locator(".dark")).toBeVisible();
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await page.screenshot({
        path: "test-results/review/" + width + "-" + dark + ".png",
        fullPage: true,
      });
    }
    await page.getByText("Add word").click();
    await expect(page.getByLabel("Destination")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("English word or phrase")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByText("Add word")).toBeFocused();
  });
}
test("N01 bounded rendering and conversion", async ({ page }) => {
  for (const size of [1000, 10000, 20000, 50000, 100000]) {
    const start = Date.now();
    await page.goto(url + "?demoSize=" + size);
    const rows = page.locator(".entry");
    await expect(rows).toHaveCount(40);
    const initial = Date.now() - start;
    const measure = async (run: () => Promise<void>) => {
      const time = Date.now();
      await run();
      return Date.now() - time;
    };
    const expand = await measure(async () => {
      await rows.first().click();
      await expect(page.locator(".detail")).toBeVisible();
    });
    const paging = await measure(async () => {
      await page.getByText("다음", { exact: true }).click();
      const expected = Array.from(
        { length: size - 3 },
        (_, i) => "sample " + (i + 3),
      ).sort()[38]!;
      await expect(rows.first().locator("strong")).toHaveText(expected);
    });
    const switchDeck = await measure(async () => {
      await page.getByRole("combobox").selectOption("1");
      await expect(rows).toHaveCount(0);
      await page.getByRole("combobox").selectOption("0");
      await expect(rows).toHaveCount(40);
    });
    const refresh = await measure(async () => {
      await rows.first().click();
      await page.getByText("삭제", { exact: true }).click();
      await page.getByText("확인", { exact: true }).click();
      await expect(rows.first()).toContainText("light");
    });
    const metrics = await page.evaluate(async () => {
      const path = "/src/model.ts";
      const { decode } = await import(/* @vite-ignore */ path);
      const start = performance.now();
      for (let i = 0; i < 40; i++)
        decode("words", {
          term: "take off",
          normalized: "take off",
          senses: [{ ko: "이륙하다" }],
          createdAt: 1,
          updatedAt: 1,
          rev: 1,
          deck: "0",
          deleted: false,
        });
      return {
        conversion: performance.now() - start,
        heapMB: Math.round(
          (performance as Performance & { memory: { usedJSHeapSize: number } })
            .memory.usedJSHeapSize / 1048576,
        ),
        requests: performance.getEntriesByName("demo-page").length,
      };
    });
    console.log(
      "N01",
      size,
      initial,
      expand,
      paging,
      switchDeck,
      refresh,
      metrics,
    );
    expect(metrics.requests).toBe(4);
  }
});

test("R03 W01 empty deck, responsive editor and focus return", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 660 });
  await page.goto(url);
  const travel = page.getByRole("button", { name: "Travel", exact: true });
  await travel.click();
  await expect(travel).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("combobox")).toHaveValue("1");
  const first = page.getByRole("button", { name: "첫 단어 추가" });
  await first.click();
  await expect(page.getByLabel("저장 단어장")).toHaveValue("1");
  for (const width of [1100, 768, 320]) {
    await page.setViewportSize({ width, height: 520 });
    await page.getByLabel("영어 예문 1").focus();
    await expect(page.getByLabel("영어 예문 1")).toBeInViewport();
    await expect(page.getByRole("button", { name: "저장" })).toBeInViewport();
    expect(
      await page
        .getByRole("dialog")
        .evaluate((d) => d.scrollWidth <= d.clientWidth),
    ).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
  await page.keyboard.press("Escape");
  await expect(first).toBeFocused();
});

test("S01 S02 saved search and deck navigation", async ({ page }) => {
  await page.goto(url);
  const input = page.getByRole("searchbox");
  await input.fill("  TAKE    oF ");
  await expect(page.locator(".entry")).toHaveCount(1);
  await input.fill("벗다".normalize("NFD"));
  await page.locator(".entry").click();
  await page.locator(".detail button").filter({ hasText: "Everyday" }).click();
  await expect(page.getByRole("heading", { name: "Everyday" })).toBeVisible();
  await input.clear();
  await page.getByRole("button", { name: /A → Z/ }).click();
  await expect(page.locator(".entry").first()).toContainText("take off");
});

test("O01 incremental cache, revision invalidation and bounded sync", async ({
  page,
}) => {
  await page.goto(url);
  const metrics = await page.evaluate(async () => {
    const modules = [
      "/src/offline.ts",
      "/src/cache.ts",
      "/src/mock.ts",
      "/src/search.ts",
    ];
    const [{ shelf, forget }, { accountCache }, { memory }, { matches }] =
      await Promise.all(modules.map((path) => import(/* @vite-ignore */ path)));
    const results = [];
    for (const size of [1000, 10000, 20000, 50000, 100000]) {
      const api = memory(size);
      let decks: Deck[] = [];
      const stop = api.watch((data: typeof decks) => {
        decks = data;
      });
      const db = accountCache(api.uid, true);
      const sync = shelf(api.uid, db, new AbortController().signal);
      sync.enable();
      const started = performance.now();
      const rows = await api.page("0", undefined, undefined, 40);
      await sync.sync(decks, rows, false, false);
      const initial = performance.now();
      const more = await api.page("0", rows.at(-1).id, undefined, 40);
      await sync.sync(decks, more, false, false);
      const snapshot = await sync.read();
      const updated = performance.now();
      const found = snapshot.words.filter((w: Word) =>
        matches(w, "벗다"),
      ).length;
      const searched = performance.now();
      await sync.sync(
        decks.map((d) => ({ ...d, rev: d.rev + 1 })),
        more,
        false,
        false,
      );
      const changed = (await sync.read()).words.length;
      await sync.sync([], [], false, false);
      const revoked = (await sync.read()).words.length;
      const cleanup = performance.now();
      await db.clear();
      forget();
      stop();
      results.push({
        size,
        initial: initial - started,
        increment: updated - initial,
        search: searched - updated,
        found,
        changed,
        revoked,
        stored: snapshot.words.length,
        bytes: new Blob([JSON.stringify(snapshot)]).size,
        cleanup: performance.now() - cleanup,
      });
    }
    return results;
  });
  for (const value of metrics) {
    expect(value).toMatchObject({
      found: 1,
      stored: 80,
      changed: 40,
      revoked: 0,
    });
    console.log("O01", JSON.stringify(value));
  }
});

test("D01 AI review and manual fallback", async ({ page }) => {
  let calls = 0;
  await page.route("**/demo-lookup", (route) => {
    calls++;
    return calls === 1
      ? route.fulfill({ status: 503 })
      : route.fulfill({
          json: {
            result: {
              lemma: "go",
              ipa: "go",
              entries: [
                {
                  partOfSpeech: "verb",
                  ipa: "go",
                  senses: [
                    {
                      meaning: "가다",
                      usage: "이동",
                      patterns: [],
                      examples: [
                        { sentence: "Go now.", translation: "지금 가." },
                        { sentence: "I go.", translation: "나는 간다." },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        });
  });
  await page.goto(url);
  await page.getByText("사전 검색", { exact: true }).click();
  const term = page.getByLabel("영어 단어 또는 표현");
  await term.fill("went");
  expect(calls).toBe(0);
  await term.press("Enter");
  await expect(page.getByText(/AI 조회 실패/)).toBeVisible();
  await expect(page.getByText("직접 입력", { exact: true })).toBeVisible();
  await term.press("Enter");
  await page.getByText("이 뜻과 예문 선택").first().click();
  await expect(page.locator("dialog .sense input").first()).toHaveValue("가다");
  await expect(page.locator("dialog input").first()).toHaveValue("go");
  expect(calls).toBe(2);
});

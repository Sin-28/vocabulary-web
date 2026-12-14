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

test("D01 D02 explicit lookup, partial results and reviewed import", async ({
  page,
}) => {
  let requests = 0;
  await page.route(
    /https:\/\/(api\.dictionaryapi\.dev|en\.wiktionary\.org|ko\.wiktionary\.org)\//,
    async (route) => {
      requests++;
      const host = new URL(route.request().url()).hostname;
      if (host.startsWith("api.")) return route.fulfill({ status: 503 });
      const text = host.startsWith("en.")
        ? '<h2>English</h2><h3>Noun</h3><h4>Translations</h4><div class="translations"><span lang="ko">사과</span></div>'
        : "<h2>영어</h2><h3>명사</h3><ol><li>사과나무</li></ol>";
      await route.fulfill({
        json: { parse: { title: "apple", revid: 123, text } },
      });
    },
  );
  await page.goto(url);
  await page.getByText("사전 검색", { exact: true }).click();
  const term = page.getByLabel("영어 단어 또는 표현");
  await term.fill("apple");
  expect(requests).toBe(0);
  await term.press("Enter");
  await expect(page.getByText("공급자 오류")).toBeVisible();
  expect(requests).toBe(3);
  await expect(page.getByText("다시 시도")).toBeVisible();
  await page
    .locator("article")
    .filter({ hasText: "Noun" })
    .getByRole("button")
    .click();
  await expect(page.locator("dialog .sense input").first()).toHaveValue("사과");
  await page.keyboard.press("Escape");
  await expect(term).toHaveValue("apple");
  await page.getByText("직접 입력").click();
  await expect(page.locator("dialog input").first()).toHaveValue("apple");
});

test("D01 semantic boundaries and examples stay with their senses", async ({
  page,
}) => {
  await page.goto(url);
  const values = await page.evaluate(async () => {
    const file = "/src/dictionary.ts";
    const { extract } = await import(/* @vite-ignore */ file);
    const parse = (text: string) =>
      extract("ko", { parse: { text, title: "light", revid: 71 } }, "light");
    const noun =
      '<h3>명사</h3><ol><li>빛<dl><dd><span class="e-example" lang="en">The light is bright.</span></dd></dl></li></ol>';
    const adj = "<h3>형용사</h3><ol><li>가벼운</li></ol>";
    return [
      parse("<h2>영어</h2>" + noun + adj),
      parse("<h2>영어</h2>" + adj + noun + "<h2>독일어</h2>" + adj),
    ];
  });
  const noun = {
    ko: "빛",
    origin: "ko-71",
    pos: "명사",
    example: "The light is bright.",
  };
  const adj = { ko: "가벼운", origin: "ko-71", pos: "형용사" };
  expect(values).toEqual([
    [noun, adj],
    [adj, noun],
  ]);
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

test("D01 D02 explicit retry, selection, save and preserved attribution", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  let calls = 0;
  await page.route(
    /https:\/\/(api\.dictionaryapi\.dev|en\.wiktionary\.org|ko\.wiktionary\.org)\//,
    async (route) => {
      calls++;
      if (calls <= 3) return route.abort();
      if (!route.request().url().includes("ko.wiktionary"))
        return route.fulfill({ status: 404 });
      await route.fulfill({
        json: {
          parse: {
            title: "pear",
            revid: 456,
            text: '<h2>영어</h2><h3>명사</h3><ol><li>배<img src="https://example.invalid/" onerror="alert(1)"></li></ol>',
          },
        },
      });
    },
  );
  await page.goto(url);
  await page.getByRole("button", { name: "사전 검색" }).click();
  const term = page.getByLabel("영어 단어 또는 표현");
  await term.fill("pear");
  await page.getByText("사전 조회").click();
  await expect(page.getByText("네트워크 연결 실패")).toHaveCount(3);
  await expect(term).toHaveValue("pear");
  await page.clock.setFixedTime(new Date(Date.now() + 5000));
  await page.getByText("다시 시도").click();
  await page.getByText("뜻 선택").click();
  await page.getByLabel("저장 단어장").selectOption({ label: "Everyday" });
  await page.getByLabel("한국어 뜻 1").fill("배 열매");
  await page.getByText("저장", { exact: true }).click();
  await expect(page.getByText("단어를 저장했습니다.")).toBeVisible();
  await page.locator(".entry").filter({ hasText: "pear" }).click();
  await expect(page.locator(".detail")).toContainText("배 열매");
  await expect(page.locator(".detail a").first()).toHaveAttribute(
    "href",
    /oldid=456/,
  );
  await expect(page.locator(".detail img")).toHaveCount(0);
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 320);
});

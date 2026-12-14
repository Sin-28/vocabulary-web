import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const url = "http://127.0.0.1:5175/";
for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
  test("R03 W01 responsive " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.goto(url);
    const rows = page.locator(".entry");
    await expect(rows).toHaveCount(3);
    await rows.first().press("Enter");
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
      await expect(rows.first()).toContainText("sample 40");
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

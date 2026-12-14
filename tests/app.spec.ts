import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const width of [320, 1280])
  test("startup " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 720 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Vocabulary Web" }),
    ).toBeVisible();
    await expect(page.getByRole("status")).toContainText("정상");
    await expect(page.getByText(/P00/)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(errors).toEqual([]);
  });
test("R03 production shell locks without config and caches static files only", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("Firebase");
  await expect(page.getByRole("button")).toHaveCount(0);
  const paths = await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    return (await (await caches.open("sin-shell-1")).keys()).map(
      (r) => new URL(r.url).pathname,
    );
  });
  expect(paths.sort()).toEqual(["/icon.svg", "/manifest.webmanifest"]);
});

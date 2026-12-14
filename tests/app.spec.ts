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
    const name = (await caches.keys()).find((k) =>
      /^sin-shell-[a-f0-9]{16}$/.test(k),
    )!;
    return (await (await caches.open(name)).keys()).map(
      (r) => new URL(r.url).pathname,
    );
  });
  expect(paths).toEqual(
    expect.arrayContaining(["/", "/icon.svg", "/manifest.webmanifest"]),
  );
  expect(paths.some((x) => x.endsWith(".js"))).toBe(true);
  expect(
    paths.every(
      (x) =>
        ["/", "/icon.svg", "/manifest.webmanifest"].includes(x) ||
        /^\/assets\/[\w-]+\.(js|css)$/.test(x),
    ),
  ).toBe(true);
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("Firebase");
  await page.context().setOffline(false);
});

test("O01 PWA installability and shell upgrade", async ({ page }) => {
  await page.addInitScript(() => void caches.open("sin-shell-legacy"));
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  const session = await page.context().newCDPSession(page);
  await session.send("Page.enable");
  const { installabilityErrors: errors } = await session.send(
    "Page.getInstallabilityErrors",
  );
  expect(errors.map((x) => x.errorId)).toEqual([]);
  const files = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    await registration.update();
    return (await caches.keys()).filter((x) => x.startsWith("sin-shell-"));
  });
  expect(files).toHaveLength(1);
});

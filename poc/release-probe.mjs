import { chromium } from "playwright";
import { build } from "vite";
const script = await build({
  configFile: false,
  build: {
    write: false,
    lib: { entry: "src/dictionary.ts", name: "adapter", formats: ["iife"] },
  },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route("http://localhost:4173/", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<title>Adapter check</title>",
    }),
  );
  await page.goto("http://localhost:4173/");
  await page.addScriptTag({ content: script[0].output[0].code });
  for (const name of ["ko", "en", "free"]) {
    const summary = await page.evaluate(async (source) => {
      const result = await globalThis.adapter.lookup(
        source,
        "apple",
        new globalThis.AbortController().signal,
      );
      return {
        source,
        error: result.error,
        count: result.items.length,
        korean: result.items.filter((x) => x.ko).length,
        example: result.items.filter((x) => x.example).length,
      };
    }, name);
    console.log(summary);
    if (summary.error === "rate") break;
  }
} finally {
  await browser.close();
}

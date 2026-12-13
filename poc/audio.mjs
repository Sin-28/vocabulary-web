/* global Audio, URL,AbortSignal */
import { chromium } from "playwright";
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route("http://localhost:4173/", (r) =>
    r.fulfill({ contentType: "text/html", body: "<button>play</button>" }),
  );
  await page.goto("http://localhost:4173/");
  await page.click("button");
  console.log(
    await page.evaluate(async () => {
      const request = async (url) =>
        (
          await fetch(url, {
            credentials: "omit",
            signal: AbortSignal.timeout(9000),
            headers: {
              "Api-User-Agent":
                "SinVocab/0.1 (https://github.com/Sin-28/vocabulary-web)",
            },
          })
        ).json();
      const file = "En-us-apple.ogg";
      const data = await request(
        "https://en.wiktionary.org/w/api.php?action=parse&page=apple&prop=images&format=json&origin=*",
      );
      if (!data.parse.images.includes(file)) return { linked: false };
      const meta = await request(
        "https://commons.wikimedia.org/w/api.php?action=query&titles=File:" +
          file +
          "&prop=imageinfo&iiprop=url|mime|extmetadata&format=json&origin=*",
      );
      const { url, extmetadata: m } = Object.values(meta.query.pages)[0]
        .imageinfo[0];
      const u = new URL(url);
      const license = m.LicenseShortName.value;
      if (
        u.origin !== "https://upload.wikimedia.org" ||
        !m.Artist ||
        !/^CC BY(-SA)? [34]\.0$/i.test(license)
      )
        return { license, allowed: false };
      const res = await fetch(u, {
        redirect: "error",
        credentials: "omit",
        signal: AbortSignal.timeout(9000),
      });
      const mime = res.headers.get("content-type");
      if (!res.ok || (mime !== "application/ogg" && !mime.startsWith("audio/")))
        return { mime, status: res.status };
      const player = new Audio(URL.createObjectURL(await res.blob()));
      player.muted = true;
      await player.play();
      await new Promise((resolve, reject) => {
        player.onended = resolve;
        player.onerror = reject;
        globalThis.setTimeout(reject, 5000);
      });
      return { license, mime, ended: player.ended, duration: player.duration };
    }),
  );
} finally {
  await browser.close();
}

import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { defineConfig } from "vite";
// Never allow a development transform to ship the preview.
export default defineConfig(({ command, mode }) => {
  if (
    command === "build" &&
    (mode !== "production" || process.env.NODE_ENV !== "production")
  )
    throw Error("Production build required");
  return {
    plugins: [
      {
        name: "sinvocab-shell",
        apply: "build",
        closeBundle() {
          const files = [
            "/",
            "/icon.svg",
            "/manifest.webmanifest",
            ...readdirSync("dist/assets")
              .filter((x) => /^[\w-]+\.(js|css)$/.test(x))
              .sort()
              .map((x) => "/assets/" + x),
          ];
          const source = readFileSync("public/sw.js", "utf8");
          const hash = createHash("sha256").update(source);
          for (const file of files)
            hash
              .update(file)
              .update(
                readFileSync(file === "/" ? "dist/index.html" : "dist" + file),
              );
          writeFileSync(
            "dist/sw.js",
            source
              .replace("BUILD_ID", hash.digest("hex").slice(0, 16))
              .replace('["BUILD_FILES"]', JSON.stringify(files)),
          );
        },
      },
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: "transport",
                test: /node_modules\/@firebase\/webchannel-wrapper\//,
                priority: 10,
              },
              {
                name: "firestore",
                test: /node_modules\/@firebase\/firestore\//,
              },
            ],
          },
        },
      },
    },
  };
});

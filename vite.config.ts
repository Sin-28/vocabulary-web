import { defineConfig } from "vite";
// Never allow a development transform to ship the preview.
export default defineConfig(({ command, mode }) => {
  if (
    command === "build" &&
    (mode !== "production" || process.env.NODE_ENV !== "production")
  )
    throw Error("Production build required");
  return {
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

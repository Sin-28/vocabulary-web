import { expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { App } from "../src/App";
test("renders project and phase with accessible status", () => {
  const html = renderToStaticMarkup(<App />);
  expect(html).toContain("<h1>Vocabulary Web</h1>");
  expect(html).toContain("P00");
  expect(html).toContain('role="status"');
});

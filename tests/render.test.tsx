import { expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { App } from "../src/App";
test("renders project and phase with accessible status", () => {
  const html = renderToStaticMarkup(<App />);
  expect(html).toContain("<h1>Vocabulary Web</h1>");
  expect(html).toContain("P00");
  expect(html).toContain('role="status"');
});
import { Account } from "../src/Account";
import type { User } from "firebase/auth";
test("R04 email identity without nickname or photo", () => {
  const user = {
    providerData: [{ providerId: "password" }],
    metadata: {},
    email: "synthetic",
  } as User;
  const html = renderToStaticMarkup(
    <Account en={false} account={{ user, save: async () => {} }} />,
  );
  expect(html).toContain("학습자");
  expect(html).toContain("synthetic");
  expect(html).toContain("👤");
  expect(html).not.toContain("<img");
});

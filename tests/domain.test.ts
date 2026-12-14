import { test, expect } from "vitest";
import { memory } from "../src/mock";
test("W04 independent preview copy", async () => {
  const api = memory(),
    old = (await api.page("0"))[0]!;
  await api.commit({ type: "copy", id: "new", deck: "1", old });
  await api.commit({ type: "remove", old });
  expect((await api.page("1"))[0]).toMatchObject({ id: "new", term: old.term });
});

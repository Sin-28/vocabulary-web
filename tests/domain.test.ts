import { test, expect } from "vitest";
import { memory } from "../src/mock";
import { transfer, search } from "../src/domain";
test("W04 W05 isolated copy and private search", () => {
  const r = memory(),
    d = r.load("일반 사용자");
  const w = d.words[0]!,
    a = d.books[0]!;
  const copy = transfer(w, a, d.books[3]!, false)[1]!;
  expect(copy.id).not.toBe(w.id);
  expect(copy.books).toEqual(["4"]);
  expect(d.notes[copy.id]).toBeUndefined();
  expect(() => transfer(w, a, d.books[5]!, true)).toThrow();
  expect(search(d, "선두", "", "", false, "이름순")).toHaveLength(1);
  expect(r.load("서비스 관리자").words).toHaveLength(0);
  expect(d.words.map((x) => x.ipa)).toEqual(
    expect.arrayContaining([
      "/ˈæp.əl/",
      "/ˈekwɪpmənt/",
      "/ˈsʌtəl/",
      "/liːd/",
      "/led/",
      "/ˌkɪnəˈmætɪks/",
    ]),
  );
});

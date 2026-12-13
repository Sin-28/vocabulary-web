import { expect, test } from "vitest";
import { phaseLabel } from "../src/status";
test("phase numbering", () => {
  expect(phaseLabel(0)).toBe("P00");
  expect(phaseLabel(10)).toBe("P10");
});
test.each([-1, 0.5, 100, NaN])("rejects %s", (n) =>
  expect(() => phaseLabel(n)).toThrow(RangeError),
);

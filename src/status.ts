export function phaseLabel(number: number) {
  if (!Number.isInteger(number) || number < 0 || number > 99)
    throw new RangeError("Invalid phase");
  return "P" + String(number).padStart(2, "0");
}

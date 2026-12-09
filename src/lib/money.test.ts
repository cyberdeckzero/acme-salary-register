import { expect, it } from "vitest";
import { parseSalary } from "./money";

it.each([
  ["10.01", 1001],
  ["0.01", 1],
  ["500", 50000],
  ["3.4", 340],
])("parses %s exactly", (value, cents) => {
  expect(parseSalary(String(value))).toBe(cents);
});
it.each(["0", "-1", "1.001", "", "1e3", "99999999999999999999", "."])(
  "rejects invalid salary %j",
  (value) => {
    expect(() => parseSalary(value)).toThrow();
  },
);

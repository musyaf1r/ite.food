import { describe, expect, it } from "vitest";
import { parseBudgetAmount } from "@/data/options";

describe("custom budget amount", () => {
  it("accepts positive integer amounts beyond the recommendation values", () => {
    expect(parseBudgetAmount("175000")).toBe(BigInt(175_000));
    expect(parseBudgetAmount("92130")).toBe(BigInt(92_130));
    expect(parseBudgetAmount("2500000")).toBe(BigInt(2_500_000));
    expect(parseBudgetAmount("9007199254740992")).toBe(BigInt("9007199254740992"));
  });

  it("rejects empty, non-integer, zero, and negative amounts", () => {
    for (const value of ["", "abc", "175000.5", "0", "-500"]) {
      expect(parseBudgetAmount(value)).toBeNull();
    }
  });
});

import { describe, test, expect } from "bun:test";
import { calculateBalance, balanceTotalsFromRows } from "@/lib/balance";

describe("calculateBalance", () => {
  test("balanced when input equals product+loss+returned", () => {
    const r = calculateBalance({
      inputKg: "100.0000",
      productKg: "90.0000",
      lossKg: "5.0000",
      returnedKg: "5.0000",
    });
    expect(r.varianceKg).toBe("0.0000");
    expect(r.balanced).toBe(true);
  });

  test("unbalanced (positive variance)", () => {
    const r = calculateBalance({
      inputKg: "100.0000",
      productKg: "90.0000",
      lossKg: "5.0000",
      returnedKg: "0.0000",
    });
    expect(r.varianceKg).toBe("5.0000");
    expect(r.balanced).toBe(false);
  });

  test("unbalanced (negative variance)", () => {
    const r = calculateBalance({
      inputKg: "90.0000",
      productKg: "95.0000",
      lossKg: "0.0000",
      returnedKg: "0.0000",
    });
    expect(r.varianceKg).toBe("-5.0000");
    expect(r.balanced).toBe(false);
  });

  test("handles fractional quantities without float error", () => {
    const r = calculateBalance({
      inputKg: "0.1000",
      productKg: "0.0500",
      lossKg: "0.0500",
      returnedKg: "0.0000",
    });
    expect(r.varianceKg).toBe("0.0000");
    expect(r.balanced).toBe(true);
  });

  test("handles values without trailing zeros", () => {
    const r = calculateBalance({
      inputKg: "100",
      productKg: "90",
      lossKg: "5",
      returnedKg: "5",
    });
    expect(r.varianceKg).toBe("0.0000");
    expect(r.balanced).toBe(true);
  });
});

describe("balanceTotalsFromRows", () => {
  // Regression: `row.flowType in totals` compared "INPUT" with "inputKg",
  // never matched, so every row was skipped and variance was always 0.
  test("maps DB flow types onto balance keys", () => {
    const totals = balanceTotalsFromRows([
      { flowType: "INPUT", total: "100.0000" },
      { flowType: "PRODUCT", total: "50.0000" },
      { flowType: "LOSS", total: "10.0000" },
    ]);

    expect(totals).toEqual({
      inputKg: "100.0000",
      productKg: "50.0000",
      lossKg: "10.0000",
      returnedKg: "0",
    });

    const balance = calculateBalance(totals);
    expect(balance.varianceKg).toBe("40.0000");
    expect(balance.balanced).toBe(false);
  });

  test("balanced run reports zero variance", () => {
    const totals = balanceTotalsFromRows([
      { flowType: "INPUT", total: "100.0000" },
      { flowType: "PRODUCT", total: "80.0000" },
      { flowType: "LOSS", total: "20.0000" },
    ]);
    expect(calculateBalance(totals).balanced).toBe(true);
  });

  test("empty rows yield all-zero totals", () => {
    expect(balanceTotalsFromRows([])).toEqual({
      inputKg: "0",
      productKg: "0",
      lossKg: "0",
      returnedKg: "0",
    });
  });
});
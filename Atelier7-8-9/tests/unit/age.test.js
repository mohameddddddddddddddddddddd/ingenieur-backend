import { describe, it, expect } from "vitest";
import { calculerAge, peutDonner } from "../../src/utils/age.js";

describe("calculerAge", () => {
  const ref = new Date("2026-12-02");

  it("compte les années complètes", () => {
    expect(calculerAge("2000-01-15", ref)).toBe(26);
  });

  it("retire un an si l'anniversaire n'est pas encore passé", () => {
    expect(calculerAge("2000-12-25", ref)).toBe(25);
  });

  it("le jour de l'anniversaire, l'âge augmente", () => {
    expect(calculerAge("2008-12-02", ref)).toBe(18);
  });
});

describe("peutDonner", () => {
  it.each([18, 30, 65])("accepte %i ans", (age) => {
    expect(peutDonner(age)).toBe(true);
  });

  it.each([17, 66, -1, 20.5])("refuse %s ans", (age) => {
    expect(peutDonner(age)).toBe(false);
  });
});

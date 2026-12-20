import { describe, expect, it } from "vitest";
import { isRestrictedIngredient } from "@/lib/ingredient-safety";

describe("ingredient safety checks", () => {
  it("recognizes common soy derivatives for a soy allergy", () => {
    expect(isRestrictedIngredient("Tahu", { allergies: ["Kedelai"], dislikedIngredients: [] })).toBe(true);
    expect(isRestrictedIngredient("Beras putih", { allergies: ["Kedelai"], dislikedIngredients: [] })).toBe(false);
  });

  it("matches a disliked ingredient without allowing it into pantry selections", () => {
    expect(isRestrictedIngredient("Pare", { allergies: [], dislikedIngredients: ["pare"] })).toBe(true);
  });
});

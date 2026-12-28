import { describe, expect, it } from "vitest";
import { isRestrictedIngredient } from "@/lib/ingredient-safety";

describe("ingredient safety checks", () => {
  it("recognizes common soy derivatives for a soy allergy", () => {
    expect(isRestrictedIngredient("Tahu", { allergies: ["Kedelai"], dislikedIngredients: [] })).toBe(true);
    expect(isRestrictedIngredient("Beras putih", { allergies: ["Kedelai"], dislikedIngredients: [] })).toBe(false);
  });

  it("recognizes Indonesian condiments that contain common allergens", () => {
    const cases: Array<[string, string]> = [
      ["terasi", "Udang / kerang / krustasea"],
      ["terasi", "Ikan"],
      ["kecap", "Kedelai"],
      ["kecap", "Gluten / gandum"],
      ["kecap ikan", "Ikan"],
      ["saus tiram", "Udang / kerang / krustasea"],
      ["petis", "Udang / kerang / krustasea"],
      ["petis", "Ikan"],
      ["ebi", "Udang / kerang / krustasea"],
    ];

    for (const [ingredient, allergy] of cases) {
      expect(isRestrictedIngredient(ingredient, { allergies: [allergy], dislikedIngredients: [] })).toBe(true);
    }
  });

  it("matches a disliked ingredient without allowing it into pantry selections", () => {
    expect(isRestrictedIngredient("Pare", { allergies: [], dislikedIngredients: ["pare"] })).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { swapPlannedRecipe } from "@/lib/recipe-swap";
import type { Recipe } from "@/types/meal-plan";

const recipe = (id: string, day: string, mealTime: string, name: string, ingredients: string[] = []): Recipe => ({
  id,
  day,
  mealTime,
  name,
  ingredients: ingredients.map((ingredient) => ({ name: ingredient, amount: "1" })),
  estimatedPrice: 10_000,
  calories: 300,
  durationMinutes: 20,
  tools: [],
  steps: [],
});

describe("swapPlannedRecipe", () => {
  it("swaps with an unpinned safe recipe at the same meal time and keeps schedule slots", () => {
    const recipes = [
      recipe("one", "Senin", "Makan siang", "Menu A"),
      recipe("two", "Selasa", "Makan siang", "Menu B"),
      recipe("three", "Rabu", "Makan malam", "Menu C"),
    ];

    const result = swapPlannedRecipe(recipes, "one", () => false);

    expect(result?.replacementDay).toBe("Selasa");
    expect(result?.recipes.map(({ id, day, name }) => ({ id, day, name }))).toEqual([
      { id: "one", day: "Senin", name: "Menu B" },
      { id: "two", day: "Selasa", name: "Menu A" },
      { id: "three", day: "Rabu", name: "Menu C" },
    ]);
  });

  it("uses the chosen replacement recipe and rejects unavailable choices", () => {
    const recipes = [
      recipe("one", "Senin", "Makan siang", "Menu A"),
      recipe("two", "Selasa", "Makan malam", "Menu B"),
      recipe("three", "Rabu", "Makan siang", "Menu C"),
    ];

    const result = swapPlannedRecipe(recipes, "one", () => false, "two");

    expect(result?.replacementDay).toBe("Selasa");
    expect(result?.recipes.map(({ id, day, mealTime, name }) => ({ id, day, mealTime, name }))).toEqual([
      { id: "one", day: "Senin", mealTime: "Makan siang", name: "Menu B" },
      { id: "two", day: "Selasa", mealTime: "Makan malam", name: "Menu A" },
      { id: "three", day: "Rabu", mealTime: "Makan siang", name: "Menu C" },
    ]);
    expect(swapPlannedRecipe(recipes, "one", () => false, "missing")).toBeNull();
  });

  it("does not swap a pinned menu or use pinned and restricted replacements", () => {
    const recipes = [
      { ...recipe("one", "Senin", "Makan malam", "Menu A"), pinned: true },
      { ...recipe("two", "Selasa", "Makan malam", "Menu B"), pinned: true },
      recipe("three", "Rabu", "Makan siang", "Menu C", ["Kacang"]),
    ];

    expect(swapPlannedRecipe(recipes, "one", () => false)).toBeNull();
    expect(swapPlannedRecipe(recipes, "two", (ingredient) => ingredient === "Kacang")).toBeNull();
  });
});

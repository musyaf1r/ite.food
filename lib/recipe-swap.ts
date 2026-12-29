import type { Recipe } from "@/types/meal-plan";

export function swapPlannedRecipe(
  recipes: Recipe[],
  recipeId: string,
  isRestricted: (ingredient: string) => boolean,
  replacementId?: string,
): { recipes: Recipe[]; replacementDay: string } | null {
  const currentIndex = recipes.findIndex((recipe) => recipe.id === recipeId);
  const current = recipes[currentIndex];
  if (!current || current.pinned) return null;

  const isAvailable = (recipe: Recipe, index: number) =>
    index !== currentIndex &&
    !recipe.pinned &&
    recipe.ingredients.every(({ name }) => !isRestricted(name));
  const replacementIndex = replacementId
    ? recipes.findIndex((recipe, index) => recipe.id === replacementId && isAvailable(recipe, index))
    : (() => {
      const sameMealReplacement = recipes.findIndex((recipe, index) =>
        isAvailable(recipe, index) && recipe.mealTime === current.mealTime,
      );
      return sameMealReplacement >= 0 ? sameMealReplacement : recipes.findIndex(isAvailable);
    })();
  if (replacementIndex < 0) return null;

  const replacement = recipes[replacementIndex];
  return {
    replacementDay: replacement.day,
    recipes: recipes.map((recipe, index) => {
      if (index === currentIndex) return { ...replacement, id: current.id, day: current.day, mealTime: current.mealTime };
      if (index === replacementIndex) return { ...current, id: replacement.id, day: replacement.day, mealTime: replacement.mealTime };
      return recipe;
    }),
  };
}

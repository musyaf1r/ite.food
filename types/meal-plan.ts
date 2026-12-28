export type IngredientGroup = {
  category: string;
  subcategory: string;
  items: string[];
};

export type MealPreferences = {
  budget: number;
  allergies: string[];
  adults: number;
  children: number;
  mealTimes: string[];
  days: string[];
  cookingTools: string[];
  customTools: { name: string; image?: string }[];
  diets: string[];
  cookingVibes: string[];
  calorieTarget: number | null;
  dislikedIngredients: string[];
  pantryIngredients: string[];
};

export type Recipe = {
  id: string;
  day: string;
  mealTime: string;
  name: string;
  pinned?: boolean;
  ingredients: { name: string; amount: string }[];
  estimatedPrice: number;
  calories: number;
  durationMinutes: number;
  tools: string[];
  steps: string[];
};

export type RecipeSuggestion = {
  id: string;
  name: string;
  area: string | null;
  category: string | null;
  matchedIngredients: string[];
  ingredients: { name: string; amount: string }[];
  instructions: string[];
  sourceUrl: string | null;
  videoUrl: string | null;
};

export type ShoppingItem = {
  id: string;
  name: string;
  category: string;
  estimatedPrice: number;
  checked: boolean;
};

export type MealPlan = {
  mode: "ai" | "demo";
  budget: number;
  estimatedTotal: number;
  remainingBudget: number;
  averageCaloriesPerDay: number;
  recipes: Recipe[];
  shoppingList: ShoppingItem[];
  notes: { mealPrep: string[]; savings: string[]; substitutions: string[] };
  sources: { title: string; url: string }[];
};

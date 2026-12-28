import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
  email: z.string().trim().toLowerCase().email("Format email tidak valid.").max(120),
  password: z.string().min(6, "Kata sandi minimal 6 karakter.").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid.").max(120),
  password: z.string().min(1, "Kata sandi wajib diisi.").max(128),
});

export const mealPreferencesSchema = z.object({
  budget: z.number().int().min(1).max(100_000_000),
  allergies: z.array(z.string().max(80)).max(30),
  adults: z.number().int().min(0).max(30),
  children: z.number().int().min(0).max(30),
  mealTimes: z.array(z.string().max(40)).min(1).max(10),
  days: z.array(z.string().max(20)).min(1).max(7),
  cookingTools: z.array(z.string().max(80)).max(50),
  customTools: z.array(z.object({ name: z.string().min(1).max(80) })).max(20),
  diets: z.array(z.string().max(80)).max(30),
  cookingVibes: z.array(z.string().max(80)).max(30),
  calorieTarget: z.number().int().min(500).max(10_000).nullable(),
  dislikedIngredients: z.array(z.string().max(100)).max(300),
  pantryIngredients: z.array(z.string().max(100)).max(300),
});

export const recipeSchema = z.object({
  id: z.string(),
  day: z.string(),
  mealTime: z.string(),
  name: z.string(),
  pinned: z.boolean().optional(),
  ingredients: z.array(z.object({ name: z.string(), amount: z.string() })),
  estimatedPrice: z.number().nonnegative(),
  calories: z.number().nonnegative(),
  durationMinutes: z.number().nonnegative(),
  tools: z.array(z.string()),
  steps: z.array(z.string()),
});

export const shoppingItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  estimatedPrice: z.number().nonnegative(),
  checked: z.boolean(),
});

export const mealPlanPayloadSchema = z.object({
  mode: z.enum(["ai", "demo"]),
  budget: z.number().nonnegative(),
  estimatedTotal: z.number().nonnegative(),
  remainingBudget: z.number(),
  averageCaloriesPerDay: z.number().nonnegative(),
  recipes: z.array(recipeSchema).min(1),
  shoppingList: z.array(shoppingItemSchema),
  notes: z.object({
    mealPrep: z.array(z.string()),
    savings: z.array(z.string()),
    substitutions: z.array(z.string()),
  }),
  sources: z.array(z.object({ title: z.string(), url: z.string() })),
});

export const recipeSuggestionSchema = z.object({
  id: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(200),
  area: z.string().max(100).nullable(),
  category: z.string().max(100).nullable(),
  matchedIngredients: z.array(z.string().max(100)).max(300),
  ingredients: z.array(z.object({
    name: z.string().trim().min(1).max(200),
    amount: z.string().max(100),
  })).max(30),
  instructions: z.array(z.string().max(3_000)).max(100),
  sourceUrl: z.string().url().nullable(),
  videoUrl: z.string().url().nullable(),
});

export const saveRecipesSchema = z.object({
  recipes: z.array(recipeSuggestionSchema).min(1).max(8),
});

export const createPlanSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  planDate: z.string().datetime().optional(),
  plan: mealPlanPayloadSchema,
  preferences: mealPreferencesSchema.optional(),
});

export const updatePlanSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  shoppingList: z.array(shoppingItemSchema).optional(),
  payload: mealPlanPayloadSchema.optional(),
});

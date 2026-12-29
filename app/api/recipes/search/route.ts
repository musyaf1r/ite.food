import { z } from "zod";
import { isRestrictedIngredient } from "@/lib/ingredient-safety";

const requestSchema = z.object({
  pantryIngredients: z.array(z.string().trim().min(1).max(100)).max(300).optional(),
  recipeName: z.string().trim().min(1).max(120).optional(),
  allergies: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  dislikedIngredients: z.array(z.string().trim().min(1).max(100)).max(300).default([]),
}).refine(({ pantryIngredients, recipeName }) => Boolean(recipeName) !== (pantryIngredients !== undefined), {
  message: "Pilih pencarian berdasarkan bahan atau nama resep.",
});

const filterResponseSchema = z.object({
  meals: z.array(z.object({
    idMeal: z.string(),
  })).nullable().optional(),
});

const lookupResponseSchema = z.object({
  meals: z.array(z.record(z.string(), z.unknown())).nullable().optional(),
});

const apiIngredientAliases: Record<string, string> = {
  ayam: "chicken",
  "daging ayam": "chicken",
  bebek: "duck",
  sapi: "beef",
  "daging sapi": "beef",
  telur: "egg",
  "telur ayam": "egg",
  "telur bebek": "egg",
  "telur puyuh": "egg",
  udang: "prawns",
  kentang: "potato",
  beras: "rice",
  "beras putih": "rice",
  "beras merah": "rice",
  tomat: "tomato",
  "bawang putih": "garlic",
  "bawang bombai": "onion",
  "bawang bombay": "onion",
  wortel: "carrot",
  brokoli: "broccoli",
  bayam: "spinach",
  "jamur kancing": "mushrooms",
  pasta: "pasta",
  tahu: "tofu",
  jagung: "corn",
  salmon: "salmon",
  tuna: "tuna",
  "ikan kod": "cod",
  "ikan salmon": "salmon",
  "ikan tuna": "tuna",
  "kacang arab": "chickpeas",
  "kacang arab chickpea": "chickpeas",
};

const apiBaseUrl = "https://www.themealdb.com/api/json/v1/1";
const maxSearchIngredients = 3;
const maxCandidateRecipes = 12;
const maxReturnedRecipes = 8;

function normalizeIngredient(value: string) {
  return value.toLocaleLowerCase("id-ID").replace(/\s*\([^)]*\)/g, "").trim();
}

function normalizeRecipeName(value: string) {
  return value.toLocaleLowerCase("id-ID").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function getApiSearchIngredients(ingredients: string[]) {
  const targets = new Map<string, string[]>();
  for (const ingredient of ingredients) {
    const apiIngredient = apiIngredientAliases[normalizeIngredient(ingredient)];
    if (!apiIngredient) continue;

    const labels = targets.get(apiIngredient);
    if (labels) {
      if (!labels.includes(ingredient)) labels.push(ingredient);
      continue;
    }
    if (targets.size >= maxSearchIngredients) continue;
    targets.set(apiIngredient, [ingredient]);
  }
  return Array.from(targets, ([apiIngredient, labels]) => ({ apiIngredient, labels }));
}

async function fetchMealDb(url: URL): Promise<unknown> {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`TheMealDB merespons dengan status ${response.status}.`);
  }
  return response.json();
}

function readString(record: Record<string, unknown>, key: string) {
  const value = record[key];
  return typeof value === "string" ? value.trim() : "";
}

function safeHttpUrl(value: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function getRecipeIngredients(meal: Record<string, unknown>) {
  const ingredients: { name: string; amount: string }[] = [];
  for (let index = 1; index <= 20; index += 1) {
    const name = readString(meal, `strIngredient${index}`);
    if (!name) continue;
    ingredients.push({
      name,
      amount: readString(meal, `strMeasure${index}`),
    });
  }
  return ingredients;
}

export async function POST(request: Request) {
  let preferences: z.infer<typeof requestSchema>;
  try {
    preferences = requestSchema.parse(await request.json());
  } catch (error) {
    const message = error instanceof z.ZodError
      ? error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")
      : "Payload JSON tidak valid.";
    return Response.json({ error: `Preferensi tidak valid. ${message}` }, { status: 400 });
  }

  const searchIngredients = getApiSearchIngredients(preferences.pantryIngredients ?? []);
  const recipeName = preferences.recipeName;
  if (recipeName) {
    try {
      const url = new URL(`${apiBaseUrl}/search.php`);
      url.searchParams.set("s", recipeName);
      const response = lookupResponseSchema.parse(await fetchMealDb(url));
      const recipe = response.meals?.find((meal) =>
        normalizeRecipeName(readString(meal, "strMeal")) === normalizeRecipeName(recipeName),
      );
      if (!recipe) return Response.json({ recipes: [] });

      const ingredients = getRecipeIngredients(recipe);
      if (ingredients.some(({ name }) => isRestrictedIngredient(name, {
        allergies: preferences.allergies,
        dislikedIngredients: preferences.dislikedIngredients.map(
          (ingredient) => apiIngredientAliases[normalizeIngredient(ingredient)] ?? ingredient,
        ),
      }))) {
        return Response.json({ recipes: [] });
      }

      return Response.json({
        recipes: [{
          id: readString(recipe, "idMeal"),
          name: readString(recipe, "strMeal"),
          area: readString(recipe, "strArea") || null,
          category: readString(recipe, "strCategory") || null,
          matchedIngredients: [],
          ingredients,
          instructions: readString(recipe, "strInstructions")
            .split(/\r?\n/)
            .map((step) => step.trim())
            .filter(Boolean),
          sourceUrl: safeHttpUrl(readString(recipe, "strSource")),
          videoUrl: safeHttpUrl(readString(recipe, "strYoutube")),
        }],
      });
    } catch (error) {
      console.error("Gagal mencari sumber resep dari TheMealDB:", error);
      return Response.json({ error: "Pencarian sumber resep gagal. Coba lagi sebentar lagi." }, { status: 502 });
    }
  }

  if (searchIngredients.length === 0) {
    return Response.json({
      error: "Pilih bahan dapur yang didukung untuk pencarian, seperti ayam, sapi, telur, kentang, tomat, atau udang.",
    }, { status: 422 });
  }

  try {
    const resultsByIngredient = await Promise.all(searchIngredients.map(async ({ apiIngredient }) => {
      const url = new URL(`${apiBaseUrl}/filter.php`);
      url.searchParams.set("i", apiIngredient);
      const response = filterResponseSchema.parse(await fetchMealDb(url));
      return response.meals ?? [];
    }));

    const candidates = new Map<string, string[]>();
    resultsByIngredient.forEach((meals, index) => {
      for (const meal of meals) {
        const matched = candidates.get(meal.idMeal) ?? [];
        for (const label of searchIngredients[index].labels) {
          if (!matched.includes(label)) matched.push(label);
        }
        candidates.set(meal.idMeal, matched);
      }
    });

    const candidateIds: string[] = [];
    for (let offset = 0; candidateIds.length < maxCandidateRecipes; offset += 1) {
      let foundAtOffset = false;
      for (const meals of resultsByIngredient) {
        const id = meals[offset]?.idMeal;
        if (!id) continue;
        foundAtOffset = true;
        if (!candidateIds.includes(id)) candidateIds.push(id);
        if (candidateIds.length >= maxCandidateRecipes) break;
      }
      if (!foundAtOffset) break;
    }

    const preferencesForSafety = {
      allergies: preferences.allergies,
      dislikedIngredients: preferences.dislikedIngredients.map(
        (ingredient) => apiIngredientAliases[normalizeIngredient(ingredient)] ?? ingredient,
      ),
    };
    const recipes = await Promise.all(candidateIds.map(async (id) => {
      const url = new URL(`${apiBaseUrl}/lookup.php`);
      url.searchParams.set("i", id);
      const response = lookupResponseSchema.parse(await fetchMealDb(url));
      const meal = response.meals?.[0];
      if (!meal) return null;

      const ingredients = getRecipeIngredients(meal);
      if (
        ingredients.length === 0 ||
        ingredients.some(({ name }) => isRestrictedIngredient(name, preferencesForSafety))
      ) {
        return null;
      }

      const instructions = readString(meal, "strInstructions")
        .split(/\r?\n/)
        .map((step) => step.trim())
        .filter(Boolean);

      return {
        id,
        name: readString(meal, "strMeal"),
        area: readString(meal, "strArea") || null,
        category: readString(meal, "strCategory") || null,
        matchedIngredients: candidates.get(id) ?? [],
        ingredients,
        instructions,
        sourceUrl: safeHttpUrl(readString(meal, "strSource")),
        videoUrl: safeHttpUrl(readString(meal, "strYoutube")),
      };
    }));

    return Response.json({
      recipes: recipes.filter((recipe) => recipe !== null).slice(0, maxReturnedRecipes),
    });
  } catch (error) {
    console.error("Gagal mencari resep dari TheMealDB:", error);
    return Response.json({
      error: "Pencarian resep gagal. Coba lagi sebentar lagi.",
    }, { status: 502 });
  }
}

import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { isRestrictedIngredient } from "@/lib/ingredient-safety";

const requestSchema = z.object({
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

const planSchema = z.object({
  estimatedTotal: z.number().nonnegative(),
  remainingBudget: z.number(),
  averageCaloriesPerDay: z.number().nonnegative(),
  recipes: z.array(z.object({
    id: z.string(),
    day: z.string(),
    mealTime: z.string(),
    name: z.string(),
    ingredients: z.array(z.object({ name: z.string(), amount: z.string() })),
    estimatedPrice: z.number().nonnegative(),
    calories: z.number().nonnegative(),
    durationMinutes: z.number().positive(),
    tools: z.array(z.string()),
    steps: z.array(z.string()),
  })).min(1),
  shoppingList: z.array(z.object({
    id: z.string(),
    name: z.string(),
    category: z.string(),
    estimatedPrice: z.number().nonnegative(),
  })),
  notes: z.object({
    mealPrep: z.array(z.string()),
    savings: z.array(z.string()),
    substitutions: z.array(z.string()),
  }),
});

function extractJson(text: string) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("Respons AI tidak memuat objek JSON.");
  return JSON.parse(cleaned.slice(start, end + 1)) as unknown;
}

export async function POST(request: Request) {
  let payload: z.infer<typeof requestSchema>;
  try {
    payload = requestSchema.parse(await request.json());
  } catch (error) {
    const message = error instanceof z.ZodError
      ? error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")
      : "Payload JSON tidak valid.";
    return Response.json({ error: `Preferensi tidak valid. ${message}` }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({
      error: "GEMINI_API_KEY belum diatur. Mode demo tersedia agar dashboard tetap bisa dicoba.",
      mode: "demo",
    }, { status: 503 });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const prompt = `Susun rencana menu dan belanja rumahan untuk pasar Indonesia berdasarkan preferensi berikut:
${JSON.stringify(payload)}

Gunakan Google Search grounding untuk memeriksa harga bahan dan referensi resep lokal. Kembalikan hanya JSON valid tanpa markdown dengan properti:
estimatedTotal (number Rupiah), remainingBudget (number Rupiah), averageCaloriesPerDay (number),
recipes (array berisi id, day, mealTime, name, ingredients [{name, amount}], estimatedPrice,
calories, durationMinutes, tools [string], steps [string]),
shoppingList (array bahan yang belum ada di pantry, dengan id, name, category, estimatedPrice),
notes ({mealPrep: string[], savings: string[], substitutions: string[]}).

Aturan keselamatan makanan: jangan gunakan bahan yang cocok dengan alergi atau daftar tidak disukai, termasuk nama sinonimnya. Jangan anggap bahan alergi aman hanya karena bahan itu ada di pantry. Utamakan bahan yang sudah ada, dan jangan masukkan lagi ke shoppingList. Gunakan hanya alat masak yang tersedia. Sesuaikan jumlah porsi: tiap anak dihitung 0,65 porsi dewasa. Batasi menu ke hari dan waktu makan yang dipilih. Usahakan total belanja tidak melebihi budget. Tulis takaran jelas, estimasi harga dalam Rupiah tanpa klaim harga pasti, dan langkah memasak ringkas.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.3,
      },
    });
    const validated = planSchema.parse(extractJson(response.text ?? ""));
    const plannedIngredients = [
      ...validated.recipes.flatMap((recipe) => recipe.ingredients.map((ingredient) => ingredient.name)),
      ...validated.shoppingList.map((item) => item.name),
    ];
    const pantry = new Set(payload.pantryIngredients.map((item) => item.toLocaleLowerCase("id-ID")));
    if (
      plannedIngredients.some((name) => isRestrictedIngredient(name, payload)) ||
      validated.recipes.some((recipe) => !payload.days.includes(recipe.day) || !payload.mealTimes.includes(recipe.mealTime)) ||
      validated.shoppingList.some((item) => pantry.has(item.name.toLocaleLowerCase("id-ID")))
    ) {
      throw new Error("Respons AI bertentangan dengan batasan preferensi.");
    }
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const sources = chunks.flatMap((chunk) => {
      const web = chunk.web;
      return web?.uri ? [{ title: web.title || web.uri, url: web.uri }] : [];
    });

    return Response.json({
      ...validated,
      budget: payload.budget,
      remainingBudget: payload.budget - validated.estimatedTotal,
      mode: "ai",
      sources,
    });
  } catch (error) {
    console.error("Gagal membuat rencana menu:", error);
    const rawMessage = error instanceof Error ? error.message : String(error);
    const isQuotaError = rawMessage.includes("429") || rawMessage.includes("RESOURCE_EXHAUSTED") || rawMessage.toLowerCase().includes("quota");
    const isNotFoundError = rawMessage.includes("404") || rawMessage.includes("NOT_FOUND");
    const message = isQuotaError
      ? "Kuota Gemini API habis (429). Periksa limit/billing di Google AI Studio, atau kosongkan GEMINI_API_KEY untuk mencoba mode demo."
      : isNotFoundError
        ? "Model Gemini tidak tersedia (404). Periksa GEMINI_MODEL di konfigurasi API."
        : "Gemini gagal menyusun rencana. Periksa konfigurasi API lalu coba lagi.";
    return Response.json({ error: message }, { status: 502 });
  }
}

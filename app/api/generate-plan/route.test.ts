import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { POST } from "./route";

const originalApiKey = process.env.GEMINI_API_KEY;
const validPreferences = {
  budget: 250_000,
  allergies: [],
  adults: 2,
  children: 1,
  mealTimes: ["Makan siang"],
  days: ["Senin"],
  cookingTools: ["kompor", "wajan"],
  customTools: [],
  diets: [],
  cookingVibes: [],
  calorieTarget: null,
  dislikedIngredients: [],
  pantryIngredients: [],
};

const post = (body: unknown) => POST(new Request("http://localhost/api/generate-plan", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
}));

describe("POST /api/generate-plan", () => {
  beforeEach(() => {
    delete process.env.GEMINI_API_KEY;
  });

  afterAll(() => {
    if (originalApiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalApiKey;
  });

  it("returns an explicit demo fallback when the Gemini key is missing", async () => {
    const response = await post(validPreferences);
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({ mode: "demo" });
  });

  it("rejects incomplete preferences before calling Gemini", async () => {
    const response = await post({ ...validPreferences, days: [] });
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ error: expect.stringContaining("tidak valid") });
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const requestBody = {
  pantryIngredients: ["Ayam", "Kentang"],
  allergies: ["Susu / dairy"],
  dislikedIngredients: ["Bawang putih"],
};

const post = (body: unknown) => POST(new Request("http://localhost/api/recipes/search", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
}));

describe("POST /api/recipes/search", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(input instanceof Request ? input.url : String(input));
      if (url.pathname.endsWith("/search.php")) {
        return Response.json({
          meals: [{
            idMeal: "one",
            strMeal: "Chicken and potato",
            strArea: "British",
            strCategory: "Chicken",
            strInstructions: "Cook until done.\r\nServe warm.",
            strSource: "https://example.com/recipe",
            strYoutube: "",
            strIngredient1: "Chicken",
            strMeasure1: "1",
          }],
        });
      }
      if (url.pathname.endsWith("/filter.php")) {
        return Response.json({
          meals: url.searchParams.get("i") === "chicken"
              ? [{ idMeal: "one" }, { idMeal: "two" }, { idMeal: "three" }]
            : [{ idMeal: "one" }],
        });
      }

      const id = url.searchParams.get("i");
      return Response.json({
        meals: [{
          idMeal: id,
          strMeal: id === "one" ? "Chicken and potato" : id === "two" ? "Creamy chicken" : "Garlic chicken",
          strArea: "British",
          strCategory: "Chicken",
          strInstructions: "Cook until done.\r\nServe warm.",
          strSource: "https://example.com/recipe",
          strYoutube: "",
          strIngredient1: "Chicken",
          strMeasure1: "1",
          strIngredient2: id === "one" ? "Potato" : id === "two" ? "Milk" : "Garlic Clove",
          strMeasure2: "2",
          strIngredient3: "",
          strMeasure3: "",
        }],
      });
    });
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("searches supported pantry ingredients and excludes recipes with restricted ingredients", async () => {
    const response = await post(requestBody);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      recipes: [{
        id: "one",
        matchedIngredients: ["Ayam", "Kentang"],
        ingredients: [
          { name: "Chicken", amount: "1" },
          { name: "Potato", amount: "2" },
        ],
        instructions: ["Cook until done.", "Serve warm."],
      }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it("explains when selected ingredients are not supported", async () => {
    const response = await post({
      pantryIngredients: ["Daun kelor"],
      allergies: [],
      dislikedIngredients: [],
    });

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({
      error: expect.stringContaining("bahan dapur yang didukung"),
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects malformed preferences", async () => {
    const response = await post({ pantryIngredients: "ayam" });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      error: expect.stringContaining("Preferensi tidak valid"),
    });
  });

  it("looks up an exact recipe source and returns an empty video link when none exists", async () => {
    const response = await post({ recipeName: "Chicken and potato" });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      recipes: [{
        name: "Chicken and potato",
        sourceUrl: "https://example.com/recipe",
        videoUrl: null,
      }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("/search.php?s=Chicken+and+potato");
  });

  it("rejects requests that combine recipe-name and pantry searches", async () => {
    const response = await post({ recipeName: "Chicken", pantryIngredients: ["Ayam"] });

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { POST } from "./route";

vi.mock("@/lib/auth", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: { savedRecipe: { createMany: vi.fn(), findMany: vi.fn() } },
}));

const recipe = {
  id: "recipe-1",
  name: "Ayam panggang",
  area: "Indonesia",
  category: "Chicken",
  matchedIngredients: ["Ayam"],
  ingredients: [{ name: "Chicken", amount: "1" }],
  instructions: ["Masak hingga matang."],
  sourceUrl: "https://example.com/recipe",
  videoUrl: null,
};

const post = (body: unknown) => POST(new Request("http://localhost/api/saved-recipes", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
}));

describe("POST /api/saved-recipes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("only saves valid chosen recipes for the signed-in user", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: "user-1",
      name: "Pengguna",
      email: "user@example.com",
    });
    vi.mocked(prisma.savedRecipe.createMany).mockResolvedValue({ count: 1 });

    const response = await post({ recipes: [recipe] });

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({ savedCount: 1 });
    expect(prisma.savedRecipe.createMany).toHaveBeenCalledWith({
      data: [{ userId: "user-1", sourceRecipeId: recipe.id, payload: recipe }],
      skipDuplicates: true,
    });
  });

  it("rejects empty or malformed selections without writing", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: "user-1",
      name: "Pengguna",
      email: "user@example.com",
    });

    const response = await post({ recipes: [] });

    expect(response.status).toBe(400);
    expect(prisma.savedRecipe.createMany).not.toHaveBeenCalled();
  });

  it("requires authentication and does not write search results", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    const response = await post({ recipes: [recipe] });

    expect(response.status).toBe(401);
    expect(prisma.savedRecipe.createMany).not.toHaveBeenCalled();
  });
});

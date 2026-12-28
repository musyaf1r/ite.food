import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recipeSuggestionSchema, saveRecipesSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Masuk untuk melihat menu tersimpan." }, { status: 401 });
  }

  try {
    const savedRecipes = await prisma.savedRecipe.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, payload: true, createdAt: true },
    });

    return Response.json({
      recipes: savedRecipes.map((item) => ({
        id: item.id,
        recipe: recipeSuggestionSchema.parse(item.payload),
        createdAt: item.createdAt,
      })),
    });
  } catch (error) {
    console.error("List saved recipes error:", error);
    return Response.json({ error: "Gagal memuat menu tersimpan." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Masuk untuk menyimpan menu." }, { status: 401 });
  }

  let body: z.infer<typeof saveRecipesSchema>;
  try {
    body = saveRecipesSchema.parse(await request.json());
  } catch (error) {
    const message = error instanceof z.ZodError
      ? error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")
      : "Data menu tidak valid.";
    return Response.json({ error: message }, { status: 400 });
  }

  try {
    const result = await prisma.savedRecipe.createMany({
      data: body.recipes.map((recipe) => ({
        userId: user.id,
        sourceRecipeId: recipe.id,
        payload: recipe,
      })),
      skipDuplicates: true,
    });
    return Response.json({ savedCount: result.count }, { status: 201 });
  } catch (error) {
    console.error("Save recipes error:", error);
    return Response.json({ error: "Gagal menyimpan menu." }, { status: 500 });
  }
}

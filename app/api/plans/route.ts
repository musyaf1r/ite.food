import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createPlanSchema } from "@/lib/validation";
import type { MealPlan } from "@/types/meal-plan";

function formatDefaultTitle(date: Date): string {
  return `Rencana ${new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date)}`;
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Belum masuk." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const dateParam = searchParams.get("date");

  let dateFilter: { gte: Date; lte: Date } | undefined;
  if (dateParam) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateParam);
    if (!match) {
      return Response.json(
        { error: "Format tanggal harus YYYY-MM-DD." },
        { status: 400 },
      );
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const start = new Date(year, month - 1, day, 0, 0, 0, 0);
    const end = new Date(year, month - 1, day, 23, 59, 59, 999);
    dateFilter = { gte: start, lte: end };
  }

  try {
    const plans = await prisma.mealPlan.findMany({
      where: {
        userId: user.id,
        ...(dateFilter ? { planDate: dateFilter } : {}),
      },
      orderBy: [{ planDate: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        planDate: true,
        mode: true,
        budget: true,
        estimatedTotal: true,
        remainingBudget: true,
        averageCaloriesPerDay: true,
        payload: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const summaries = plans.map((row) => {
      const payload = row.payload as unknown as Partial<MealPlan>;
      const recipes = Array.isArray(payload.recipes) ? payload.recipes : [];
      const shoppingList = Array.isArray(payload.shoppingList) ? payload.shoppingList : [];
      return {
        id: row.id,
        title: row.title,
        planDate: row.planDate,
        mode: row.mode,
        budget: row.budget,
        estimatedTotal: row.estimatedTotal,
        remainingBudget: row.remainingBudget,
        averageCaloriesPerDay: row.averageCaloriesPerDay,
        recipeCount: recipes.length,
        shoppingCount: shoppingList.length,
        checkedCount: shoppingList.filter((item) => item.checked).length,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    });

    return Response.json({ plans: summaries });
  } catch (error) {
    console.error("List meal plans error:", error);
    return Response.json(
      { error: "Gagal memuat riwayat rencana menu." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Belum masuk." }, { status: 401 });
  }

  let body: z.infer<typeof createPlanSchema>;
  try {
    const raw = await request.json();
    if (
      raw &&
      typeof raw === "object" &&
      "preferences" in raw &&
      raw.preferences &&
      typeof raw.preferences === "object" &&
      "customTools" in raw.preferences &&
      Array.isArray((raw.preferences as { customTools?: unknown[] }).customTools)
    ) {
      raw.preferences = {
        ...raw.preferences,
        customTools: (raw.preferences as { customTools: Array<{ name?: unknown }> }).customTools
          .filter((t) => t && typeof t.name === "string" && t.name.trim().length > 0)
          .map((t) => ({ name: String(t.name).trim() })),
      };
    }
    body = createPlanSchema.parse(raw);
  } catch (error) {
    const message = error instanceof z.ZodError
      ? error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")
      : "Data rencana menu tidak valid.";
    return Response.json({ error: message }, { status: 400 });
  }

  try {
    const planDate = body.planDate ? new Date(body.planDate) : new Date();
    const title = body.title || formatDefaultTitle(planDate);

    const created = await prisma.mealPlan.create({
      data: {
        userId: user.id,
        title,
        planDate,
        mode: body.plan.mode,
        budget: Math.round(body.plan.budget),
        estimatedTotal: Math.round(body.plan.estimatedTotal),
        remainingBudget: Math.round(body.plan.remainingBudget),
        averageCaloriesPerDay: Math.round(body.plan.averageCaloriesPerDay),
        payload: body.plan,
        preferencesSnapshot: body.preferences ?? undefined,
      },
      select: {
        id: true,
        title: true,
        planDate: true,
        mode: true,
        budget: true,
        estimatedTotal: true,
        remainingBudget: true,
        averageCaloriesPerDay: true,
        payload: true,
        preferencesSnapshot: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return Response.json({ plan: created }, { status: 201 });
  } catch (error) {
    console.error("Create meal plan error:", error);
    return Response.json(
      { error: "Gagal menyimpan rencana menu." },
      { status: 500 },
    );
  }
}

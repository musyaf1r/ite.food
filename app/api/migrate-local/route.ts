import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mealPlanPayloadSchema, mealPreferencesSchema } from "@/lib/validation";
import type { MealPlan, MealPreferences } from "@/types/meal-plan";

const migrateRequestSchema = z.object({
  preferences: z.unknown().optional(),
  plan: z.unknown().optional(),
  checkedIds: z.unknown().optional(),
});

function sanitizePreferences(raw: unknown): MealPreferences | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = { ...raw } as Record<string, unknown>;
  if (Array.isArray(candidate.customTools)) {
    candidate.customTools = candidate.customTools
      .filter((t): t is { name: string } => Boolean(t && typeof (t as { name?: unknown }).name === "string" && (t as { name: string }).name.trim().length > 0))
      .map((t) => ({ name: t.name.trim() }));
  }
  const parsed = mealPreferencesSchema.safeParse(candidate);
  return parsed.success ? parsed.data : null;
}

function sanitizePlan(rawPlan: unknown, rawCheckedIds: unknown): MealPlan | null {
  if (!rawPlan || typeof rawPlan !== "object") return null;
  const parsed = mealPlanPayloadSchema.safeParse(rawPlan);
  if (!parsed.success) return null;

  const checkedSet = new Set(
    Array.isArray(rawCheckedIds)
      ? rawCheckedIds.filter((id): id is string => typeof id === "string")
      : [],
  );

  return {
    ...parsed.data,
    shoppingList: parsed.data.shoppingList.map((item) => ({
      ...item,
      checked: item.checked || checkedSet.has(item.id),
    })),
  };
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Belum masuk." }, { status: 401 });
  }

  let body: z.infer<typeof migrateRequestSchema>;
  try {
    body = migrateRequestSchema.parse(await request.json());
  } catch {
    return Response.json({ error: "Payload migrasi tidak valid." }, { status: 400 });
  }

  let importedPreferences = false;
  let importedPlanId: string | null = null;
  let skippedInvalidPreferences = false;
  let skippedInvalidPlan = false;

  try {
    const validPreferences = body.preferences !== undefined ? sanitizePreferences(body.preferences) : null;
    if (body.preferences !== undefined && !validPreferences) {
      skippedInvalidPreferences = true;
    }

    if (validPreferences) {
      const existingPref = await prisma.mealPreference.findUnique({
        where: { userId: user.id },
        select: { id: true },
      });

      if (!existingPref) {
        await prisma.mealPreference.create({
          data: {
            userId: user.id,
            preferences: validPreferences,
          },
        });
        importedPreferences = true;
      }
    }

    const validPlan = body.plan !== undefined ? sanitizePlan(body.plan, body.checkedIds) : null;
    if (body.plan !== undefined && !validPlan) {
      skippedInvalidPlan = true;
    }

    if (validPlan) {
      const existingPlans = await prisma.mealPlan.findMany({
        where: { userId: user.id },
        select: {
          id: true,
          mode: true,
          budget: true,
          estimatedTotal: true,
          payload: true,
        },
        take: 25,
        orderBy: { createdAt: "desc" },
      });

      const isDuplicate = existingPlans.some((existing) => {
        const existingPayload = existing.payload as unknown as Partial<MealPlan>;
        const existingFirstRecipe = existingPayload.recipes?.[0]?.name ?? "";
        const incomingFirstRecipe = validPlan.recipes[0]?.name ?? "";
        return (
          existing.mode === validPlan.mode &&
          existing.budget === Math.round(validPlan.budget) &&
          existing.estimatedTotal === Math.round(validPlan.estimatedTotal) &&
          (existingPayload.recipes?.length ?? 0) === validPlan.recipes.length &&
          existingFirstRecipe === incomingFirstRecipe
        );
      });

      if (!isDuplicate) {
        const created = await prisma.mealPlan.create({
          data: {
            userId: user.id,
            title: `Rencana dari browser (${new Intl.DateTimeFormat("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }).format(new Date())})`,
            planDate: new Date(),
            mode: validPlan.mode,
            budget: Math.round(validPlan.budget),
            estimatedTotal: Math.round(validPlan.estimatedTotal),
            remainingBudget: Math.round(validPlan.remainingBudget),
            averageCaloriesPerDay: Math.round(validPlan.averageCaloriesPerDay),
            payload: validPlan,
            preferencesSnapshot: validPreferences ?? undefined,
          },
          select: { id: true },
        });
        importedPlanId = created.id;
      }
    }

    return Response.json({
      ok: true,
      importedPreferences,
      importedPlanId,
      skippedInvalidPreferences,
      skippedInvalidPlan,
    });
  } catch (error) {
    console.error("LocalStorage migration error:", error);
    return Response.json(
      { error: "Gagal memigrasikan data lokal." },
      { status: 500 },
    );
  }
}

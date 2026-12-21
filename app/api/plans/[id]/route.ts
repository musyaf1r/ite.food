import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updatePlanSchema } from "@/lib/validation";
import type { MealPlan } from "@/types/meal-plan";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Belum masuk." }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const record = await prisma.mealPlan.findFirst({
      where: { id, userId: user.id },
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

    if (!record) {
      return Response.json(
        { error: "Rencana menu tidak ditemukan." },
        { status: 404 },
      );
    }

    return Response.json({ plan: record });
  } catch (error) {
    console.error("Get meal plan error:", error);
    return Response.json(
      { error: "Gagal memuat rencana menu." },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Belum masuk." }, { status: 401 });
  }

  const { id } = await context.params;

  let body: z.infer<typeof updatePlanSchema>;
  try {
    body = updatePlanSchema.parse(await request.json());
  } catch (error) {
    const message = error instanceof z.ZodError
      ? error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")
      : "Data pembaruan tidak valid.";
    return Response.json({ error: message }, { status: 400 });
  }

  try {
    const existing = await prisma.mealPlan.findFirst({
      where: { id, userId: user.id },
      select: {
        id: true,
        payload: true,
      },
    });

    if (!existing) {
      return Response.json(
        { error: "Rencana menu tidak ditemukan." },
        { status: 404 },
      );
    }

    const currentPayload = existing.payload as unknown as MealPlan;
    const nextPayload: MealPlan = body.payload
      ? body.payload
      : body.shoppingList
        ? { ...currentPayload, shoppingList: body.shoppingList }
        : currentPayload;

    const updated = await prisma.mealPlan.update({
      where: { id: existing.id },
      data: {
        ...(body.title ? { title: body.title } : {}),
        payload: nextPayload,
        estimatedTotal: Math.round(nextPayload.estimatedTotal),
        remainingBudget: Math.round(nextPayload.remainingBudget),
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
        updatedAt: true,
      },
    });

    return Response.json({ plan: updated });
  } catch (error) {
    console.error("Update meal plan error:", error);
    return Response.json(
      { error: "Gagal memperbarui rencana menu." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Belum masuk." }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const result = await prisma.mealPlan.deleteMany({
      where: { id, userId: user.id },
    });

    if (result.count === 0) {
      return Response.json(
        { error: "Rencana menu tidak ditemukan." },
        { status: 404 },
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Delete meal plan error:", error);
    return Response.json(
      { error: "Gagal menghapus rencana menu." },
      { status: 500 },
    );
  }
}

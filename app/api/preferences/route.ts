import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mealPreferencesSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Belum masuk." }, { status: 401 });
  }

  try {
    const record = await prisma.mealPreference.findUnique({
      where: { userId: user.id },
      select: {
        preferences: true,
        updatedAt: true,
      },
    });

    return Response.json({
      preferences: record?.preferences ?? null,
      updatedAt: record?.updatedAt ?? null,
    });
  } catch (error) {
    console.error("Get preferences error:", error);
    return Response.json(
      { error: "Gagal memuat preferensi." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Belum masuk." }, { status: 401 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const sanitized =
    rawBody && typeof rawBody === "object" && "customTools" in rawBody && Array.isArray((rawBody as { customTools?: unknown[] }).customTools)
      ? {
          ...rawBody,
          customTools: (rawBody as { customTools: Array<{ name?: unknown }> }).customTools
            .filter((t) => t && typeof t.name === "string" && t.name.trim().length > 0)
            .map((t) => ({ name: String(t.name).trim() })),
        }
      : rawBody;

  let preferences: z.infer<typeof mealPreferencesSchema>;
  try {
    preferences = mealPreferencesSchema.parse(sanitized);
  } catch (error) {
    const message = error instanceof z.ZodError
      ? error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")
      : "Preferensi tidak valid.";
    return Response.json({ error: message }, { status: 400 });
  }

  try {
    const saved = await prisma.mealPreference.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        preferences,
      },
      update: {
        preferences,
      },
      select: {
        preferences: true,
        updatedAt: true,
      },
    });

    return Response.json({
      preferences: saved.preferences,
      updatedAt: saved.updatedAt,
    });
  } catch (error) {
    console.error("Save preferences error:", error);
    return Response.json(
      { error: "Gagal menyimpan preferensi." },
      { status: 500 },
    );
  }
}

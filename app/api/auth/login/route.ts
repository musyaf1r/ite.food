import { z } from "zod";
import { createSession, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let payload: z.infer<typeof loginSchema>;
  try {
    payload = loginSchema.parse(await request.json());
  } catch (error) {
    const message = error instanceof z.ZodError
      ? error.issues.map((issue) => issue.message).join(" ")
      : "Data masuk tidak valid.";
    return Response.json({ error: message }, { status: 400 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: payload.email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
      },
    });

    if (!user) {
      return Response.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 },
      );
    }

    const valid = await verifyPassword(payload.password, user.passwordHash);
    if (!valid) {
      return Response.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 },
      );
    }

    await createSession(user.id);
    return Response.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return Response.json(
      { error: "Gagal masuk ke akun. Coba lagi nanti." },
      { status: 500 },
    );
  }
}

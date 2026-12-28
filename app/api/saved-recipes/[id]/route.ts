import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Masuk untuk menghapus menu tersimpan." }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const result = await prisma.savedRecipe.deleteMany({
      where: { id, userId: user.id },
    });
    if (result.count === 0) {
      return Response.json({ error: "Menu tersimpan tidak ditemukan." }, { status: 404 });
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Delete saved recipe error:", error);
    return Response.json({ error: "Gagal menghapus menu tersimpan." }, { status: 500 });
  }
}

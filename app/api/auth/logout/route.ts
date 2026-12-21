import { deleteCurrentSession } from "@/lib/auth";

export async function POST() {
  try {
    await deleteCurrentSession();
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Logout error:", error);
    return Response.json(
      { error: "Gagal keluar dari sesi." },
      { status: 500 },
    );
  }
}

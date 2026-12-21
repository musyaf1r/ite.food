import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader.match(/(?:^|;\s*)itefood_session=([^;]*)/);
  const token = match?.[1] ?? "";

  try {
    const user = await getCurrentUser(token);

    if (!user) {
      return Response.json({ error: "Belum masuk." }, { status: 401 });
    }

    return Response.json({ user });
  } catch (error) {
    console.error("Session check error:", error);
    return Response.json(
      { error: "Gagal memeriksa sesi." },
      { status: 500 },
    );
  }
}
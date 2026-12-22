import { getAdminPassword, isAuthed, setAdminPassword } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  return Response.json({ password: getAdminPassword() });
}

export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Body tidak valid." }, { status: 400 });

  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");
  const forgot = body.forgot === true;

  if (!forgot && currentPassword !== getAdminPassword()) {
    return Response.json({ error: "Kata sandi saat ini salah." }, { status: 403 });
  }
  if (newPassword.length < 6) {
    return Response.json({ error: "Kata sandi baru harus minimal 6 karakter." }, { status: 422 });
  }

  setAdminPassword(newPassword);
  return Response.json({ ok: true });
}

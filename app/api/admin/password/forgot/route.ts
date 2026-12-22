import { setAdminPassword } from "@/lib/admin";

export const dynamic = "force-dynamic";

// Reset "lupa kata sandi" dari halaman login, tanpa login.
// Dijaga oleh ADMIN_RESET_KEY (env). Set variabel ini untuk mengaktifkan fitur ini.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Body tidak valid." }, { status: 400 });

  const recoveryKey = process.env.ADMIN_RESET_KEY ?? "";
  if (!recoveryKey) {
    return Response.json(
      { error: "Reset lupa kata sandi belum dikonfigurasi. Setel ADMIN_RESET_KEY di .env." },
      { status: 400 },
    );
  }
  if (String(body.recoveryKey ?? "") !== recoveryKey) {
    return Response.json({ error: "Kunci recovery salah." }, { status: 403 });
  }

  const newPassword = String(body.newPassword ?? "");
  const confirm = String(body.confirm ?? "");
  if (newPassword.length < 6) {
    return Response.json({ error: "Kata sandi baru harus minimal 6 karakter." }, { status: 422 });
  }
  if (newPassword !== confirm) {
    return Response.json({ error: "Konfirmasi kata sandi tidak cocok." }, { status: 422 });
  }

  setAdminPassword(newPassword);
  return Response.json({ ok: true });
}

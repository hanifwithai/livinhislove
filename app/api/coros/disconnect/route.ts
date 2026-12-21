import { isAuthed } from "@/lib/admin";
import { revokeCoros } from "@/lib/coros";
export const dynamic = "force-dynamic";
/** POST /api/coros/disconnect — putuskan koneksi COROS (admin only). Data aktivitas tetap disimpan. */
export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  await revokeCoros();
  return Response.json({ ok: true });
}

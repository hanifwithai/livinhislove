import { isAuthed } from "@/lib/admin";
import { clearAuth } from "@/lib/strava";

export const dynamic = "force-dynamic";

/** POST /api/strava/disconnect — putuskan koneksi Strava (admin only). */
export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  clearAuth();
  return Response.json({ ok: true });
}

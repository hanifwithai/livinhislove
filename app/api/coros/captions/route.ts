import { isAuthed } from "@/lib/admin";
import { readCorosActivities, readCorosAuth, setCorosRunCaption } from "@/lib/coros";
export const dynamic = "force-dynamic";
/**
 * GET /api/coros/captions — daftar aktivitas COROS + caption (admin only).
 */
export async function GET(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const [file, auth] = await Promise.all([readCorosActivities(), readCorosAuth()]);
  return Response.json({
    connected: Boolean(auth),
    syncedAt: file.syncedAt ?? null,
    activities: file.activities.map((a) => ({
      id: a.id,
      name: a.name,
      date: a.date,
      distanceMeters: a.distanceMeters,
      movingTimeSec: a.movingTimeSec,
      caption: a.caption ?? "",
    })),
  });
}

/**
 * POST /api/coros/captions  { id, caption }
 * Menyimpan caption penulis untuk satu aktivitas lari COROS (admin only).
 */
export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { id?: string; caption?: string } | null;
  if (!body || !body.id) return Response.json({ error: "ID aktivitas wajib diisi." }, { status: 400 });
  const caption = String(body.caption ?? "").slice(0, 500);
  const ok = await setCorosRunCaption(String(body.id), caption);
  if (!ok) return Response.json({ error: "Aktivitas COROS tidak ditemukan." }, { status: 404 });
  const file = await readCorosActivities();
  const updated = file.activities.find((a) => a.id === String(body.id));
  return Response.json({ ok: true, activity: updated });
}

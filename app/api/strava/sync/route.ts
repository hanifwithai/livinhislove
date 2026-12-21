import { isAuthed } from "@/lib/admin";
import { readActivities, syncStravaRuns, summarizeRuns } from "@/lib/strava";
export const dynamic = "force-dynamic";
/**
 * POST /api/strava/sync
 * Menarik SELURUH riwayat aktivitas lari dari Strava ke cache lokal (admin only).
 * Query: ?pages=N (opsional; 0 = semua halaman, default 0).
 */
export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const raw = new URL(request.url).searchParams.get("pages");
  const pagesParam = raw === null || raw === "" ? 0 : Number(raw);
  const pages = Number.isFinite(pagesParam) && pagesParam > 0 ? Math.floor(pagesParam) : 0;
  const result = await syncStravaRuns(pages);
  if (!result.ok) {
    return Response.json({ ok: false, error: result.error ?? "Sinkronisasi gagal." }, { status: 400 });
  }
  const file = readActivities();
  return Response.json({
    ok: true,
    synced: result.count,
    activityCount: file.activities.length,
    syncedAt: file.syncedAt,
    summary: summarizeRuns(file.activities),
  });
}

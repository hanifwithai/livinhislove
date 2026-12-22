import { isAuthed } from "@/lib/admin";
import { readCorosActivities, syncCorosRuns } from "@/lib/coros";
export const dynamic = "force-dynamic";
/**
 * POST /api/coros/sync
 * Menarik riwayat aktivitas lari dari COROS (via COROS MCP) ke cache lokal (admin only).
 */
export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const result = await syncCorosRuns();
  if (!result.ok) {
    return Response.json({ ok: false, error: result.error ?? "Sinkronisasi COROS gagal." }, { status: 400 });
  }
  const file = await readCorosActivities();
  return Response.json({
    ok: true,
    synced: result.count,
    activityCount: file.activities.length,
    syncedAt: file.syncedAt,
  });
}

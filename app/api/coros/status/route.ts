import { readCorosActivities, readCorosAuth } from "@/lib/coros";
export const dynamic = "force-dynamic";
/**
 * GET /api/coros/status
 * Status koneksi COROS + ringkasan sinkronisasi (dipakai panel admin).
 */
export async function GET() {
  const auth = readCorosAuth();
  const file = readCorosActivities();
  return Response.json({
    configured: Boolean(auth),
    connected: Boolean(auth),
    connectedAt: auth?.connectedAt ?? null,
    syncedAt: file.syncedAt ?? null,
    lastSyncError: file.lastSyncError ?? null,
    activityCount: file.activities.length,
  });
}

import { readActivities, readAuth, stravaConfigured } from "@/lib/strava";

export const dynamic = "force-dynamic";

/**
 * GET /api/strava/status
 * Status koneksi Strava + ringkasan sinkronisasi (dipakai panel admin).
 */
export async function GET() {
  const auth = readAuth();
  const file = readActivities();
  return Response.json({
    configured: stravaConfigured(),
    connected: Boolean(auth),
    athlete: auth?.athlete ?? file.athlete ?? null,
    connectedAt: auth?.connectedAt ?? null,
    syncedAt: file.syncedAt ?? null,
    lastSyncError: file.lastSyncError ?? null,
    activityCount: file.activities.length,
  });
}

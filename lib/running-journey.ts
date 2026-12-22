
import {
  mergeRunRecords,
  readCorosActivities,
  readCorosAuth,
  readCorosPersonalRecords,
  syncCorosPersonalRecords,
  syncCorosRuns,
  type CorosFitness,
  type CorosSyncResult,
} from "@/lib/coros";
import { allTimeRecordsFromCoros, buildAllTimeRecords, type AllTimeRecord } from "@/lib/running-records";
import { dashboardAnchorDate, buildRunningDashboard, type RunningDashboardData } from "@/lib/running-dashboard";
import {
  readActivities,
  readAuth,
  summarizeRuns,
  syncStravaRuns,
  type RunRecord,
  type RunSummary,
  type StravaAthlete,
  type SyncResult,
} from "@/lib/strava";

/**
 * RunningJourney — gabungan data lari dari semua sumber (Strava + COROS).
 * Halaman /running-journey dan /api/strava/runs memakai payload yang sama.
 */

export type RunningJourneySource = {
  connected: boolean;
  syncedAt: string | null;
  lastSyncError: string | null;
  count: number;
};

export type RunningJourneyPayload = {
  /** true bila minimal satu sumber (Strava atau COROS) terhubung */
  connected: boolean;
  athlete: StravaAthlete | null;
  syncedAt: string | null;
  lastSyncError: string | null;
  activities: RunRecord[];
  summary: RunSummary;
  sources: { strava: RunningJourneySource; coros: RunningJourneySource };
  /** Dashboard RunningJourney: Running Fitness + Weekly Activity + Training Summary */
  dashboard: RunningDashboardData;
  /** data EvoLab/COROS Running Fitness (null bila belum tersedia) */
  fitness: CorosFitness | null;
  allTimeRecords: AllTimeRecord[];
  allTimeRecordsUpdatedAt: string | null;
};

function newest(a: string | null | undefined, b: string | null | undefined): string | null {
  if (!a) return b ?? null;
  if (!b) return a;
  return a > b ? a : b;
}

export async function readRunningJourney(weekEndYmd?: string | null): Promise<RunningJourneyPayload> {
  const stravaAuth = readAuth();
  const stravaFile = readActivities();
  const corosAuth = await readCorosAuth();
  const corosFile = await readCorosActivities();

  const activities = mergeRunRecords(stravaFile.activities, corosFile.activities);
  const fitness = corosFile.fitness ?? null;
  const corosRecordsFile = await readCorosPersonalRecords();
  const corosRecords = allTimeRecordsFromCoros(corosRecordsFile.records);
  const allTimeRecords = corosRecords.length > 0 ? corosRecords : buildAllTimeRecords(activities);
  const dashboard = buildRunningDashboard(activities, fitness, weekEndYmd ?? null);
  const stravaConnected = Boolean(stravaAuth);
  const corosConnected = Boolean(corosAuth);
  const errors = [
    stravaFile.lastSyncError ? `Strava: ${stravaFile.lastSyncError}` : null,
    corosFile.lastSyncError ? `COROS: ${corosFile.lastSyncError}` : null,
  ].filter(Boolean);

  return {
    connected: stravaConnected || corosConnected,
    athlete: stravaAuth?.athlete ?? stravaFile.athlete ?? null,
    syncedAt: newest(stravaFile.syncedAt, corosFile.syncedAt),
    lastSyncError: errors.length > 0 ? errors.join(" · ") : null,
    activities,
    summary: summarizeRuns(activities),
    sources: {
      strava: {
        connected: stravaConnected,
        syncedAt: stravaFile.syncedAt ?? null,
        lastSyncError: stravaFile.lastSyncError ?? null,
        count: stravaFile.activities.length,
      },
      coros: {
        connected: corosConnected,
        syncedAt: corosFile.syncedAt ?? null,
        lastSyncError: corosFile.lastSyncError ?? null,
        count: corosFile.activities.length,
      },
    },
    dashboard,
    fitness,
    allTimeRecords,
    allTimeRecordsUpdatedAt: corosRecordsFile.updatedAt ?? null,
  };
}

/**
 * Cache dianggap basi setelah 30 detik; saat basi, sinkronisasi sumber yang terhubung dijalankan.
 * Personal records dianggap basi setelah 20 detik. Halaman mempoll API tiap 15 detik,
 * sehingga data diperbarui otomatis saat ada aktivitas baru.
 */
const STALE_MS = 30_000;
const RECORDS_STALE_MS = 20_000;

/** Tanggal acuan minggu berjalan untuk dashboard (hari ini, atau aktivitas terbaru bila lebih baru). */
export async function currentDashboardAnchor(payload?: RunningJourneyPayload): Promise<string> {
  const anchor = payload ?? (await readRunningJourney());
  return dashboardAnchorDate(anchor.activities);
}

/**
 * Sinkronkan sumber yang terhubung (best-effort) bila cache lokal sudah basi.
 * @param pagesForStrava jumlah halaman Strava bila cache belum kosong (1 = 30 terakhir);
 *                       bila kosong, seluruh halaman diambil. COROS selalu menarik daftar aktivitasnya.
 */
export async function refreshRunningJourney(pagesForStrava: (hasData: boolean) => number): Promise<void> {
  const stravaAuth = readAuth();
  const corosAuth = await readCorosAuth();
  const stravaFile = readActivities();
  const corosFile = await readCorosActivities();
  const isStale = (syncedAt?: string) => !syncedAt || Date.now() - new Date(syncedAt).getTime() > STALE_MS;

  const jobs: Promise<unknown>[] = [];
  const corosRecordsFile = await readCorosPersonalRecords();
  const recordsStale =
    !corosRecordsFile.updatedAt || Date.now() - new Date(corosRecordsFile.updatedAt).getTime() > RECORDS_STALE_MS;

  if (stravaAuth && isStale(stravaFile.syncedAt)) {
    jobs.push(syncStravaRuns(pagesForStrava(stravaFile.activities.length > 0)).catch(() => null));
  }
  if (corosAuth) {
    if (isStale(corosFile.syncedAt)) {
      jobs.push(syncCorosRuns().catch(() => null));
    } else if (recordsStale) {
      jobs.push(syncCorosPersonalRecords().catch(() => null));
    }
  }
  if (jobs.length > 0) await Promise.all(jobs);
}

export type CombinedSyncResult = {
  ok: boolean;
  error?: string;
  strava?: SyncResult;
  coros?: CorosSyncResult;
  records?: Awaited<ReturnType<typeof syncCorosPersonalRecords>>;
  total: number;
};

/** Sinkronkan penuh semua sumber yang terhubung (dipakai tombol admin / cron). */
export async function syncAllRunningJourney(): Promise<CombinedSyncResult> {
  const stravaAuth = readAuth();
  const corosAuth = await readCorosAuth();
  const [strava, coros] = await Promise.all([
    stravaAuth ? syncStravaRuns(0).catch((e: unknown) => ({ ok: false, count: 0, total: 0, pages: 0, error: e instanceof Error ? e.message : "Sinkronisasi gagal." })) : Promise.resolve(undefined),
    corosAuth ? syncCorosRuns().catch((e: unknown) => ({ ok: false, count: 0, total: 0, error: e instanceof Error ? e.message : "Sinkronisasi gagal." })) : Promise.resolve(undefined),
  ]);
  const records = corosAuth
    ? await syncCorosPersonalRecords().catch((e: unknown) => ({ ok: false, count: 0, total: 0, error: e instanceof Error ? e.message : "Sinkronisasi personal records gagal." }))
    : undefined;
  const errors = [
    strava?.ok === false ? strava.error : null,
    coros?.ok === false ? coros.error : null,
    records?.ok === false ? records.error : null,
  ].filter(Boolean);
  return {
    ok: errors.length === 0,
    error: errors.length > 0 ? errors.join(" · ") : undefined,
    strava,
    coros,
    records,
    total: (await readRunningJourney()).activities.length,
  };
}

export type { RunningDashboardData };
export { buildRunningDashboard };

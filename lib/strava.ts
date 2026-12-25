import fs from "fs";
import path from "path";
import crypto from "crypto";

/**
 * RunningJourney — integrasi Strava untuk halaman /running-journey.
 *
 * Data disimpan di folder .data/strava/ (JSON) agar tidak butuh database:
 *  - auth.json     : token OAuth Strava (access/refresh token, atlet)
 *  - activities.json : cache aktivitas lari dari Strava + caption per aktivitas
 *
 * Konfigurasi via environment variables:
 *  - STRAVA_CLIENT_ID
 *  - STRAVA_CLIENT_SECRET
 *  - STRAVA_REDIRECT_URI (opsional; default <origin>/api/strava/callback)
 */

const DATA_DIR = path.join(process.cwd(), ".data", "strava");
const AUTH_FILE = path.join(DATA_DIR, "auth.json");
const ACTIVITIES_FILE = path.join(DATA_DIR, "activities.json");

export const STRAVA_API = "https://www.strava.com/api/v3";
export const STRAVA_OAUTH_AUTHORIZE = "https://www.strava.com/oauth/authorize";
export const STRAVA_OAUTH_TOKEN = "https://www.strava.com/oauth/token";

export type StravaAthlete = {
  id: number;
  firstname?: string;
  lastname?: string;
  profile?: string;
  username?: string;
  city?: string;
  country?: string;
};

export type StravaAuth = {
  access_token: string;
  refresh_token: string;
  expires_at: number; // unix seconds
  athlete?: StravaAthlete;
  connectedAt: string;
};

export type RunRecord = {
  /** id aktivitas Strava */
  id: string;
  name: string;
  date: string; // YYYY-MM-DD (waktu lokal aktivitas)
  startDate: string; // ISO
  distanceMeters: number;
  movingTimeSec: number;
  elapsedTimeSec: number;
  elevationMeters: number;
  averageSpeedMs: number;
  maxSpeedMs: number;
  averageHeartrate?: number;
  maxHeartrate?: number;
  calories?: number;
  averageCadence?: number;
  sufferScore?: number;
  mapPolyline?: string;
  /** URL foto aktivitas (jika ada) */
  photos?: { url: string }[];
  /** Caption tulisan penulis untuk aktivitas ini (diedit dari /admin) */
  caption?: string;
  captionUpdatedAt?: string;
  /** Sumber aktivitas (default "strava"; COROS = "coros") */
  source?: "strava" | "coros";
  /** Jenis aktivitas: outdoor / indoor / trail (dari COROS) */
  runKind?: "outdoor" | "indoor" | "trail";
  /** Nama olahraga asal (mis. "Outdoor Run", "Indoor Run") */
  sportName?: string;
  /** Lokasi aktivitas (mis. "South Tangerang Run") */
  location?: string;
  /** Elevasi turun (m) — COROS: Elevation Gain / Loss */
  elevationLossMeters?: number;
  /** Training load / suffer score */
  trainingLoad?: number;
  aerobicTE?: number;
  anaerobicTE?: number;
  trainingFocus?: string;
  /** Avg. stride length (m) */
  strideLengthMeters?: number;
  /** Avg. power (W) */
  averagePower?: number;
};

type ActivitiesFile = {
  activities: RunRecord[];
  syncedAt?: string;
  athlete?: StravaAthlete;
  /** Pesan error terakhir saat sinkronisasi gagal (dibersihkan setelah sukses). */
  lastSyncError?: string | null;
};

/** Jumlah halaman maksimum untuk sinkronisasi riwayat penuh (30 aktivitas/halaman). */
const MAX_HISTORY_PAGES = 40;

const IS_VERCEL = process.env.VERCEL === "1";

function ensureDir() {
  if (IS_VERCEL) {
    throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Data Strava tidak dapat disimpan karena filesystem read-only.");
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function stravaConfigured(): boolean {
  return Boolean(process.env.STRAVA_CLIENT_ID && process.env.STRAVA_CLIENT_SECRET);
}

export function getStravaClientId(): string {
  return process.env.STRAVA_CLIENT_ID ?? "";
}

export function getStravaClientSecret(): string {
  return process.env.STRAVA_CLIENT_SECRET ?? "";
}

export function getStravaRedirectUri(origin: string): string {
  return process.env.STRAVA_REDIRECT_URI || `${origin.replace(/\/$/, "")}/api/strava/callback`;
}

export function readAuth(): StravaAuth | null {
  // Di mode read-only (filesystem serverless seperti Vercel), kredensial bisa
  // disuplai lewat env STRAVA_AUTH_JSON agar tetap jalan tanpa file auth.json.
  const fromEnv = process.env.STRAVA_AUTH_JSON;
  if (fromEnv) {
    try {
      return JSON.parse(fromEnv) as StravaAuth;
    } catch {
      /* jatuh ke file */
    }
  }
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    return JSON.parse(fs.readFileSync(AUTH_FILE, "utf8")) as StravaAuth;
  } catch {
    return null;
  }
}

function writeJsonAtomic(file: string, data: unknown) {
  ensureDir();
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, file);
}

export function writeAuth(auth: StravaAuth) {
  writeJsonAtomic(AUTH_FILE, auth);
}

export function clearAuth() {
  try {
    if (fs.existsSync(AUTH_FILE)) fs.unlinkSync(AUTH_FILE);
  } catch {
    /* ignore */
  }
}

export function readActivities(): ActivitiesFile {
  try {
    if (!fs.existsSync(ACTIVITIES_FILE)) return { activities: [] };
    const parsed = JSON.parse(fs.readFileSync(ACTIVITIES_FILE, "utf8")) as ActivitiesFile;
    return {
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      syncedAt: parsed.syncedAt,
      athlete: parsed.athlete,
      lastSyncError: parsed.lastSyncError ?? null,
    };
  } catch {
    return { activities: [] };
  }
}

export function writeActivities(file: ActivitiesFile) {
  writeJsonAtomic(ACTIVITIES_FILE, file);
}

/** State OAuth sederhana yang ditandatangani dengan hash secret agar tidak bisa dipalsukan. */
export function signOAuthState(): string {
  const nonce = crypto.randomBytes(12).toString("hex");
  const sig = crypto
    .createHmac("sha256", getStravaClientSecret() || "strava")
    .update(nonce)
    .digest("hex")
    .slice(0, 16);
  return `${nonce}.${sig}`;
}

export function verifyOAuthState(state: string): boolean {
  const [nonce, sig] = (state ?? "").split(".");
  if (!nonce || !sig) return false;
  const expected = crypto
    .createHmac("sha256", getStravaClientSecret() || "strava")
    .update(nonce)
    .digest("hex")
    .slice(0, 16);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Refresh access token bila sudah kedaluwarsa. */
export async function getValidAccessToken(): Promise<string | null> {
  const auth = readAuth();
  if (!auth) return null;
  if (auth.expires_at && auth.expires_at * 1000 > Date.now() + 60_000) {
    return auth.access_token;
  }
  const res = await fetch(STRAVA_OAUTH_TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: getStravaClientId(),
      client_secret: getStravaClientSecret(),
      grant_type: "refresh_token",
      refresh_token: auth.refresh_token,
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as Partial<StravaAuth>;
  if (!data.access_token) return null;
  const next: StravaAuth = {
    ...auth,
    access_token: data.access_token,
    refresh_token: data.refresh_token ?? auth.refresh_token,
    expires_at: data.expires_at ?? auth.expires_at,
  };
  writeAuth(next);
  return next.access_token;
}

type StravaActivityRaw = {
  id: number;
  name?: string;
  /** "Run", "TrailRun", "VirtualRun", ... (sport_type lebih spesifik dari type) */
  type?: string;
  sport_type?: string;
  start_date_local?: string;
  start_date?: string;
  distance?: number;
  moving_time?: number;
  elapsed_time?: number;
  total_elevation_gain?: number;
  average_speed?: number;
  max_speed?: number;
  average_heartrate?: number;
  max_heartrate?: number;
  kilojoules?: number;
  average_cadence?: number;
  suffer_score?: number;
  map?: { summary_polyline?: string; polyline?: string };
  photos?: { primary?: { urls?: Record<string, string> } | null; count?: number };
};

function isRun(a: StravaActivityRaw): boolean {
  const t = (a.sport_type ?? a.type ?? "").toLowerCase();
  return t === "run" || t === "trailrun" || t === "virtualrun";
}

function toRunRecord(a: StravaActivityRaw, existingCaption?: { caption?: string; captionUpdatedAt?: string }): RunRecord {
  const startLocal = a.start_date_local ?? a.start_date ?? "";
  // start_date_local dari Strava tidak membawa offset, jadi tanggal lokal aktivitas = 10 karakter pertama.
  const date = startLocal ? startLocal.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const photoUrl = a.photos?.primary?.urls?.["600"] ?? a.photos?.primary?.urls?.["100"] ?? undefined;
  return {
    id: String(a.id),
    name: a.name ?? "Lari",
    date,
    startDate: a.start_date ?? startLocal,
    distanceMeters: a.distance ?? 0,
    movingTimeSec: a.moving_time ?? 0,
    elapsedTimeSec: a.elapsed_time ?? 0,
    elevationMeters: a.total_elevation_gain ?? 0,
    averageSpeedMs: a.average_speed ?? 0,
    maxSpeedMs: a.max_speed ?? 0,
    averageHeartrate: a.average_heartrate,
    maxHeartrate: a.max_heartrate,
    calories: a.kilojoules ? Math.round(a.kilojoules) : undefined,
    averageCadence: a.average_cadence,
    sufferScore: a.suffer_score,
    mapPolyline: a.map?.summary_polyline ?? undefined,
    photos: photoUrl ? [{ url: photoUrl }] : undefined,
    caption: existingCaption?.caption,
    captionUpdatedAt: existingCaption?.captionUpdatedAt,
  };
}

export type SyncResult = { ok: boolean; count: number; total: number; pages: number; error?: string };

let syncInFlight: Promise<SyncResult> | null = null;

/**
 * Ambil aktivitas lari dari riwayat Strava lalu gabungkan dengan caption yang sudah tersimpan.
 * @param pages jumlah halaman (30 aktivitas/halaman) yang diambil.
 *              Gunakan 0 (default) untuk mengambil SELURUH riwayat aktivitas.
 *              Batas aman MAX_HISTORY_PAGES halaman.
 */
export function syncStravaRuns(pages = 0): Promise<SyncResult> {
  // Hindari sinkronisasi ganda bersamaan (mis. polling publik + tombol admin).
  if (syncInFlight) return syncInFlight;
  syncInFlight = runSync(pages)
    .catch((e: unknown) => ({
      ok: false,
      count: 0,
      total: 0,
      pages: 0,
      error: e instanceof Error ? e.message : "Sinkronisasi gagal.",
    }))
    .finally(() => {
      syncInFlight = null;
    });
  return syncInFlight;
}

async function runSync(pages: number): Promise<SyncResult> {
  const token = await getValidAccessToken();
  if (!token) return { ok: false, count: 0, total: 0, pages: 0, error: "Belum terhubung ke Strava." };

  const auth = readAuth();
  const existing = readActivities();
  const captionById = new Map<string, { caption?: string; captionUpdatedAt?: string }>();
  for (const a of existing.activities) {
    if (a.caption || a.captionUpdatedAt) captionById.set(a.id, { caption: a.caption, captionUpdatedAt: a.captionUpdatedAt });
  }

  const wantAll = !pages || pages <= 0;
  const maxPages = wantAll ? MAX_HISTORY_PAGES : Math.min(MAX_HISTORY_PAGES, Math.floor(pages));
  const fetched: StravaActivityRaw[] = [];
  let pagesDone = 0;
  let error: string | undefined;

  for (let p = 1; p <= maxPages; p++) {
    const res = await fetch(`${STRAVA_API}/athlete/activities?per_page=30&page=${p}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      error = `Strava API error ${res.status}${body ? `: ${body.slice(0, 120)}` : ""}`;
      break;
    }
    const batch = (await res.json()) as StravaActivityRaw[];
    if (!Array.isArray(batch) || batch.length === 0) break;
    fetched.push(...batch);
    pagesDone = p;
    if (batch.length < 30) break;
  }

  // Bila halaman pertama gagal (token/rate limit), jangan timpa cache lama dengan data kosong.
  if (error && pagesDone === 0) {
    writeActivities({
      activities: existing.activities,
      syncedAt: existing.syncedAt,
      athlete: auth?.athlete ?? existing.athlete,
      lastSyncError: error,
    });
    return { ok: false, count: 0, total: existing.activities.length, pages: 0, error };
  }

  // Bila halaman berikutnya gagal di tengah jalan, gabungkan halaman yang sudah didapat
  // namun tetap tandai lastSyncError agar UI memberi tahu sinkron tidak lengkap.
  const runs = fetched.filter(isRun).map((a) => toRunRecord(a, captionById.get(String(a.id))));
  // Gabungkan dengan yang lama; data baru menang, caption lama tetap.
  const merged = new Map<string, RunRecord>();
  for (const old of existing.activities) merged.set(old.id, old);
  for (const r of runs) {
    const old = merged.get(r.id);
    merged.set(r.id, {
      ...r,
      caption: old?.caption ?? r.caption,
      captionUpdatedAt: old?.captionUpdatedAt ?? r.captionUpdatedAt,
    });
  }

  const activities = [...merged.values()].sort((a, b) => b.startDate.localeCompare(a.startDate));
  writeActivities({
    activities,
    syncedAt: new Date().toISOString(),
    athlete: auth?.athlete ?? existing.athlete,
    lastSyncError: error ?? null,
  });
  return { ok: !error, count: runs.length, total: activities.length, pages: pagesDone, error };
}

export type RunDay = {
  /** YYYY-MM-DD */
  date: string;
  runs: RunRecord[];
  runCount: number;
  distanceMeters: number;
  movingTimeSec: number;
  elevationMeters: number;
  /** Pace rata-rata harian (detik per km) berdasarkan total jarak & waktu. */
  averagePaceSecPerKm: number | null;
};

/** Kelompokkan aktivitas lari menjadi record harian, terbaru lebih dulu. */
export function groupRunsByDay(activities: RunRecord[]): RunDay[] {
  const byDate = new Map<string, RunRecord[]>();
  for (const a of activities) {
    const list = byDate.get(a.date) ?? [];
    list.push(a);
    byDate.set(a.date, list);
  }
  return [...byDate.entries()]
    .map(([date, runs]) => {
      const sorted = [...runs].sort((x, y) => y.startDate.localeCompare(x.startDate));
      const distanceMeters = sorted.reduce((s, r) => s + r.distanceMeters, 0);
      const movingTimeSec = sorted.reduce((s, r) => s + r.movingTimeSec, 0);
      const elevationMeters = sorted.reduce((s, r) => s + r.elevationMeters, 0);
      return {
        date,
        runs: sorted,
        runCount: sorted.length,
        distanceMeters,
        movingTimeSec,
        elevationMeters,
        averagePaceSecPerKm: distanceMeters > 0 && movingTimeSec > 0 ? movingTimeSec / (distanceMeters / 1000) : null,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Perbarui caption untuk satu aktivitas. Mengembalikan false bila id tidak ditemukan. */
export function setRunCaption(id: string, caption: string): boolean {
  const file = readActivities();
  const idx = file.activities.findIndex((a) => a.id === String(id));
  if (idx === -1) return false;
  file.activities[idx] = {
    ...file.activities[idx],
    caption: caption.trim() || undefined,
    captionUpdatedAt: new Date().toISOString(),
  };
  writeActivities(file);
  return true;
}

export type RunSummary = {
  totalRuns: number;
  totalDistanceMeters: number;
  totalMovingSec: number;
  totalElevationMeters: number;
  longestRunMeters: number;
  fastestPaceSecPerKm: number | null;
  months: { month: string; runs: number; distanceMeters: number }[];
};

export function summarizeRuns(activities: RunRecord[]): RunSummary {
  let totalDistanceMeters = 0;
  let totalMovingSec = 0;
  let totalElevationMeters = 0;
  let longestRunMeters = 0;
  let fastestPaceSecPerKm: number | null = null;
  const byMonth = new Map<string, { runs: number; distanceMeters: number }>();

  for (const a of activities) {
    totalDistanceMeters += a.distanceMeters;
    totalMovingSec += a.movingTimeSec;
    totalElevationMeters += a.elevationMeters;
    if (a.distanceMeters > longestRunMeters) longestRunMeters = a.distanceMeters;
    if (a.distanceMeters > 0 && a.movingTimeSec > 0) {
      const pace = a.movingTimeSec / (a.distanceMeters / 1000);
      if (fastestPaceSecPerKm === null || pace < fastestPaceSecPerKm) fastestPaceSecPerKm = pace;
    }
    const m = a.date.slice(0, 7);
    const cur = byMonth.get(m) ?? { runs: 0, distanceMeters: 0 };
    cur.runs += 1;
    cur.distanceMeters += a.distanceMeters;
    byMonth.set(m, cur);
  }

  const months = [...byMonth.entries()]
    .map(([month, v]) => ({ month, ...v }))
    .sort((a, b) => a.month.localeCompare(b.month));

  return {
    totalRuns: activities.length,
    totalDistanceMeters,
    totalMovingSec,
    totalElevationMeters,
    longestRunMeters,
    fastestPaceSecPerKm,
    months,
  };
}

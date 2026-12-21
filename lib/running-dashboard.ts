import type { CorosFitness } from "@/lib/coros";
import type { RunRecord } from "@/lib/strava";

/**
 * RunningJourney Dashboard — kalkulasi seluruh metric dashboard (Running Fitness,
 * Weekly Activity, Training Summary) dari daftar aktivitas lari.
 * Dipakai server (payload awal) dan klien (tidak ada dependensi DOM).
 */

export type WeeklyDay = {
  /** YYYY-MM-DD */
  date: string;
  /** 0 = Senin ... 6 = Minggu */
  weekday: number;
  short: string;
  runs: number;
  distanceMeters: number;
  movingTimeSec: number;
  paceSecPerKm: number | null;
  avgHr: number | null;
  avgCadence: number | null;
  trainingLoad: number;
};

export type WeeklySummary = {
  /** Senin (YYYY-MM-DD) */
  startDate: string;
  /** Minggu (YYYY-MM-DD) */
  endDate: string;
  /** Label "14 - 20 Des 2026" */
  label: string;
  totalDistanceMeters: number;
  totalMovingSec: number;
  averagePaceSecPerKm: number | null;
  totalLoad: number;
  times: number;
  averageHr: number | null;
  averageCadence: number | null;
};

export type RunningDashboardData = {
  fitness: CorosFitness | null;
  weekly: { days: WeeklyDay[]; summary: WeeklySummary };
  /** ringkasan 7 hari terakhir (untaian minggu terakhir) */
  last7Days: { distanceMeters: number; movingSec: number; runs: number; load: number };
};

const WEEKDAY_SHORT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toYmd(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function parseYmd(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Tanggal (YYYY-MM-DD) dari field `date` aktivitas — sudah waktu lokal aktivitas. */
export function formatWeekLabel(startYmd: string, endYmd: string): string {
  const s = parseYmd(startYmd);
  const e = parseYmd(endYmd);
  const sLabel = `${s.getDate()} ${MONTH_SHORT[s.getMonth()]}`;
  const eLabel = `${e.getDate()} ${MONTH_SHORT[e.getMonth()]} ${e.getFullYear()}`;
  if (s.getFullYear() !== e.getFullYear()) {
    return `${s.getDate()} ${MONTH_SHORT[s.getMonth()]} ${s.getFullYear()} – ${eLabel}`;
  }
  if (s.getMonth() === e.getMonth()) {
    return `${s.getDate()} – ${e.getDate()} ${MONTH_SHORT[e.getMonth()]} ${e.getFullYear()}`;
  }
  return `${sLabel} – ${eLabel}`;
}

/** Senin = 0 ... Minggu = 6 */
function mondayIndex(d: Date): number {
  return (d.getDay() + 6) % 7;
}

/** Hitung ringkasan + 7 hari (Senin-Minggu) untuk minggu yang memuat `anchorYmd`. */
export function buildWeekly(activities: RunRecord[], anchorYmd: string): { days: WeeklyDay[]; summary: WeeklySummary } {
  const anchor = parseYmd(anchorYmd);
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() - mondayIndex(anchor));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const startYmd = toYmd(monday);
  const endYmd = toYmd(sunday);

  const byDate = new Map<string, RunRecord[]>();
  for (const a of activities) {
    if (a.date < startYmd || a.date > endYmd) continue;
    const list = byDate.get(a.date) ?? [];
    list.push(a);
    byDate.set(a.date, list);
  }

  let totalDistanceMeters = 0;
  let totalMovingSec = 0;
  let totalLoad = 0;
  let times = 0;
  let hrSum = 0;
  let hrCount = 0;
  let cadSum = 0;
  let cadCount = 0;

  const days: WeeklyDay[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const date = toYmd(d);
    const runs = byDate.get(date) ?? [];
    const distanceMeters = runs.reduce((s, r) => s + (r.distanceMeters || 0), 0);
    const movingTimeSec = runs.reduce((s, r) => s + (r.movingTimeSec || 0), 0);
    const load = runs.reduce((s, r) => s + (r.trainingLoad ?? r.sufferScore ?? 0), 0);
    const hrRuns = runs.filter((r) => (r.averageHeartrate ?? 0) > 0);
    const hrAvg = hrRuns.length > 0 ? hrRuns.reduce((s, r) => s + (r.averageHeartrate ?? 0), 0) / hrRuns.length : null;
    const cadRuns = runs.filter((r) => (r.averageCadence ?? 0) > 0);
    const cadAvg = cadRuns.length > 0 ? cadRuns.reduce((s, r) => s + (r.averageCadence ?? 0), 0) / cadRuns.length : null;

    totalDistanceMeters += distanceMeters;
    totalMovingSec += movingTimeSec;
    totalLoad += load;
    times += runs.length;
    if (hrAvg !== null) {
      hrSum += hrAvg;
      hrCount += 1;
    }
    if (cadAvg !== null) {
      cadSum += cadAvg;
      cadCount += 1;
    }

    days.push({
      date,
      weekday: i,
      short: WEEKDAY_SHORT[i],
      runs: runs.length,
      distanceMeters,
      movingTimeSec,
      paceSecPerKm: distanceMeters > 0 && movingTimeSec > 0 ? movingTimeSec / (distanceMeters / 1000) : null,
      avgHr: hrAvg,
      avgCadence: cadAvg,
      trainingLoad: load,
    });
  }

  const summary: WeeklySummary = {
    startDate: startYmd,
    endDate: endYmd,
    label: formatWeekLabel(startYmd, endYmd),
    totalDistanceMeters,
    totalMovingSec,
    averagePaceSecPerKm:
      totalDistanceMeters > 0 && totalMovingSec > 0 ? totalMovingSec / (totalDistanceMeters / 1000) : null,
    totalLoad,
    times,
    averageHr: hrCount > 0 ? hrSum / hrCount : null,
    averageCadence: cadCount > 0 ? cadSum / cadCount : null,
  };
  return { days, summary };
}

/** Tanggal acuan dashboard: aktivitas terbaru (atau hari ini bila kosong). */
export function dashboardAnchorDate(activities: RunRecord[]): string {
  let latest = "";
  for (const a of activities) if (a.date > latest) latest = a.date;
  const today = toYmd(new Date());
  return latest && latest <= today ? latest : today;
}

/** 7 hari terakhir berakhir di anchor (bisa lintas minggu), dipakai untuk "weekly activity" minggu berjalan. */
export function buildLast7Days(activities: RunRecord[], anchorYmd: string): { days: WeeklyDay[]; summary: WeeklySummary } {
  const anchor = parseYmd(anchorYmd);
  const start = new Date(anchor);
  start.setDate(anchor.getDate() - 6);
  const startYmd = toYmd(start);
  const endYmd = toYmd(anchor);

  const inRange = activities.filter((a) => a.date >= startYmd && a.date <= endYmd);
  const base = buildWeekly(inRange, toYmd(anchor));
  // Susun 7 hari berurutan (hari ke-0 = startYmd), pakai label hari dalam minggu yang benar.
  const byDate = new Map(base.days.map((d) => [d.date, d]));
  const days: WeeklyDay[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const date = toYmd(d);
    const wd = mondayIndex(d);
    const found = byDate.get(date);
    days.push(
      found
        ? { ...found, date, weekday: wd, short: WEEKDAY_SHORT[wd] }
        : {
            date,
            weekday: wd,
            short: WEEKDAY_SHORT[wd],
            runs: 0,
            distanceMeters: 0,
            movingTimeSec: 0,
            paceSecPerKm: null,
            avgHr: null,
            avgCadence: null,
            trainingLoad: 0,
          }
    );
  }

  let totalDistanceMeters = 0;
  let totalMovingSec = 0;
  let totalLoad = 0;
  let times = 0;
  let hrSum = 0;
  let hrCount = 0;
  let cadSum = 0;
  let cadCount = 0;
  for (const r of inRange) {
    totalDistanceMeters += r.distanceMeters || 0;
    totalMovingSec += r.movingTimeSec || 0;
    totalLoad += r.trainingLoad ?? r.sufferScore ?? 0;
    times += 1;
    if ((r.averageHeartrate ?? 0) > 0) {
      hrSum += r.averageHeartrate as number;
      hrCount += 1;
    }
    if ((r.averageCadence ?? 0) > 0) {
      cadSum += r.averageCadence as number;
      cadCount += 1;
    }
  }
  const summary: WeeklySummary = {
    startDate: startYmd,
    endDate: endYmd,
    label: formatWeekLabel(startYmd, endYmd),
    totalDistanceMeters,
    totalMovingSec,
    averagePaceSecPerKm:
      totalDistanceMeters > 0 && totalMovingSec > 0 ? totalMovingSec / (totalDistanceMeters / 1000) : null,
    totalLoad,
    times,
    averageHr: hrCount > 0 ? hrSum / hrCount : null,
    averageCadence: cadCount > 0 ? cadSum / cadCount : null,
  };
  return { days, summary };
}

/**
 * Buat data dashboard lengkap.
 * @param activities daftar lari (semua sumber)
 * @param fitness data EvoLab / COROS Running Fitness (opsional)
 * @param weekEndYmd tanggal akhir minggu yang ditampilkan (default: anchor / hari ini)
 */
export function buildRunningDashboard(
  activities: RunRecord[],
  fitness: CorosFitness | null,
  weekEndYmd?: string | null
): RunningDashboardData {
  const anchor = weekEndYmd || dashboardAnchorDate(activities);
  const weekly = buildWeekly(activities, anchor);
  const last7 = buildLast7Days(activities, anchor);
  return {
    fitness,
    weekly,
    last7Days: {
      distanceMeters: last7.summary.totalDistanceMeters,
      movingSec: last7.summary.totalMovingSec,
      runs: last7.summary.times,
      load: last7.summary.totalLoad,
    },
  };
}

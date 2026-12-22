"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { RunRecord, RunSummary, StravaAthlete } from "@/lib/strava";
import type { CorosFitness } from "@/lib/coros";
import type { RunningDashboardData } from "@/lib/running-dashboard";
import type { AllTimeRecord } from "@/lib/running-records";
import RunningDashboard from "@/components/RunningDashboard";
import AllTimeRecordsDashboard from "@/components/AllTimeRecordsDashboard";

type SourceInfo = {
  connected: boolean;
  syncedAt: string | null;
  lastSyncError?: string | null;
  count: number;
};

type RunsPayload = {
  connected: boolean;
  athlete: StravaAthlete | null;
  syncedAt: string | null;
  lastSyncError?: string | null;
  activities: RunRecord[];
  summary: RunSummary;
  sources?: { strava: SourceInfo; coros: SourceInfo };
  dashboard?: RunningDashboardData;
  fitness?: CorosFitness | null;
  allTimeRecords?: AllTimeRecord[];
  allTimeRecordsUpdatedAt?: string | null;
};

/** Tambah n hari ke YYYY-MM-DD (aman untuk zona waktu lokal). */
function shiftDay(ymd: string, deltaDays: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function formatDistance(m: number): string {
  return `${(m / 1000).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km`;
}

function formatDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}j ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function formatPace(secPerKm: number | null): string {
  if (!secPerKm || !Number.isFinite(secPerKm)) return "—";
  const m = Math.floor(secPerKm / 60);
  const s = Math.round(secPerKm % 60);
  return `${m}:${String(s).padStart(2, "0")} /km`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function formatDayLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return date;
  return new Date(y, m - 1, d).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** Kelompokkan aktivitas menjadi record harian (tanggal lokal aktivitas), terbaru lebih dulu. */
type DayGroup = {
  date: string;
  runs: RunRecord[];
  runCount: number;
  distanceMeters: number;
  movingTimeSec: number;
  elevationMeters: number;
  averagePaceSecPerKm: number | null;
};

function groupByDay(activities: RunRecord[]): DayGroup[] {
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
        averagePaceSecPerKm:
          distanceMeters > 0 && movingTimeSec > 0 ? movingTimeSec / (distanceMeters / 1000) : null,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export default function RunningJourneySection({
  initial,
  refreshMs = 15_000,
}: {
  initial: RunsPayload;
  refreshMs?: number;
}) {
  const [data, setData] = useState<RunsPayload>(initial);
  /** tanggal acuan minggu yang ditampilkan di dashboard (null = minggu terbaru) */
  const [weekAnchor, setWeekAnchor] = useState<string | null>(null);
  const [weekLoading, setWeekLoading] = useState(false);

  // Polling ringan agar halaman ter-update saat penulis menambah aktivitas baru / caption.
  useEffect(() => {
    let cancelled = false;
    async function tick() {
      try {
        const qs = weekAnchor ? `?week=${encodeURIComponent(weekAnchor)}` : "";
        const res = await fetch(`/api/strava/runs${qs}`, { cache: "no-store" });
        if (res.ok) {
          const next = (await res.json()) as RunsPayload;
          if (!cancelled) setData(next);
        }
      } catch {
        /* abaikan error jaringan sesaat */
      }
    }
    // Segera ambil snapshot terbaru saat halaman dibuka, lalu ulangi berkala.
    void tick();
    const id = setInterval(tick, refreshMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [refreshMs, weekAnchor]);

  const changeWeek = useCallback(async (delta: number) => {
    const current = data.dashboard?.weekly.summary.startDate;
    if (!current) return;
    const next = shiftDay(current, delta * 7);
    setWeekLoading(true);
    try {
      const res = await fetch(`/api/strava/runs?week=${encodeURIComponent(next)}`, { cache: "no-store" });
      if (res.ok) {
        const payload = (await res.json()) as RunsPayload;
        setData((prev) => ({ ...prev, dashboard: payload.dashboard, fitness: payload.fitness ?? prev.fitness }));
        // Simpan Senin minggu yang benar-benar ditampilkan, bukan tanggal acuan request.
        setWeekAnchor(payload.dashboard?.weekly.summary.startDate ?? next);
      }
    } catch {
      /* abaikan */
    } finally {
      setWeekLoading(false);
    }
  }, [data.dashboard?.weekly.summary.startDate]);

  /** Senin dari tanggal YYYY-MM-DD (Senin=0 ... Minggu=6). */
  const mondayOf = (ymd: string): string => {
    const [y, m, d] = ymd.split("-").map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return shiftDay(ymd, -((dt.getDay() + 6) % 7));
  };
  const firstRunMonday = useMemo(() => {
    const dates = data.activities.map((a) => a.date).filter(Boolean).sort();
    return dates[0] ? mondayOf(dates[0]) : null;
  }, [data.activities]);
  const currentMonday = useMemo(() => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    return mondayOf(today);
  }, []);
  const weekStart = data.dashboard?.weekly.summary.startDate ?? "";
  const hasPrev = Boolean(weekStart && firstRunMonday && shiftDay(weekStart, -7) >= firstRunMonday);
  const hasNext = Boolean(weekStart && shiftDay(weekStart, 7) <= currentMonday);

  const activities = data.activities;
  const summary = data.summary ?? initial.summary;
  const days = useMemo(() => groupByDay(activities), [activities]);
  const maxMonth = useMemo(
    () => Math.max(1, ...summary.months.map((m) => m.distanceMeters)),
    [summary.months]
  );

  return (
    <section className="rj" data-testid="running-journey" aria-label="Running Journey">
      <div className="rj-head">
        <div>
          <p className="eyebrow" style={{ color: "#FF7A1A" }}>
            Running Journey
          </p>
          <h1 className="detail-title">Running Journey</h1>
          <p className="muted rj-sub">
            Jejak langkah setiap hari — tersinkron otomatis dari Strava &amp; COROS.
            {data.athlete ? (
              <>
                {" "}
                <span className="rj-athlete">
                  {[data.athlete.firstname, data.athlete.lastname].filter(Boolean).join(" ") || data.athlete.username}
                </span>
              </>
            ) : null}
          </p>
        </div>
        <div className="rj-status">
          <span className={`rj-dot ${data.connected ? "on" : ""}`} aria-hidden="true" />
          <span>
            {data.connected ? "Terhubung ke " : "Belum terhubung ke "}
            {data.connected
              ? [
                  data.sources?.strava?.connected ? "Strava" : null,
                  data.sources?.coros?.connected ? "COROS" : null,
                ]
                  .filter(Boolean)
                  .join(" & ") || "Strava"
              : "Strava / COROS"}
            {data.syncedAt ? ` · sinkron ${formatDate(data.syncedAt)}` : ""}
          </span>
        </div>
      </div>

      {data.lastSyncError ? (
        <div className="rj-error" role="status">
          Sinkronisasi terakhir gagal ({data.lastSyncError}). Data yang tersimpan tetap ditampilkan dan
          sinkronisasi akan dicoba ulang otomatis.
        </div>
      ) : null}

      <AllTimeRecordsDashboard
        records={data.allTimeRecords ?? []}
        updatedAt={data.allTimeRecordsUpdatedAt ?? null}
        syncedAt={data.syncedAt}
      />

      {!data.connected && activities.length === 0 && (data.allTimeRecords ?? []).length === 0 ? (
        <div className="rj-empty">
          <p>
            RunningJourney belum terhubung ke akun Strava maupun COROS. Buka{" "}
            <a href="/admin" className="rj-link">
              Panel Admin
            </a>{" "}
            lalu klik <strong>Hubungkan akun Strava</strong> atau <strong>Hubungkan akun COROS</strong> untuk
            mulai menampilkan aktivitas lari harian.
          </p>
        </div>
      ) : (
        <>
          {data.dashboard ? (
            <RunningDashboard
              fitness={data.fitness ?? data.dashboard.fitness ?? null}
              days={data.dashboard.weekly.days}
              summary={data.dashboard.weekly.summary}
              weekLabel={data.dashboard.weekly.summary.label}
              hasPrev={hasPrev}
              hasNext={hasNext}
              onPrev={() => void changeWeek(-1)}
              onNext={() => void changeWeek(1)}
              loading={weekLoading}
            />
          ) : null}

          <h2 className="rj-days-title">Semua riwayat lari</h2>
          <div className="rj-stats">
            <Stat label="Total lari" value={String(summary.totalRuns)} unit="aktivitas" />
            <Stat label="Total jarak" value={formatDistance(summary.totalDistanceMeters)} unit="" />
            <Stat label="Total waktu" value={formatDuration(summary.totalMovingSec)} unit="" />
            <Stat label="Lari terjauh" value={formatDistance(summary.longestRunMeters)} unit="" />
            <Stat label="Pace tercepat" value={formatPace(summary.fastestPaceSecPerKm)} unit="" />
            <Stat label="Total elevasi" value={`${Math.round(summary.totalElevationMeters)} m`} unit="" />
          </div>

          {summary.months.length > 0 && (
            <div className="rj-chart" aria-label="Jarak lari per bulan">
              {summary.months.map((m) => {
                const [, mm] = m.month.split("-");
                const label = MONTH_LABELS[Number(mm) - 1] ?? mm;
                const pct = Math.max(4, Math.round((m.distanceMeters / maxMonth) * 100));
                return (
                  <div
                    className="rj-bar-col"
                    key={m.month}
                    title={`${label} ${m.month.slice(0, 4)}: ${formatDistance(m.distanceMeters)} (${m.runs}x)`}
                  >
                    <span className="rj-bar-val">{(m.distanceMeters / 1000).toFixed(0)}</span>
                    <div className="rj-bar" style={{ height: `${pct}%` }} />
                    <span className="rj-bar-label">
                      {label}
                      <small>{m.month.slice(2, 4)}</small>
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <h2 className="rj-days-title">Record lari harian Penulis</h2>
          <ul className="rj-days" data-testid="running-daily-list">
            {days.map((day) => (
              <li key={day.date} className="rj-day" data-testid="running-day">
                <div className="rj-day-head">
                  <div>
                    <span className="rj-date">{formatDayLabel(day.date)}</span>
                    <span className="rj-day-count">
                      {day.runCount} sesi lari
                    </span>
                  </div>
                  <div className="rj-day-totals">
                    <span>
                      <b>{formatDistance(day.distanceMeters)}</b> total jarak
                    </span>
                    <span>
                      <b>{formatDuration(day.movingTimeSec)}</b> total waktu
                    </span>
                    <span>
                      <b>{formatPace(day.averagePaceSecPerKm)}</b> pace rata-rata
                    </span>
                    <span>
                      <b>{Math.round(day.elevationMeters)} m</b> elevasi
                    </span>
                  </div>
                </div>

                <ul className="rj-list">
                  {day.runs.map((a) => (
                    <li key={a.id} className="rj-card" data-testid="running-record">
                      <div className="rj-card-main">
                        <div className="rj-card-top">
                          <span className="rj-time">{formatTime(a.startDate)}</span>
                          {a.id.startsWith("coros-") ? (
                            <span className="rj-source" title="Sumber: COROS">
                              COROS
                            </span>
                          ) : null}
                          {a.runKind ? (
                            <span className={`rj-kind rj-kind-${a.runKind}`} title={`Jenis: ${a.runKind}`}>
                              {a.runKind === "indoor" ? "Indoor" : a.runKind === "trail" ? "Trail" : "Outdoor"}
                            </span>
                          ) : null}
                          <h3 className="rj-title">{a.sportName ?? a.name}</h3>
                        </div>
                        <div className="rj-metrics">
                          <span>
                            <b>{formatDistance(a.distanceMeters)}</b> jarak
                          </span>
                          <span>
                            <b>{formatDuration(a.movingTimeSec)}</b> waktu
                          </span>
                          <span>
                            <b>
                              {formatPace(
                                a.distanceMeters > 0 ? a.movingTimeSec / (a.distanceMeters / 1000) : null
                              )}
                            </b>{" "}
                            pace
                          </span>
                          <span>
                            <b>{Math.round(a.elevationMeters)} m</b> elevasi
                          </span>
                          {a.averageCadence ? (
                            <span>
                              <b>{Math.round(a.averageCadence)} spm</b> cadence
                            </span>
                          ) : null}
                          {a.trainingLoad ? (
                            <span>
                              <b>{Math.round(a.trainingLoad)}</b> load
                            </span>
                          ) : null}
                          {a.averageHeartrate ? (
                            <span>
                              <b>{Math.round(a.averageHeartrate)} bpm</b> rata-rata
                            </span>
                          ) : null}
                          {a.calories ? (
                            <span>
                              <b>{Math.round(a.calories)} kkal</b>
                            </span>
                          ) : null}
                        </div>
                        {a.caption ? <p className="rj-caption">{a.caption}</p> : null}
                      </div>
                      {a.photos?.[0]?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          className="rj-photo"
                          src={a.photos[0].url}
                          alt={`Foto ${a.name}`}
                          loading="lazy"
                        />
                      ) : null}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          {activities.length === 0 && (
            <div className="rj-empty">
              <p>Belum ada aktivitas lari yang tersinkron. Lakukan sinkronisasi dari Panel Admin.</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="rj-stat">
      <span className="rj-stat-label">{label}</span>
      <span className="rj-stat-value">{value}</span>
      {unit ? <span className="rj-stat-unit">{unit}</span> : null}
    </div>
  );
}

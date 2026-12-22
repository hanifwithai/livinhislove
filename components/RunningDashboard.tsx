"use client";

import { useMemo } from "react";
import type { CorosFitness } from "@/lib/coros";
import type { WeeklyDay, WeeklySummary } from "@/lib/running-dashboard";

/**
 * Dashboard RunningJourney — meniru halaman COROS Training Hub:
 *  - Running Fitness (EvoLab): VO2max, Running Level, Threshold Pace, Recovery, dll
 *  - Weekly Activity: grafik harian jarak + catatan waktu, pace, HR avg, cadence
 *  - Training Summary (hanya weekly, Senin–Minggu): Total Distance, Total Time,
 *    Avg. Pace, Total Load, Times, Avg HR
 */

export type DashboardProps = {
  fitness: CorosFitness | null;
  days: WeeklyDay[];
  summary: WeeklySummary;
  /** rentang jam yang bisa dipilih (minggu berjalan) */
  weekLabel: string;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  loading?: boolean;
};

function fmtDist(m: number): string {
  if (!m) return "0 km";
  return `${(m / 1000).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km`;
}
function fmtKmShort(m: number): string {
  const km = m / 1000;
  return km >= 10 ? km.toFixed(0) : km.toFixed(1);
}
function fmtDur(sec: number): string {
  if (!sec) return "0m";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}j ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}
function fmtDurClock(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}
function fmtPace(secPerKm: number | null | undefined): string {
  if (!secPerKm || !Number.isFinite(secPerKm)) return "—";
  const m = Math.floor(secPerKm / 60);
  const s = Math.round(secPerKm % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
function fmtHr(hr: number | null | undefined): string {
  return hr && Number.isFinite(hr) ? `${Math.round(hr)}` : "—";
}
function fmtCad(c: number | null | undefined): string {
  return c && Number.isFinite(c) ? `${Math.round(c)}` : "—";
}
function fmtShortDate(ymd: string): string {
  const [, m, d] = ymd.split("-").map(Number);
  return `${d}/${m}`;
}

const BLUE = "#1f6feb";

type TrainingEvaluation = {
  /** ringkasan singkat hasil latihan minggu ini */
  headline: string;
  /** daftar poin evaluasi */
  points: string[];
};

/**
 * Evaluasi hasil latihan mingguan (berbasis aturan) dari ringkasan minggu terpilih.
 * Fokus pada belum ada baseline antar-minggu, jadi memakai acuan umum latihan lari:
 * konsistensi sesi, beban mingguan, intensitas pace/HR, dan jarak.
 */
function evaluateWeekly(summary: WeeklySummary): TrainingEvaluation {
  const km = summary.totalDistanceMeters / 1000;
  const points: string[] = [];

  // 1. Konsistensi
  if (summary.times >= 4) {
    points.push(`Konsistensi bagus: ${summary.times} sesi lari dalam seminggu — rutinitas terjaga.`);
  } else if (summary.times >= 2) {
    points.push(`Konsistensi cukup: ${summary.times} sesi lari — tambah 1–2 sesi untuk kebiasaan lebih stabil.`);
  } else if (summary.times === 1) {
    points.push("Konsistensi masih rendah: baru 1 sesi lari — coba tambah sesi lanjutan minggu depan.");
  }

  // 2. Jarak mingguan
  if (km >= 40) {
    points.push(`Volume jarak tinggi (${fmtDist(summary.totalDistanceMeters)}). Pastikan tidur dan asupan cukup.`);
  } else if (km >= 20) {
    points.push(`Volume jarak sehat (${fmtDist(summary.totalDistanceMeters)}) untuk latihan rutin.`);
  } else if (km > 0) {
    points.push(`Volume ringan (${fmtDist(summary.totalDistanceMeters)}). Cocok sebagai recovery atau awal program.`);
  }

  // 3. Intensitas pace rata-rata
  const pace = summary.averagePaceSecPerKm;
  if (pace && Number.isFinite(pace)) {
    if (pace <= 330) points.push(`Pace rata-rata cepat (${fmtPace(pace)} /km) — intensitas termasuk tinggi.`);
    else if (pace <= 400) points.push(`Pace rata-rata sedang (${fmtPace(pace)} /km) — kombinasi nyaman dan produktif.`);
    else points.push(`Pace rata-rata santai (${fmtPace(pace)} /km) — bagus untuk membangun base aerobik.`);
  }

  // 4. Beban / training load
  if (summary.totalLoad > 0) {
    if (summary.totalLoad >= 600) points.push(`Total load tinggi (${Math.round(summary.totalLoad)}). Beri porsi istirahat cukup.`);
    else if (summary.totalLoad >= 250) points.push(`Total load moderat (${Math.round(summary.totalLoad)}).`);
    else points.push(`Total load rendah (${Math.round(summary.totalLoad)}).`);
  }

  // 5. HR rata-rata
  if (summary.averageHr && Number.isFinite(summary.averageHr)) {
    if (summary.averageHr >= 158) points.push(`Avg HR tinggi (${fmtHr(summary.averageHr)} bpm) — mayoritas sesi cenderung intensitas berat.`);
    else if (summary.averageHr >= 140) points.push(`Avg HR sedang (${fmtHr(summary.averageHr)} bpm) — beban jantung terkendali.`);
    else points.push(`Avg HR rendah (${fmtHr(summary.averageHr)} bpm) — sesi cenderung ringan.`);
  }

  let headline = "Belum ada aktivitas untuk dievaluasi minggu ini.";
  if (summary.times > 0) {
    if (km >= 20 && summary.times >= 3) headline = "Latihan minggu ini solid — volume dan konsistensi seimbang.";
    else if (summary.times >= 2) headline = "Latihan minggu ini cukup — pertahankan dan tingkatkan bertahap.";
    else if (km >= 20) headline = "Volume jarak berarti dengan sesi terbatas — perhatikan pemulihan.";
    else headline = "Latihan minggu ini ringan — bangun kembali ritme lari rutin.";
  }
  return { headline, points };
}

export default function RunningDashboard({
  fitness,
  days,
  summary,
  weekLabel,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  loading,
}: DashboardProps) {
  const maxDist = Math.max(1, ...days.map((d) => d.distanceMeters));
  const hasData = summary.times > 0;

  // Grafik pace terbalik (lebih cepat = lebih tinggi) untuk skalanya.
  const paces = days.filter((d) => d.paceSecPerKm).map((d) => d.paceSecPerKm as number);
  const minPace = paces.length ? Math.min(...paces) : 0;
  const maxPace = paces.length ? Math.max(...paces) : 0;
  const paceRange = Math.max(10, maxPace - minPace);

  const hrValues = days.filter((d) => d.avgHr).map((d) => d.avgHr as number);
  const cadValues = days.filter((d) => d.avgCadence).map((d) => d.avgCadence as number);
  const hrMin = hrValues.length ? Math.floor(Math.min(...hrValues) - 5) : 120;
  const hrMax = hrValues.length ? Math.ceil(Math.max(...hrValues) + 5) : 180;
  const cadMin = cadValues.length ? Math.floor(Math.min(...cadValues) - 5) : 140;
  const cadMax = cadValues.length ? Math.ceil(Math.max(...cadValues) + 5) : 180;

  const preds = useMemo(() => fitness?.racePredictions ?? [], [fitness]);
  const evaluation = useMemo(() => evaluateWeekly(summary), [summary]);

  return (
    <div className="rjd" data-testid="running-dashboard">
      <section className="rjd-card" aria-label="race-predictor">
        <div className="rjd-card-head">
          <div>
            <p className="rjd-eyebrow" style={{ color: BLUE }}>
              COROS EvoLab
            </p>
            <h2 className="rjd-title">race-predictor</h2>
          </div>
          <span className="rjd-updated">
            {fitness?.updatedAt ? `EvoLab update ${fmtShortDate(fitness.updatedAt)}` : "Race predictions"}
          </span>
        </div>

        {preds.length > 0 ? (
          <div className="rjd-race-table">
            <div className="rjd-race-head">
              <span>Distance</span>
              <span>Record</span>
              <span>Average Pace</span>
            </div>
            {preds.map((p) => (
              <div className="rjd-race-row" key={p.label}>
                <span className="rjd-race-dist">{p.label}</span>
                <span className="rjd-race-time">{fmtDurClock(p.seconds)}</span>
                <span className="rjd-race-pace">{fmtPace(p.seconds / p.distanceKm)} /km</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="rjd-empty">
            Prediksi race belum tersedia. Sinkronkan akun COROS untuk mengambil data EvoLab.
          </p>
        )}
      </section>

      {/* ---------- 1. Running Fitness ---------- */}
      <section className="rjd-card" aria-label="Running Fitness">
        <div className="rjd-card-head">
          <div>
            <p className="rjd-eyebrow" style={{ color: BLUE }}>
              COROS EvoLab
            </p>
            <h2 className="rjd-title">Running Fitness</h2>
          </div>
          {fitness?.updatedAt ? <span className="rjd-updated">update {fmtShortDate(fitness.updatedAt)}</span> : null}
        </div>

        {!fitness ? (
          <p className="rjd-empty">Data Running Fitness (EvoLab) belum tersedia. Lakukan sinkronisasi COROS dari Panel Admin.</p>
        ) : (
          <>
            <div className="rjd-fitness-grid">
              <FitnessStat label="VO2max" value={fitness.vo2max !== undefined ? String(fitness.vo2max) : "—"} unit="ml/kg/min" hint="Kapasitas aerobik maksimal" accent />
              <FitnessStat label="Running Level" value={fitness.runningLevel !== undefined ? String(fitness.runningLevel) : "—"} unit="level" hint="Level performa lari COROS" />
              <FitnessStat label="Threshold Pace" value={fmtPace(fitness.thresholdPaceSecPerKm)} unit="/km" hint="Pace ambang laktat" />
              <FitnessStat
                label="Recovery"
                value={fitness.recoveryPercent !== undefined ? `${fitness.recoveryPercent}%` : "—"}
                unit={fitness.recoveryLevel ?? ""}
                hint={fitness.recoveryHours ? `Sisa ${fitness.recoveryHours} jam` : "Status recovery"}
              />
            </div>

            <div className="rjd-load-strip" aria-label="Training load">
              <LoadChip label="Short-term load (7 hari)" value={fitness.shortTermLoad ?? "—"} />
              <LoadChip label="Long-term load (6 minggu)" value={fitness.longTermLoad ?? "—"} />
              <LoadChip label="Load ratio" value={fitness.loadRatio !== undefined ? fitness.loadRatio.toFixed(2) : "—"} />
            </div>
          </>
        )}
      </section>

      {/* ---------- 2. Weekly Activity ---------- */}
      <section className="rjd-card" aria-label="Weekly Activity">
        <div className="rjd-card-head">
          <div>
            <p className="rjd-eyebrow" style={{ color: "#FC4C02" }}>
              Weekly Activity
            </p>
            <h2 className="rjd-title">Aktivitas Lari Harian</h2>
          </div>
          <div className="rjd-week-nav">
            <button type="button" onClick={onPrev} disabled={!hasPrev || loading} aria-label="Minggu sebelumnya">
              ‹
            </button>
            <span className="rjd-week-label">{weekLabel}</span>
            <button type="button" onClick={onNext} disabled={!hasNext || loading} aria-label="Minggu berikutnya">
              ›
            </button>
          </div>
        </div>

        <div className="rjd-chart-legend">
          <span>
            <i className="dot" style={{ background: BLUE }} /> Jarak (km)
          </span>
          <span>
            <i className="dot" style={{ background: "#FC4C02", borderRadius: 2 }} /> Waktu
          </span>
          <span>
            <i className="line" style={{ background: "#e11d48" }} /> Pace
          </span>
          <span>
            <i className="line" style={{ background: "#059669" }} /> HR avg
          </span>
          <span>
            <i className="line" style={{ background: "#7c3aed" }} /> Cadence
          </span>
        </div>

        <div className="rjd-week" data-testid="weekly-activity">
          {days.map((d, idx) => {
            const hPct = Math.round((d.distanceMeters / maxDist) * 100);
            const pacePct =
              d.paceSecPerKm !== null ? Math.round(((maxPace - (d.paceSecPerKm as number)) / paceRange) * 100) : null;
            const hrPct = d.avgHr ? Math.round(((d.avgHr - hrMin) / Math.max(1, hrMax - hrMin)) * 100) : null;
            const cadPct = d.avgCadence ? Math.round(((d.avgCadence - cadMin) / Math.max(1, cadMax - cadMin)) * 100) : null;
            const empty = d.runs === 0;
            return (
              <div className={`rjd-day-col${empty ? " is-empty" : ""}${idx === days.length - 1 ? " is-last" : ""}`} key={d.date}>
                <div className="rjd-day-chart" title={`${d.short} ${fmtShortDate(d.date)}${empty ? " — tidak lari" : ""}`}>
                  {!empty ? (
                    <div className="rjd-bar" style={{ height: `${Math.max(4, hPct)}%` }} data-testid="weekly-bar" />
                  ) : (
                    <div className="rjd-bar-empty" />
                  )}
                  {pacePct !== null ? (
                    <span className="rjd-pt pace" style={{ bottom: `${Math.min(96, Math.max(4, pacePct))}%` }} title={`Pace ${fmtPace(d.paceSecPerKm)} /km`} />
                  ) : null}
                  {hrPct !== null ? (
                    <span className="rjd-pt hr" style={{ bottom: `${Math.min(96, Math.max(4, hrPct))}%` }} title={`Avg HR ${fmtHr(d.avgHr)} bpm`} />
                  ) : null}
                  {cadPct !== null ? (
                    <span className="rjd-pt cad" style={{ bottom: `${Math.min(96, Math.max(4, cadPct))}%` }} title={`Avg Cadence ${fmtCad(d.avgCadence)} spm`} />
                  ) : null}
                </div>
                <div className="rjd-day-stats">
                  <span className="rjd-day-km">{empty ? "—" : `${fmtKmShort(d.distanceMeters)} km`}</span>
                  <span className="rjd-day-time">{empty ? "" : fmtDur(d.movingTimeSec)}</span>
                  <span className="rjd-day-meta">
                    <em>{d.short}</em> {fmtShortDate(d.date)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rjd-day-table" data-testid="weekly-day-metrics">
          <table>
            <thead>
              <tr>
                <th>Hari</th>
                <th>Jarak</th>
                <th>Waktu</th>
                <th>Pace</th>
                <th>HR avg</th>
                <th>Cadence</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.date} className={d.runs === 0 ? "is-empty" : ""}>
                  <td>
                    <b>{d.short}</b> <span className="muted">{fmtShortDate(d.date)}</span>
                  </td>
                  <td>{d.runs ? fmtDist(d.distanceMeters) : "—"}</td>
                  <td>{d.runs ? fmtDur(d.movingTimeSec) : "—"}</td>
                  <td>{d.runs ? `${fmtPace(d.paceSecPerKm)} /km` : "—"}</td>
                  <td>{d.runs ? `${fmtHr(d.avgHr)} bpm` : "—"}</td>
                  <td>{d.runs ? `${fmtCad(d.avgCadence)} spm` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total jarak mingguan + evaluasi hasil latihan (bagian dari dashboard weekly) */}
        <div className="rjd-weekly-eval" data-testid="weekly-eval">
          <div className="rjd-weekly-eval-head">
            <div>
              <p className="rjd-eyebrow" style={{ color: "#FC4C02" }}>
                Evaluasi Hasil Latihan
              </p>
              <h3 className="rjd-weekly-eval-title">{evaluation.headline}</h3>
            </div>
            <div className="rjd-weekly-total" aria-label="Total jarak mingguan">
              <span className="rjd-weekly-total-label">Total Jarak Mingguan</span>
              <b className="rjd-weekly-total-value">{fmtDist(summary.totalDistanceMeters)}</b>
              <span className="rjd-weekly-total-sub">
                {summary.times} sesi lari · {fmtDur(summary.totalMovingSec)}
              </span>
            </div>
          </div>
          {evaluation.points.length > 0 ? (
            <ul className="rjd-weekly-eval-list">
              {evaluation.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          ) : (
            <p className="rjd-empty">Belum ada aktivitas lari pada minggu ini untuk dievaluasi.</p>
          )}
        </div>
      </section>

      {/* ---------- 3. Training Summary (weekly) ---------- */}
      <section className="rjd-card" aria-label="Training Summary">
        <div className="rjd-card-head">
          <div>
            <p className="rjd-eyebrow" style={{ color: "#FC4C02" }}>
              Training Summary · Weekly
            </p>
            <h2 className="rjd-title">Ringkasan Mingguan</h2>
          </div>
          <div className="rjd-week-nav" data-testid="training-summary-nav">
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev || loading}
              aria-label="Minggu sebelumnya (Training Summary)"
            >
              ‹
            </button>
            <span className="rjd-week-label">{summary.label}</span>
            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext || loading}
              aria-label="Minggu berikutnya (Training Summary)"
            >
              ›
            </button>
          </div>
        </div>

        {!hasData ? (
          <p className="rjd-empty">Belum ada aktivitas lari pada minggu ini.</p>
        ) : (
          <div className="rjd-summary-grid" data-testid="training-summary">
            <SummaryStat label="Total Distance" value={fmtDist(summary.totalDistanceMeters)} />
            <SummaryStat label="Total Time" value={fmtDur(summary.totalMovingSec)} />
            <SummaryStat label="Avg. Pace" value={`${fmtPace(summary.averagePaceSecPerKm)} /km`} />
            <SummaryStat label="Total Load" value={String(Math.round(summary.totalLoad))} />
            <SummaryStat label="Times" value={`${summary.times}x`} sub="sesi lari" />
            <SummaryStat label="Avg HR" value={`${fmtHr(summary.averageHr)} bpm`} />
          </div>
        )}
        {hasData && summary.averageCadence !== null ? (
          <p className="rjd-cadence-note">
            Rata-rata cadence minggu ini: <b>{fmtCad(summary.averageCadence)} spm</b>
          </p>
        ) : null}
      </section>
    </div>
  );
}

function FitnessStat({
  label,
  value,
  unit,
  hint,
  accent,
}: {
  label: string;
  value: string;
  unit: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div className={`rjd-fstat${accent ? " is-accent" : ""}`}>
      <span className="rjd-fstat-label">{label}</span>
      <span className="rjd-fstat-value">
        {value}
        {unit ? <small> {unit}</small> : null}
      </span>
      {hint ? <span className="rjd-fstat-hint">{hint}</span> : null}
    </div>
  );
}

function LoadChip({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rjd-loadchip">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

function SummaryStat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rjd-sumstat">
      <span className="rjd-sumstat-label">{label}</span>
      <span className="rjd-sumstat-value">{value}</span>
      {sub ? <span className="rjd-sumstat-sub">{sub}</span> : null}
    </div>
  );
}

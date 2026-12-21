import type { AllTimeRecord } from "@/lib/running-records";

function fmtDur(sec: number | null): string {
  if (sec == null || !Number.isFinite(sec)) return "—";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.round(sec % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function fmtPace(secPerKm: number | null): string {
  if (secPerKm == null || !Number.isFinite(secPerKm)) return "—";
  const m = Math.floor(secPerKm / 60);
  const s = Math.round(secPerKm % 60);
  return `${m}'${String(s).padStart(2, "0")}"/km`;
}

function fmtDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" });
}

function fmtElev(meters: number | null): string {
  return meters != null && Number.isFinite(meters) ? `${Math.round(meters)} m` : "—";
}

function fmtUpdated(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function AllTimeRecordsDashboard({
  records,
  updatedAt,
  syncedAt,
}: {
  records: AllTimeRecord[];
  updatedAt: string | null;
  syncedAt: string | null;
}) {
  return (
    <section className="rjd-card" aria-label="Personal Running Record" data-testid="all-time-records">
      <div className="rjd-card-head">
        <div>
          <p className="rjd-eyebrow" style={{ color: "#FF7A1A" }}>
            Personal Running Record
          </p>
          <h2 className="rjd-title">Running-Journey</h2>
          <p className="rjd-sub">
            All of Time · data realtime dari akun COROS/Strava, diperbarui otomatis.
          </p>
        </div>
        <div className="rjd-live">
          <span className={`rj-dot ${records.length > 0 ? "on" : ""}`} aria-hidden="true" />
          <span>All of Time</span>
          {updatedAt ? <span>· update {fmtUpdated(updatedAt)}</span> : null}
        </div>
      </div>

      {records.length === 0 ? (
        <p className="rjd-empty">
          Belum ada personal records. Hubungkan dan sinkronkan akun COROS/Strava dari Panel Admin.
        </p>
      ) : (
        <div className="rjd-records" role="table" aria-label="Personal records all time">
          <div className="rjd-records-head" role="row">
            <span>Distance</span>
            <span>Record</span>
            <span>Average Pace</span>
            <span>Date</span>
            <span>Most Elev Gain</span>
          </div>
          {records.map((r) => (
            <div className="rjd-records-row" role="row" key={r.key}>
              <span className="rjd-records-dist">{r.distanceText}</span>
              <span className="rjd-records-record">{fmtDur(r.seconds)}</span>
              <span className="rjd-records-pace">{fmtPace(r.paceSecPerKm)}</span>
              <span className="rjd-records-date">{fmtDate(r.date)}</span>
              <span className="rjd-records-elev">{fmtElev(r.elevationMeters)}</span>
            </div>
          ))}
        </div>
      )}

      <p className="rjd-records-note">
        Auto-refresh otomatis saat ada aktivitas baru
        {syncedAt ? ` · last sync ${fmtUpdated(syncedAt)}` : ""}.
      </p>
    </section>
  );
}
"use client";

import { useCallback, useEffect, useState } from "react";

type Row = {
  id: string;
  name: string;
  date: string;
  distanceMeters: number;
  movingTimeSec: number;
  caption: string;
};

type Status = {
  configured: boolean;
  connected: boolean;
  connectedAt: string | null;
  syncedAt: string | null;
  lastSyncError?: string | null;
  activityCount: number;
};

function fmtDist(m: number) {
  return `${(m / 1000).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km`;
}
function fmtDur(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}j ${m}m` : `${m} menit`;
}
function fmtDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

const COROS_BLUE = "#1f6feb";

/**
 * Panel admin RunningJourney untuk akun COROS.
 * Koneksi memakai OAuth 2.0 + Dynamic Client Registration pada COROS MCP (tanpa Client ID manual).
 * Data aktivitas dari COROS digabung dengan Strava di halaman /running-journey.
 */
export default function CorosAdminPanel({ token }: { token: string }) {
  const [status, setStatus] = useState<Status | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, rRes] = await Promise.all([
        fetch("/api/coros/status", { cache: "no-store" }),
        fetch("/api/strava/captions", { headers: { "x-admin-token": token }, cache: "no-store" }),
      ]);
      const s = (await sRes.json()) as Status;
      setStatus(s);
      if (rRes.ok) {
        const c = (await rRes.json()) as { activities: Row[] };
        const corosRows = (c.activities ?? []).filter((a) => a.id.startsWith("coros-"));
        setRows(corosRows);
        setCaptions(Object.fromEntries(corosRows.map((a) => [a.id, a.caption ?? ""])));
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  // Baca query ?coros=connected|error dari redirect callback.
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const s = sp.get("coros");
    if (!s) return;
    if (s === "connected") {
      const total = sp.get("total");
      setMsg(
        `COROS berhasil terhubung. ${sp.get("synced") ? `${sp.get("synced")} aktivitas lari tersinkron.` : ""}${
          total ? ` Total riwayat tersimpan: ${total}.` : ""
        }${sp.get("reason") ? ` Catatan: ${sp.get("reason")}` : ""}`
      );
    } else if (s === "error") {
      setMsg(`Gagal menghubungkan COROS: ${sp.get("reason") ?? "tidak diketahui"}`);
    }
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  async function sync() {
    setSyncing(true);
    setMsg("");
    try {
      const res = await fetch("/api/coros/sync", { method: "POST", headers: { "x-admin-token": token } });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMsg(`Sinkronisasi COROS gagal: ${data.error ?? res.status}`);
      } else {
        const dasar = `Sinkronisasi COROS selesai: ${data.synced} aktivitas lari terbaca. Total riwayat COROS tersimpan: ${data.activityCount}.`;
        setMsg(
          data.synced === 0
            ? `${dasar} Pastikan ada aktivitas lari di akun COROS dan tool aktivitas tersedia di COROS MCP.`
            : dasar
        );
      }
      await load();
    } finally {
      setSyncing(false);
    }
  }

  async function disconnect() {
    if (!confirm("Putuskan koneksi COROS? Data aktivitas yang sudah tersimpan tetap ada.")) return;
    await fetch("/api/coros/disconnect", { method: "POST", headers: { "x-admin-token": token } });
    setMsg("Koneksi COROS diputus.");
    await load();
  }

  async function saveCaption(id: string) {
    setSavingId(id);
    setMsg("");
    try {
      const res = await fetch("/api/coros/captions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify({ id, caption: captions[id] ?? "" }),
      });
      const data = await res.json();
      if (!res.ok) setMsg(`Gagal menyimpan caption: ${data.error ?? res.status}`);
      else setMsg("Caption tersimpan dan langsung tampil di Running Journey.");
    } finally {
      setSavingId(null);
    }
  }

  const inputCls =
    "w-full rounded-lg border border-line bg-paper text-ink px-3 py-2 text-sm focus:outline-none focus:ring-1.5 focus:ring-rust";

  return (
    <div className="card mb-6" data-testid="coros-admin-panel">
      <div className="flex items-center justify-between mb-2 gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span
            className="w-7 h-7 rounded-full text-white flex items-center justify-center text-xs font-bold"
            style={{ background: COROS_BLUE }}
          >
            ⌚
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ink">RunningJourney (COROS)</h3>
            <p className="text-[11px] text-muted">
              Hubungkan akun COROS via COROS MCP (OAuth). Aktivitas lari digabung dengan Strava di /running-journey.
            </p>
          </div>
        </div>
        {status && (
          <span
            className={`text-[11px] px-2.5 py-1 rounded-full border ${status.connected ? "border-[#1f6feb]/40 text-[#1f6feb] bg-[#1f6feb]/10" : "border-line text-muted"}`}
          >
            {status.connected ? "● Terhubung" : "○ Belum terhubung"}
          </span>
        )}
      </div>

      {msg && (
        <p className="text-xs text-ink bg-paper-deep border border-line rounded-lg p-2.5 mb-3" role="status">
          {msg}
        </p>
      )}

      {loading && !status ? (
        <p className="text-xs text-muted">Memuat status COROS…</p>
      ) : status ? (
        <>
          {status.connected && status.lastSyncError ? (
            <p className="text-xs rounded-lg border border-[#1f6feb]/40 bg-[#1f6feb]/8 p-2.5 mb-3" role="alert">
              Sinkronisasi terakhir gagal: <code>{status.lastSyncError}</code>
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2 mb-4">
            {status.connected ? (
              <>
                <a
                  href="/api/coros/login"
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-ink text-paper hover:opacity-90"
                >
                  Ganti akun COROS
                </a>
                <button
                  type="button"
                  onClick={sync}
                  disabled={syncing}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-line text-ink hover:bg-line disabled:opacity-60"
                >
                  {syncing ? "Menyinkronkan…" : "↻ Sinkronkan aktivitas COROS"}
                </button>
                <button
                  type="button"
                  onClick={disconnect}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-line text-ink hover:bg-rust/10 hover:text-rust"
                >
                  Putuskan
                </button>
              </>
            ) : (
              <a
                href="/api/coros/login"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90"
                style={{ background: COROS_BLUE }}
                data-testid="coros-connect-button"
              >
                Hubungkan akun COROS →
              </a>
            )}
            {status.connected && (
              <span className="text-[11px] text-muted">
                {status.activityCount} aktivitas · {status.syncedAt ? `sinkron ${fmtDate(status.syncedAt)}` : "belum sinkron"}
              </span>
            )}
          </div>

          {!status.connected && (
            <p className="text-[11px] text-muted">
              Tidak perlu mengisi Client ID/Secret: aplikasi mendaftar otomatis ke COROS MCP (Dynamic Client Registration).
              Untuk produksi, atur <code>COROS_REDIRECT_URI</code> ke domain asli (mis.{" "}
              <code>https://aksarakasih.com/api/coros/callback</code>) sebelum menghubungkan ulang.
            </p>
          )}

          {status.connected && (
            <>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Caption per record COROS</h4>
              {rows.length === 0 ? (
                <p className="text-xs text-muted">Belum ada aktivitas lari dari COROS. Klik “Sinkronkan aktivitas COROS”.</p>
              ) : (
                <ul className="space-y-3">
                  {rows.map((r) => (
                    <li key={r.id} className="rounded-xl border border-line p-3" data-testid="coros-caption-row">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mb-2">
                        <span className="text-xs font-semibold" style={{ color: COROS_BLUE }}>
                          {fmtDate(r.date)}
                        </span>
                        <span className="text-sm font-medium text-ink">{r.name}</span>
                        <span className="text-[11px] text-muted">
                          {fmtDist(r.distanceMeters)} · {fmtDur(r.movingTimeSec)}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <textarea
                          rows={2}
                          value={captions[r.id] ?? ""}
                          onChange={(e) => setCaptions((prev) => ({ ...prev, [r.id]: e.target.value }))}
                          placeholder="Tulis caption singkat untuk aktivitas ini…"
                          className={`${inputCls} resize-none`}
                          maxLength={500}
                        />
                        <button
                          type="button"
                          onClick={() => saveCaption(r.id)}
                          disabled={savingId === r.id}
                          className="shrink-0 self-end px-3 py-2 rounded-lg text-xs font-medium bg-ink text-paper hover:opacity-90 disabled:opacity-60"
                        >
                          {savingId === r.id ? "Menyimpan…" : "Simpan"}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </>
      ) : null}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";

type RunRow = {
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
  athlete?: { firstname?: string; lastname?: string; username?: string } | null;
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

export default function StravaAdminPanel({ token }: { token: string }) {
  const [status, setStatus] = useState<Status | null>(null);
  const [runs, setRuns] = useState<RunRow[]>([]);
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, cRes] = await Promise.all([
        fetch("/api/strava/status", { cache: "no-store" }),
        fetch("/api/strava/captions", { headers: { "x-admin-token": token }, cache: "no-store" }),
      ]);
      const s = (await sRes.json()) as Status;
      setStatus(s);
      if (cRes.ok) {
        const c = (await cRes.json()) as { activities: RunRow[] };
        setRuns(c.activities ?? []);
        setCaptions(Object.fromEntries((c.activities ?? []).map((a) => [a.id, a.caption ?? ""])));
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

  // Baca query ?strava=connected|error dari redirect callback.
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const s = sp.get("strava");
    if (!s) return;
    if (s === "connected") {
      const total = sp.get("total");
      setMsg(
        `Strava berhasil terhubung. ${sp.get("synced") ? `${sp.get("synced")} aktivitas lari tersinkron.` : ""}${
          total ? ` Total riwayat tersimpan: ${total}.` : ""
        }`
      );
    } else if (s === "error") {
      setMsg(`Gagal menghubungkan Strava: ${sp.get("reason") ?? "tidak diketahui"}`);
    }
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  async function sync() {
    setSyncing(true);
    setMsg("");
    try {
      const res = await fetch("/api/strava/sync?pages=0", {
        method: "POST",
        headers: { "x-admin-token": token },
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMsg(`Sinkronisasi gagal: ${data.error ?? res.status}`);
      } else {
        const halaman = data.pages ? ` (${data.pages} halaman)` : "";
        const dasar = `Sinkronisasi penuh selesai${halaman}: ${data.synced} aktivitas lari terbaca. Total riwayat tersimpan: ${data.activityCount}.`;
        setMsg(
          data.synced === 0
            ? `${dasar} Pastikan ada aktivitas bertipe Run / Trail Run / Virtual Run di akun Strava.`
            : dasar
        );
      }
      await load();
    } finally {
      setSyncing(false);
    }
  }

  async function disconnect() {
    if (!confirm("Putuskan koneksi Strava? Data aktivitas yang sudah tersimpan tetap ada.")) return;
    await fetch("/api/strava/disconnect", { method: "POST", headers: { "x-admin-token": token } });
    setMsg("Koneksi Strava diputus.");
    await load();
  }

  async function saveCaption(id: string) {
    setSavingId(id);
    setMsg("");
    try {
      const res = await fetch("/api/strava/captions", {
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
    <div className="card mb-6" data-testid="strava-admin-panel">
      <div className="flex items-center justify-between mb-2 gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-[#FC4C02] text-white flex items-center justify-center text-xs font-bold">🏃</span>
          <div>
            <h3 className="text-sm font-semibold text-ink">RunningJourney (Strava)</h3>
            <p className="text-[11px] text-muted">Hubungkan akun Strava penulis & beri caption setiap aktivitas lari.</p>
          </div>
        </div>
        {status && (
          <span
            className={`text-[11px] px-2.5 py-1 rounded-full border ${status.connected ? "border-[#FC4C02]/40 text-[#FC4C02] bg-[#FC4C02]/10" : "border-line text-muted"
              }`}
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
        <p className="text-xs text-muted">Memuat status Strava…</p>
      ) : status ? (
        <>
          {!status.configured && (
            <div className="text-xs rounded-lg border border-[#FC4C02]/40 bg-[#FC4C02]/8 p-3 mb-3">
              <strong className="block mb-1">Konfigurasi belum lengkap.</strong>
              Tambahkan di <code>.env.local</code> lalu <strong>restart</strong> <code>next dev</code>:
              <pre className="mt-1.5 text-[11px] bg-paper rounded p-2 overflow-x-auto">{`STRAVA_CLIENT_ID=angka_client_id
STRAVA_CLIENT_SECRET=client_secret
# opsional, default: http://localhost:3000/api/strava/callback
# STRAVA_REDIRECT_URI=http://localhost:3000/api/strava/callback`}</pre>
              Daftar aplikasi di{" "}
              <a className="underline" href="https://www.strava.com/settings/api" target="_blank" rel="noreferrer">
                strava.com/settings/api
              </a>{" "}
              lalu salin Client ID &amp; Client Secret, dan setel <em>Authorization Callback Domain</em> ke <code>localhost</code>.
            </div>
          )}

          {status.connected && status.lastSyncError ? (
            <p className="text-xs rounded-lg border border-[#FC4C02]/40 bg-[#FC4C02]/8 p-2.5 mb-3" role="alert">
              Sinkronisasi terakhir gagal: <code>{status.lastSyncError}</code>
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2 mb-4">
            {status.connected ? (
              <>
                <a
                  href="/api/strava/login"
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-ink text-paper hover:opacity-90"
                >
                  Ganti akun Strava
                </a>
                <button
                  type="button"
                  onClick={sync}
                  disabled={syncing}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-line text-ink hover:bg-line disabled:opacity-60"
                >
                  {syncing ? "Menyinkronkan…" : "↻ Sinkronkan semua riwayat"}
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
                href="/api/strava/login"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90"
                style={{ background: "#FC4C02" }}
                data-testid="strava-connect-button"
              >
                Hubungkan akun Strava →
              </a>
            )}
            {status.connected && (
              <span className="text-[11px] text-muted">
                {status.athlete
                  ? `${status.athlete.firstname ?? ""} ${status.athlete.lastname ?? ""}`.trim() || status.athlete.username
                  : "Atlet"} · {status.activityCount} aktivitas · {status.syncedAt ? `sinkron ${fmtDate(status.syncedAt)}` : "belum sinkron"}
              </span>
            )}
          </div>

          {status.connected && (
            <>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Caption per record</h4>
              {runs.length === 0 ? (
                <p className="text-xs text-muted">Belum ada aktivitas lari. Klik “Sinkronkan sekarang”.</p>
              ) : (
                <ul className="space-y-3">
                  {runs.map((r) => (
                    <li key={r.id} className="rounded-xl border border-line p-3" data-testid="strava-caption-row">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mb-2">
                        <span className="text-xs font-semibold text-[#FC4C02]">{fmtDate(r.date)}</span>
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

import { readRunningJourney, refreshRunningJourney } from "@/lib/running-journey";
export const dynamic = "force-dynamic";
/**
 * GET /api/strava/runs[?week=YYYY-MM-DD]
 * Data RunningJourney (halaman /running-journey) — gabungan Strava + COROS,
 * termasuk dashboard: Running Fitness (EvoLab), Weekly Activity dan Training Summary.
 * Query ?week memilih tanggal acuan minggu (Senin–Minggu) yang ditampilkan.
 *
 * Realtime-ish:
 *  - Bila cache sudah lebih tua dari 60 detik dan terhubung, ambil aktivitas terbaru
 *    (Strava: 1 halaman = 30 aktivitas terakhir; COROS: daftar Run + EvoLab).
 *  - Bila riwayat lokal masih kosong (belum pernah sinkron), ambil SEMUA halaman Strava.
 */
export async function GET(request: Request) {
  await refreshRunningJourney((hasData) => (hasData ? 1 : 0));
  const week = new URL(request.url).searchParams.get("week");
  const weekParam = week && /^\d{4}-\d{2}-\d{2}$/.test(week) ? week : null;
  return Response.json(await readRunningJourney(weekParam), { headers: { "Cache-Control": "no-store" } });
}

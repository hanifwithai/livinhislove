import { NextRequest, NextResponse } from "next/server";
import { exchangeCorosCode, syncCorosRuns, verifyAndConsumeOAuthState } from "@/lib/coros";
export const dynamic = "force-dynamic";
/**
 * GET /api/coros/callback
 * Menerima ?code & ?state dari COROS, menukar code menjadi token (PKCE),
 * menyimpan token, lalu melakukan sinkronisasi aktivitas pertama.
 */
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const sp = request.nextUrl.searchParams;
  if (sp.get("error")) {
    return NextResponse.redirect(
      `${origin}/admin?coros=error&reason=${encodeURIComponent(sp.get("error_description") ?? sp.get("error") ?? "Otorisasi dibatalkan")}`
    );
  }
  const code = sp.get("code");
  const state = sp.get("state") ?? "";
  const verifier = code ? await verifyAndConsumeOAuthState(state) : null;
  if (!code || !verifier) {
    return NextResponse.redirect(
      `${origin}/admin?coros=error&reason=${encodeURIComponent("Parameter callback tidak valid atau state kedaluwarsa.")}`
    );
  }
  try {
    await exchangeCorosCode(code, verifier, origin);
  } catch (e: unknown) {
    const reason = e instanceof Error ? e.message : "Gagal menukar token COROS.";
    return NextResponse.redirect(`${origin}/admin?coros=error&reason=${encodeURIComponent(reason.slice(0, 180))}`);
  }
  // Sinkronisasi awal seluruh riwayat aktivitas (best-effort).
  const sync = await syncCorosRuns();
  const q = new URLSearchParams({
    coros: "connected",
    synced: String(sync.count),
    total: String(sync.total),
  });
  if (!sync.ok && sync.error) q.set("reason", sync.error);
  return NextResponse.redirect(`${origin}/admin?${q.toString()}`);
}

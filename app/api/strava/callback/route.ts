import { NextRequest, NextResponse } from "next/server";
import {
  STRAVA_OAUTH_TOKEN,
  getStravaClientId,
  getStravaClientSecret,
  syncStravaRuns,
  verifyOAuthState,
  writeAuth,
  type StravaAthlete,
} from "@/lib/strava";

export const dynamic = "force-dynamic";

/**
 * GET /api/strava/callback
 * Menerima ?code & ?state dari Strava, menukar code dengan token,
 * menyimpan token, lalu melakukan sinkronisasi aktivitas pertama.
 */
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const sp = request.nextUrl.searchParams;

  if (sp.get("error")) {
    return NextResponse.redirect(
      `${origin}/admin?strava=error&reason=${encodeURIComponent(sp.get("error") ?? "Otorisasi dibatalkan")}`
    );
  }

  const code = sp.get("code");
  const state = sp.get("state") ?? "";
  if (!code || !verifyOAuthState(state)) {
    return NextResponse.redirect(
      `${origin}/admin?strava=error&reason=${encodeURIComponent("Parameter callback tidak valid")}`
    );
  }

  const tokenRes = await fetch(STRAVA_OAUTH_TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: getStravaClientId(),
      client_secret: getStravaClientSecret(),
      code,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    const text = await tokenRes.text().catch(() => "");
    return NextResponse.redirect(
      `${origin}/admin?strava=error&reason=${encodeURIComponent(`Gagal menukar token (${tokenRes.status}) ${text}`.slice(0, 160))}`
    );
  }

  const data = (await tokenRes.json()) as {
    access_token: string;
    refresh_token: string;
    expires_at: number;
    athlete?: StravaAthlete;
  };

  writeAuth({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: data.expires_at,
    athlete: data.athlete,
    connectedAt: new Date().toISOString(),
  });

  // Sinkronisasi awal seluruh riwayat aktivitas (best-effort).
  const sync = await syncStravaRuns(0);

  const q = new URLSearchParams({
    strava: "connected",
    synced: String(sync.count),
    total: String(sync.total),
  });
  if (!sync.ok && sync.error) q.set("reason", sync.error);
  return NextResponse.redirect(`${origin}/admin?${q.toString()}`);
}

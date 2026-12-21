import { NextRequest, NextResponse } from "next/server";
import {
  STRAVA_OAUTH_AUTHORIZE,
  getStravaClientId,
  getStravaRedirectUri,
  signOAuthState,
  stravaConfigured,
} from "@/lib/strava";

export const dynamic = "force-dynamic";

/**
 * GET /api/strava/login
 * Mengarahkan penulis ke halaman login/otorisasi Strava.
 * Setelah menyetujui, Strava akan kembali ke /api/strava/callback.
 */
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  if (!stravaConfigured()) {
    return NextResponse.redirect(
      `${origin}/admin?strava=error&reason=${encodeURIComponent("STRAVA_CLIENT_ID / STRAVA_CLIENT_SECRET belum diisi di .env.local")}`
    );
  }

  const params = new URLSearchParams({
    client_id: getStravaClientId(),
    redirect_uri: getStravaRedirectUri(origin),
    response_type: "code",
    approval_prompt: "auto",
    scope: "read,activity:read_all",
    state: signOAuthState(),
  });

  return NextResponse.redirect(`${STRAVA_OAUTH_AUTHORIZE}?${params.toString()}`);
}

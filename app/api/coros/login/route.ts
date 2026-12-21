import { NextRequest, NextResponse } from "next/server";
import { buildCorosAuthorizeUrl } from "@/lib/coros";
export const dynamic = "force-dynamic";
/**
 * GET /api/coros/login
 * Mendaftarkan klien OAuth (Dynamic Client Registration) bila belum, lalu
 * mengarahkan penulis ke halaman login/otorisasi COROS.
 * Setelah menyetujui, COROS kembali ke /api/coros/callback.
 */
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  try {
    const url = await buildCorosAuthorizeUrl(origin);
    return NextResponse.redirect(url);
  } catch (e: unknown) {
    const reason = e instanceof Error ? e.message : "Gagal memulai otorisasi COROS.";
    return NextResponse.redirect(`${origin}/admin?coros=error&reason=${encodeURIComponent(reason)}`);
  }
}

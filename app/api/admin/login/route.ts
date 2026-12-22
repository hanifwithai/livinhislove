import { checkPassword, computeToken } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  if (!body || !checkPassword(body.password ?? "")) {
    return Response.json({ error: "Password salah." }, { status: 401 });
  }
  return Response.json({ token: computeToken(body.password!) });
}

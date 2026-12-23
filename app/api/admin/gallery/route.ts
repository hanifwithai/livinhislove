import { isAuthed } from "@/lib/admin";
import { getGallery, saveGallery } from "@/lib/gallery";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const data = await getGallery();
  return Response.json(data);
}

export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { images?: string[] } | null;
  if (!body) return Response.json({ error: "Body tidak valid." }, { status: 400 });
  await saveGallery({ images: body.images ?? [] });
  return Response.json({ ok: true });
}

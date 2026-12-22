import { isAuthed, slugify, writeNovel, deleteFile, readNovelBody, NovelInput } from "@/lib/admin";
import { getNovelLive } from "@/lib/content.server";
import { notifySubscribers } from "@/lib/notify";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const slug = slugify(searchParams.get("slug") ?? "");
  const novel = await getNovelLive(slug);
  if (!novel) return Response.json({ error: "Novel tidak ditemukan." }, { status: 404 });
  const body = await readNovelBody(slug);
  return Response.json({ ...novel, body: body ?? "" });
}

function parse(body: Record<string, unknown>): NovelInput {
  const title = String(body.title ?? "").trim();
  if (!title) throw new Error("Judul wajib diisi.");
  return {
    slug: slugify(String(body.slug ?? "") || title),
    title,
    author: String(body.author ?? "Penulis").trim() || "Penulis",
    year: Number(body.year ?? 0) || 0,
    color: String(body.color ?? "#8a5a44"),
    tagline: String(body.tagline ?? ""),
    synopsis: String(body.synopsis ?? ""),
    cover: body.cover ? String(body.cover) : undefined,
    coverFront: body.coverFront ? String(body.coverFront) : undefined,
    coverSpine: body.coverSpine ? String(body.coverSpine) : undefined,
    coverBack: body.coverBack ? String(body.coverBack) : undefined,
    body: String(body.body ?? ""),
  };
}

export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!raw) return Response.json({ error: "Body tidak valid." }, { status: 400 });
  try {
    const input = parse(raw);
    await writeNovel(input);
    // Best-effort: notify subscribers, but never fail the save because of it.
    try {
      await notifySubscribers({ title: input.title, category: "novel", link: `/novel/${input.slug}`, excerpt: input.synopsis });
    } catch (e) {
      console.error("notify failed:", e);
    }
    return Response.json({ ok: true, slug: input.slug });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 422 });
  }
}

export async function DELETE(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const slug = slugify(searchParams.get("slug") ?? "");
  if (!slug || !(await getNovelLive(slug))) return Response.json({ error: "Novel tidak ditemukan." }, { status: 404 });
  await deleteFile("novel", slug);
  return Response.json({ ok: true });
}

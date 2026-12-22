import { isAuthed, slugify, writeDaily, deleteFile, readDailyBody, DailyInput } from "@/lib/admin";
import { getDailyPostLive } from "@/lib/content.server";
import { notifySubscribers } from "@/lib/notify";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const slug = slugify(searchParams.get("slug") ?? "");
  const post = await getDailyPostLive(slug);
  if (!post) return Response.json({ error: "Tulisan tidak ditemukan." }, { status: 404 });
  const body = await readDailyBody(slug);
  return Response.json({ ...post, body: body ?? "" });
}

function parse(body: Record<string, unknown>): DailyInput {
  const title = String(body.title ?? "").trim();
  if (!title) throw new Error("Judul wajib diisi.");
  const date = String(body.date ?? "").trim() || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Format tanggal harus YYYY-MM-DD.");
  return {
    slug: slugify(String(body.slug ?? "") || `${date}-${title}`),
    title,
    date,
    excerpt: String(body.excerpt ?? ""),
    body: String(body.body ?? ""),
    ...(body.photos ? { photos: Array.isArray(body.photos) ? body.photos.map(String) : String(body.photos).split(",").filter(Boolean) } : {}),
    ...(body.song ? { song: String(body.song) } : {}),
  };
}

export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!raw) return Response.json({ error: "Body tidak valid." }, { status: 400 });
  try {
    const input = parse(raw);
    await writeDaily(input);
    // Best-effort: notify subscribers, but never fail the save because of it.
    try {
      await notifySubscribers({ title: input.title, category: "tulisan", link: `/tulisan/${input.slug}`, excerpt: input.excerpt });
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
  if (!slug || !(await getDailyPostLive(slug))) return Response.json({ error: "Tulisan tidak ditemukan." }, { status: 404 });
  await deleteFile("tulisan", slug);
  return Response.json({ ok: true });
}

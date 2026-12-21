import { isAuthed } from "@/lib/admin";
import { readProjects, writeProjects, type ProjectsData } from "@/lib/projects";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(readProjects());
}

export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!raw) return Response.json({ error: "Body tidak valid." }, { status: 400 });

  const bookletId = String(raw.bookletId ?? "").trim();
  const gallery = raw.gallery;
  if (!bookletId) return Response.json({ error: "bookletId wajib diisi." }, { status: 400 });
  if (!Array.isArray(gallery)) {
    return Response.json({ error: "gallery harus berupa daftar gambar." }, { status: 400 });
  }

  const data = readProjects();
  const current = data.booklets[bookletId];
  if (!current) return Response.json({ error: "Booklet tidak ditemukan." }, { status: 404 });

  data.booklets[bookletId] = {
    ...current,
    gallery: gallery as { src: string; thumb?: string; alt?: string }[],
  };
  writeProjects(data);
  return Response.json({ ok: true, bookletId, count: data.booklets[bookletId].gallery.length });
}

export async function DELETE(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const bookletId = searchParams.get("bookletId") ?? "";
  const src = searchParams.get("src") ?? "";
  if (!bookletId || !src) {
    return Response.json({ error: "bookletId dan src wajib diisi." }, { status: 400 });
  }

  const data = readProjects();
  const current = data.booklets[bookletId];
  if (!current) return Response.json({ error: "Booklet tidak ditemukan." }, { status: 404 });

  data.booklets[bookletId] = {
    ...current,
    gallery: current.gallery.filter((g) => g.src !== src),
  };
  writeProjects(data);
  return Response.json({ ok: true, bookletId, count: data.booklets[bookletId].gallery.length });
}

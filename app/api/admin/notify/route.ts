import { isAuthed } from "@/lib/admin";
import { notifySubscribers } from "@/lib/notify";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as
    | { title?: string; category?: "novel" | "tulisan" | "gallery"; link?: string; excerpt?: string }
    | null;
  if (!body?.title?.trim()) return Response.json({ error: "Judul wajib diisi." }, { status: 400 });
  try {
    const result = await notifySubscribers(body);
    return Response.json({ ok: true, ...result });
  } catch (error) {
    if (error instanceof Error && "status" in error) return Response.json({ error: error.message }, { status: (error as { status?: number }).status ?? 502 });
    return Response.json({ error: "Gagal mengirim notifikasi." }, { status: 502 });
  }
}

import crypto from "crypto";
import fs from "fs";
import path from "path";
import { isAuthed } from "@/lib/admin";

const COVERS_DIR = path.join(process.cwd(), "public", "covers");
const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]);

export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "Form tidak valid." }, { status: 400 });

  const file = form.get("file");
  if (!file || typeof file === "string" || typeof (file as Blob).arrayBuffer !== "function") {
    return Response.json({ error: "File tidak dikirim." }, { status: 400 });
  }
  const upload = file as Blob & { name?: string };

  if (upload.size === 0) return Response.json({ error: "File kosong." }, { status: 400 });
  if (upload.size > MAX_SIZE) return Response.json({ error: "File maksimal 5MB." }, { status: 422 });
  if (!ALLOWED.has(upload.type)) {
    return Response.json({ error: "Tipe file tidak didukung (guna jpg/png/webp/gif/svg)." }, { status: 422 });
  }

  await fs.promises.mkdir(COVERS_DIR, { recursive: true });

  const ext =
    upload.type === "image/svg+xml"
      ? "svg"
      : upload.type === "image/jpeg"
        ? "jpg"
        : upload.type.split("/")[1]?.replace("jpeg", "jpg") || "img";
  const filename = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}.${ext}`;

  const buffer = Buffer.from(await upload.arrayBuffer());
  await fs.promises.writeFile(path.join(COVERS_DIR, filename), buffer);

  return Response.json({ filename, url: `/covers/${filename}` });
}

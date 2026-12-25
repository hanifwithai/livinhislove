import crypto from "crypto";
import fs from "fs";
import path from "path";
import { isAuthed } from "@/lib/admin";
import { useGitHub, ghPutMarkdown, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH } from "@/lib/content.github";

const COVERS_DIR = path.join(process.cwd(), "public", "covers");
const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/aac", "audio/m4a", "audio/x-m4a"]);

const GITHUB_RAW_BASE = (owner: string, repo: string, branch: string, subpath: string) =>
  `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${subpath}`;

function extFor(mime: string): string {
  if (mime === "image/svg+xml") return "svg";
  if (mime === "image/jpeg") return "jpg";
  if (mime === "audio/mpeg" || mime === "audio/mp3") return "mp3";
  if (mime === "audio/wav") return "wav";
  if (mime === "audio/ogg") return "ogg";
  if (mime === "audio/aac") return "aac";
  if (mime === "audio/m4a" || mime === "audio/x-m4a") return "m4a";
  return mime.split("/")[1]?.replace("jpeg", "jpg") || "img";
}

const IS_VERCEL = process.env.VERCEL === "1";

async function saveLocal(file: File): Promise<{ filename: string; url: string }> {
  if (IS_VERCEL) {
    throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Upload gambar tidak dapat disimpan karena filesystem read-only.");
  }
  if (file.size === 0) throw new Error("File kosong.");
  if (file.size > MAX_SIZE) throw new Error("File maksimal 5MB.");
  if (!ALLOWED.has(file.type)) throw new Error(`Tipe file tidak didukung (${file.type}).`);

  await fs.promises.mkdir(COVERS_DIR, { recursive: true });

  const ext = extFor(file.type);
  const filename = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.promises.writeFile(path.join(COVERS_DIR, filename), buffer);
  return { filename, url: `/covers/${filename}` };
}

async function saveGitHub(file: File): Promise<{ filename: string; url: string }> {
  if (file.size === 0) throw new Error("File kosong.");
  if (file.size > MAX_SIZE) throw new Error("File maksimal 5MB.");
  if (!ALLOWED.has(file.type)) throw new Error(`Tipe file tidak didukung (${file.type}).`);

  const ext = extFor(file.type);
  const filename = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  // Simpan ke repo GitHub di public/covers/ agar dapat diakses via raw URL.
  const buffer = Buffer.from(await file.arrayBuffer());
  await ghPutMarkdown("public/covers", filename, buffer, `admin: upload ${filename}`);
  return { filename, url: GITHUB_RAW_BASE(GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH, `public/covers/${filename}`) };
}

export async function POST(request: Request) {
  if (!isAuthed(request)) return Response.json({ error: "Tidak diizinkan." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "Form tidak valid." }, { status: 400 });

  const files = form.getAll("file");
  if (files.length === 0) return Response.json({ error: "File tidak dikirim." }, { status: 400 });

  const results: Array<{ filename: string; url: string }> = [];
  const errors: Array<string> = [];

  const useGithub = useGitHub();

  for (const item of files) {
    if (typeof item === "string") continue;
    try {
      const file = item as File;
      const result = useGithub ? await saveGitHub(file) : await saveLocal(file);
      results.push(result);
    } catch (e) {
      errors.push((e as Error).message || "Upload gagal");
    }
  }

  if (results.length === 0) {
    return Response.json({ error: errors.join("; ") || "Tidak ada file yang berhasil diunggah." }, { status: 422 });
  }

  return Response.json({ results, count: results.length, errors: errors.length > 0 ? errors : undefined });
}

import fs from "fs";
import path from "path";
import crypto from "crypto";
import matter from "gray-matter";
import {
  useGitHub,
  writeDailyViaGitHub,
  writeNovelViaGitHub,
  deleteFileViaGitHub,
  setAdminPasswordViaGitHub,
  readDailyBodyLocal,
  readNovelBodyLocal,
} from "@/lib/content.github";

const ROOT = path.join(process.cwd(), "content");

export type NovelInput = {
  slug: string;
  title: string;
  author: string;
  year: number;
  color: string;
  tagline: string;
  synopsis: string;
  cover?: string;
  coverFront?: string;
  coverSpine?: string;
  coverBack?: string;
  body: string; // markdown cerita di balik novel
};

export type DailyInput = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  excerpt: string;
  body: string;
  photos?: string[];
  song?: string;
};

export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123";

// Kata sandi efektif: prioritas file penyimpan (set via fitur reset), fallback ke env.
const PASSWORD_FILE = path.join(process.cwd(), ".admin-password");

export function getAdminPassword(): string {
  try {
    if (fs.existsSync(PASSWORD_FILE)) {
      const stored = fs.readFileSync(PASSWORD_FILE, "utf8").trim();
      if (stored) return stored;
    }
  } catch {
    /* fallback ke env */
  }
  return ADMIN_PASSWORD;
}

export async function setAdminPassword(next: string): Promise<void> {
  if (useGitHub()) {
    await setAdminPasswordViaGitHub(next);
    return;
  }
  if (process.env.VERCEL === "1") {
    throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Kata sandi tidak dapat disimpan karena filesystem Vercel read-only.");
  }
  fs.writeFileSync(PASSWORD_FILE, next + "\n", "utf8");
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

export function isAuthed(request: Request): boolean {
  const token = request.headers.get("x-admin-token") ?? "";
  const expected = crypto.createHash("sha256").update(getAdminPassword()).digest("hex").slice(0, 32);
  return token === expected;
}

export function computeToken(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex").slice(0, 32);
}

export function checkPassword(password: string): boolean {
  return password === getAdminPassword();
}

export async function deleteFile(kind: "novel" | "tulisan", slug: string): Promise<boolean> {
  const file = path.join(ROOT, kind, `${slug}.md`);
  if (!file.startsWith(ROOT)) return false;
  if (!useGitHub() && process.env.VERCEL === "1") {
    throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Penghapusan gagal karena filesystem Vercel read-only.");
  }
  if (useGitHub()) {
    try {
      await deleteFileViaGitHub(kind, slug);
      return true;
    } catch {
      return false;
    }
  }
  if (!fs.existsSync(file)) return false;
  fs.unlinkSync(file);
  return true;
}

export async function writeNovel(input: NovelInput): Promise<void> {
  if (useGitHub()) {
    await writeNovelViaGitHub(input);
    return;
  }
  if (process.env.VERCEL === "1") {
    throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Novel tidak dapat disimpan karena filesystem Vercel read-only.");
  }
  const dir = path.join(ROOT, "novel");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${input.slug}.md`);
  if (!file.startsWith(dir)) throw new Error("Slug tidak valid");
  const frontmatter: Record<string, string | number> = {
    title: input.title,
    author: input.author,
    year: input.year,
    color: input.color,
    tagline: input.tagline,
    synopsis: input.synopsis,
  };
  if (input.cover) frontmatter.cover = input.cover;
  if (input.coverFront) frontmatter.coverFront = input.coverFront;
  if (input.coverSpine) frontmatter.coverSpine = input.coverSpine;
  if (input.coverBack) frontmatter.coverBack = input.coverBack;
  const fm = matter.stringify(input.body, frontmatter);
  fs.writeFileSync(file, fm);
}

export async function writeDaily(input: DailyInput): Promise<void> {
  if (useGitHub()) {
    await writeDailyViaGitHub(input);
    return;
  }
  if (process.env.VERCEL === "1") {
    throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Tulisan tidak dapat disimpan karena filesystem Vercel read-only.");
  }
  const dir = path.join(ROOT, "tulisan");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${input.slug}.md`);
  if (!file.startsWith(dir)) throw new Error("Slug tidak valid");
  const fm = matter.stringify(input.body, {
    title: input.title,
    date: input.date,
    excerpt: input.excerpt,
    ...(input.photos && input.photos.length ? { photos: input.photos.join(",") } : {}),
    ...(input.song ? { song: input.song } : {}),
  });
  fs.writeFileSync(file, fm);
}

// Ambil markdown mentah (body saja) untuk form edit — prioritas GitHub saat tersedia, lalu filesystem.
export async function readNovelBody(slug: string): Promise<string | undefined> {
  if (useGitHub()) {
    const { ghGetMarkdown } = await import("@/lib/content.github");
    const got = await ghGetMarkdown("content/novel", `${slug}.md`);
    if (got) return matter(got.content).content;
  }
  return readNovelBodyLocal(slug);
}

export async function readDailyBody(slug: string): Promise<string | undefined> {
  if (useGitHub()) {
    const { ghGetMarkdown } = await import("@/lib/content.github");
    const got = await ghGetMarkdown("content/tulisan", `${slug}.md`);
    if (got) return matter(got.content).content;
  }
  return readDailyBodyLocal(slug);
}

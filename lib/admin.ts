import fs from "fs";
import path from "path";
import crypto from "crypto";
import matter from "gray-matter";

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

export function setAdminPassword(next: string): void {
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

export function deleteFile(kind: "novel" | "tulisan", slug: string): boolean {
  const file = path.join(ROOT, kind, `${slug}.md`);
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) return false;
  fs.unlinkSync(file);
  return true;
}

export function writeNovel(input: NovelInput) {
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

export function writeDaily(input: DailyInput) {
  const dir = path.join(ROOT, "tulisan");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${input.slug}.md`);
  if (!file.startsWith(dir)) throw new Error("Slug tidak valid");
  const fm = matter.stringify(input.body, {
    title: input.title,
    date: input.date,
    excerpt: input.excerpt,
  });
  fs.writeFileSync(file, fm);
}

// Ambil markdown mentah (body saja) untuk form edit
export function readNovelBody(slug: string): string | undefined {
  const file = path.join(ROOT, "novel", `${slug}.md`);
  if (!fs.existsSync(file)) return undefined;
  return matter(fs.readFileSync(file, "utf8")).content;
}

export function readDailyBody(slug: string): string | undefined {
  const file = path.join(ROOT, "tulisan", `${slug}.md`);
  if (!fs.existsSync(file)) return undefined;
  return matter(fs.readFileSync(file, "utf8")).content;
}

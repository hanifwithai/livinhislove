import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
export const GITHUB_OWNER = process.env.GITHUB_OWNER ?? "hanifwithai";
export const GITHUB_REPO = process.env.GITHUB_REPO ?? "livinhislove";
export const GITHUB_BRANCH = process.env.GITHUB_BRANCH ?? "main";
const CONTENTS_ROOT = "content";

const BASE = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents`;

export function useGitHub(): boolean {
  return Boolean(GITHUB_TOKEN);
}

async function ghRequest(subpath: string, init: RequestInit = {}): Promise<unknown> {
  if (!GITHUB_TOKEN) throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables.");
  const url = `${BASE}/${encodeURIComponent(subpath)}`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.headers as Record<string, string>),
    },
    ...init,
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GitHub ${init.method ?? "GET"} ${subpath}: ${res.status} ${text}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

/** Ambil isi file markdown dari GitHub (null jika tidak ada). */
export async function ghGetMarkdown(dir: string, file: string): Promise<{ content: string; sha: string } | null> {
  const data = await ghRequest(`${dir}/${file}`, { method: "GET" });
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  if (d.message === "Not Found") return null;
  const content = Buffer.from(String(d.content), "base64").toString("utf8");
  return { content, sha: String(d.sha) };
}

/** Tulis atau perbarui file markdown di GitHub. */
export async function ghPutMarkdown(dir: string, file: string, markdown: string | Buffer, message: string, sha?: string) {
  const base64 = Buffer.isBuffer(markdown)
    ? markdown.toString("base64")
    : Buffer.from(markdown).toString("base64");
  const body: Record<string, unknown> = { message, content: base64, branch: GITHUB_BRANCH };
  if (sha) body.sha = sha;
  return ghRequest(`${dir}/${file}`, { method: "PUT", body: JSON.stringify(body) });
}

/** Hapus file markdown di GitHub. */
export async function ghDeleteMarkdown(dir: string, file: string, message: string, sha: string) {
  return ghRequest(`${dir}/${file}`, {
    method: "DELETE",
    body: JSON.stringify({ message, sha, branch: GITHUB_BRANCH }),
  });
}

/** Daftar file .md dalam sebuah direktori GitHub. */
export async function ghListMarkdown(dir: string): Promise<Array<{ name: string; path: string; sha: string }>> {
  const data = await ghRequest(dir, { method: "GET" });
  if (!data || !Array.isArray(data)) return [];
  return (data as Array<Record<string, unknown>>)
    .filter((f) => f.type === "file" && String(f.name).endsWith(".md"))
    .map((f) => ({ name: String(f.name), path: String(f.path), sha: String(f.sha) }));
}

function parsePost(slug: string, raw: string) {
  const { data, content } = matter(raw);
  return {
    slug,
    title: String(data.title ?? slug),
    date: String(data.date ?? ""),
    excerpt: String(data.excerpt ?? ""),
    html: marked.parse(content) as string,
    ...(data.photos ? { photos: String(data.photos).split(",").filter(Boolean) } : {}),
    ...(data.song ? { song: String(data.song) } : {}),
  };
}

export async function getDailyViaGitHub() {
  const files = await ghListMarkdown(`${CONTENTS_ROOT}/tulisan`);
  const posts = await Promise.all(
    files.map(async (f) => {
      const got = await ghGetMarkdown(`${CONTENTS_ROOT}/tulisan`, f.name);
      if (!got) return null;
      return parsePost(f.name.replace(/\.md$/, ""), got.content);
    })
  );
  return posts.filter((p): p is NonNullable<typeof p> => Boolean(p)).sort((a, b) => b.date.localeCompare(a.date));
}

export async function getDailyPostViaGitHub(slug: string) {
  const got = await ghGetMarkdown(`${CONTENTS_ROOT}/tulisan`, `${slug}.md`);
  if (!got) return null;
  return parsePost(slug, got.content);
}

export async function getNovelsViaGitHub() {
  const files = await ghListMarkdown(`${CONTENTS_ROOT}/novel`);
  const novels = await Promise.all(
    files.map(async (f) => {
      const got = await ghGetMarkdown(`${CONTENTS_ROOT}/novel`, f.name);
      if (!got) return null;
      const { data, content } = matter(got.content);
      const html = marked.parse(content) as string;
      return {
        slug: f.name.replace(/\.md$/, ""),
        title: String(data.title ?? f.name.replace(/\.md$/, "")),
        author: String(data.author ?? "Penulis"),
        year: Number(data.year ?? 0),
        color: String(data.color ?? "#8a5a44"),
        tagline: String(data.tagline ?? ""),
        synopsis: String(data.synopsis ?? ""),
        cover: data.cover ? String(data.cover) : undefined,
        coverFront: data.coverFront ? String(data.coverFront) : undefined,
        coverSpine: data.coverSpine ? String(data.coverSpine) : undefined,
        coverBack: data.coverBack ? String(data.coverBack) : undefined,
        coverSize: data.coverSize ? String(data.coverSize) : undefined,
        coverTerms: data.coverTerms ? String(data.coverTerms) : undefined,
        price: data.price ? String(data.price) : undefined,
        orderUrl: data.orderUrl ? String(data.orderUrl) : undefined,
        html,
      };
    })
  );
  return novels.filter((n): n is NonNullable<typeof n> => Boolean(n)).sort((a, b) => b.year - a.year);
}

export async function getNovelViaGitHub(slug: string) {
  const got = await ghGetMarkdown(`${CONTENTS_ROOT}/novel`, `${slug}.md`);
  if (!got) return null;
  const { data, content } = matter(got.content);
  const html = marked.parse(content) as string;
  return {
    slug,
    title: String(data.title ?? slug),
    author: String(data.author ?? "Penulis"),
    year: Number(data.year ?? 0),
    color: String(data.color ?? "#8a5a44"),
    tagline: String(data.tagline ?? ""),
    synopsis: String(data.synopsis ?? ""),
    cover: data.cover ? String(data.cover) : undefined,
    coverFront: data.coverFront ? String(data.coverFront) : undefined,
    coverSpine: data.coverSpine ? String(data.coverSpine) : undefined,
    coverBack: data.coverBack ? String(data.coverBack) : undefined,
    coverSize: data.coverSize ? String(data.coverSize) : undefined,
    coverTerms: data.coverTerms ? String(data.coverTerms) : undefined,
    price: data.price ? String(data.price) : undefined,
    orderUrl: data.orderUrl ? String(data.orderUrl) : undefined,
    html,
  };
}

export function writeDailyViaGitHub(input: {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  body: string;
  photos?: string[];
  song?: string;
}) {
  if (!useGitHub()) throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables.");
  const fm = matter.stringify(input.body, {
    title: input.title,
    date: input.date,
    excerpt: input.excerpt,
    ...(input.photos && input.photos.length ? { photos: input.photos.join(",") } : {}),
    ...(input.song ? { song: input.song } : {}),
  });
  return ghPutMarkdown(`${CONTENTS_ROOT}/tulisan`, `${input.slug}.md`, fm, `admin: tulis ${input.title}`);
}

export function writeNovelViaGitHub(input: {
  slug: string;
  title: string;
  author: string;
  year: number;
  color: string;
  tagline: string;
  synopsis: string;
  body: string;
  cover?: string;
  coverFront?: string;
  coverSpine?: string;
  coverBack?: string;
}) {
  if (!useGitHub()) throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables.");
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
  return ghPutMarkdown(`${CONTENTS_ROOT}/novel`, `${input.slug}.md`, fm, `admin: novel ${input.title}`);
}

export function deleteFileViaGitHub(kind: "novel" | "tulisan", slug: string): Promise<unknown> {
  if (!useGitHub()) throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables.");
  const dir = `${CONTENTS_ROOT}/${kind}`;
  const file = `${slug}.md`;
  return ghGetMarkdown(dir, file).then((got) => {
    if (!got) throw new Error(`${kind}/${slug} tidak ditemukan di GitHub.`);
    return ghDeleteMarkdown(dir, file, `admin: hapus ${kind} ${slug}`, got.sha);
  });
}

export function setAdminPasswordViaGitHub(next: string): Promise<unknown> {
  if (!useGitHub()) throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables.");
  return ghPutMarkdown("", ".admin-password", next + "\n", "admin: ubah kata sandi");
}

export type Subscriber = { email: string; createdAt: string };

const SUBSCRIBERS_DIR = "content";
const SUBSCRIBERS_FILE = "subscribers.json";

async function readSubscribersFile(): Promise<Subscriber[]> {
  const got = await ghGetMarkdown(SUBSCRIBERS_DIR, SUBSCRIBERS_FILE);
  if (!got) return [];
  try {
    const parsed = JSON.parse(got.content);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getSubscribersViaGitHub(): Promise<Subscriber[]> {
  try {
    return await readSubscribersFile();
  } catch (e) {
    console.error("GitHub subscribers read failed:", e);
    return [];
  }
}

export async function addSubscriberViaGitHub(email: string): Promise<Subscriber | null> {
  const subscribers = await readSubscribersFile();
  const existing = subscribers.find((s) => s.email === email);
  if (existing) return existing;
  const entry: Subscriber = { email, createdAt: new Date().toISOString() };
  subscribers.push(entry);
  await ghPutMarkdown(
    SUBSCRIBERS_DIR,
    SUBSCRIBERS_FILE,
    JSON.stringify(subscribers, null, 2),
    `newsletter: subscribe ${email}`
  );
  return entry;
}

export async function removeSubscriberViaGitHub(email: string): Promise<boolean> {
  const subscribers = await readSubscribersFile();
  const next = subscribers.filter((s) => s.email !== email);
  if (next.length === subscribers.length) return false;
  await ghPutMarkdown(
    SUBSCRIBERS_DIR,
    SUBSCRIBERS_FILE,
    JSON.stringify(next, null, 2),
    `newsletter: unsubscribe ${email}`
  );
  return true;
}

// ---------- Fallback baca dari filesystem (build time / lokal) ----------

const ROOT = path.join(process.cwd(), "content");

function readFileLocal(dir: string, file: string): string | undefined {
  try {
    const full = path.join(ROOT, dir, file);
    if (!fs.existsSync(full)) return undefined;
    return fs.readFileSync(full, "utf8");
  } catch {
    return undefined;
  }
}

export function readDailyBodyLocal(slug: string): string | undefined {
  return readFileLocal("tulisan", `${slug}.md`);
}

export function readNovelBodyLocal(slug: string): string | undefined {
  return readFileLocal("novel", `${slug}.md`);
}

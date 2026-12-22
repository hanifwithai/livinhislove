import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";
import {
  useGitHub,
  getDailyViaGitHub,
  getDailyPostViaGitHub,
  getNovelsViaGitHub,
  getNovelViaGitHub,
} from "@/lib/content.github";

const ROOT = path.join(process.cwd(), "content");

export type Novel = {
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
  coverSize?: string;
  coverTerms?: string;
  price?: string;
  orderUrl?: string;
  html: string; // cerita di balik novel
};

export type DailyPost = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  excerpt: string;
  html: string;
  photos?: string[];
  song?: string;
};

type Raw = { slug: string; data: Record<string, unknown>; html: string };

function readDir(dir: string): Raw[] {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(full, file), "utf8"));
      return {
        slug: file.replace(/\.md$/, ""),
        data,
        html: marked.parse(content) as string,
      };
    });
}

const str = (v: unknown, fallback = "") => (v == null ? fallback : String(v));

export function getNovels(): Novel[] {
  if (useGitHub()) {
    // Synchronous signature: Gunakan cache filesystem untuk build time;
    // pembacaan live di server component handled oleh getNovelsViaGitHub lewat wrapper di page.
    return readDir("novel")
      .map(({ slug, data, html }) => ({
        slug,
        title: str(data.title, slug),
        author: str(data.author, "Penulis"),
        year: Number(data.year ?? 0),
        color: str(data.color, "#8a5a44"),
        tagline: str(data.tagline),
        synopsis: str(data.synopsis),
        cover: data.cover ? str(data.cover) : undefined,
        coverFront: data.coverFront ? str(data.coverFront) : undefined,
        coverSpine: data.coverSpine ? str(data.coverSpine) : undefined,
        coverBack: data.coverBack ? str(data.coverBack) : undefined,
        coverSize: data.coverSize ? str(data.coverSize) : undefined,
        coverTerms: data.coverTerms ? str(data.coverTerms) : undefined,
        price: data.price ? str(data.price) : undefined,
        orderUrl: data.orderUrl ? str(data.orderUrl) : undefined,
        html,
      }))
      .sort((a, b) => b.year - a.year);
  }
  return readDir("novel")
    .map(({ slug, data, html }) => ({
      slug,
      title: str(data.title, slug),
      author: str(data.author, "Penulis"),
      year: Number(data.year ?? 0),
      color: str(data.color, "#8a5a44"),
      tagline: str(data.tagline),
      synopsis: str(data.synopsis),
      cover: data.cover ? str(data.cover) : undefined,
      coverFront: data.coverFront ? str(data.coverFront) : undefined,
      coverSpine: data.coverSpine ? str(data.coverSpine) : undefined,
      coverBack: data.coverBack ? str(data.coverBack) : undefined,
      coverSize: data.coverSize ? str(data.coverSize) : undefined,
      coverTerms: data.coverTerms ? str(data.coverTerms) : undefined,
      price: data.price ? str(data.price) : undefined,
      orderUrl: data.orderUrl ? str(data.orderUrl) : undefined,
      html,
    }))
    .sort((a, b) => b.year - a.year);
}

export function getNovel(slug: string): Novel | undefined {
  return getNovels().find((n) => n.slug === slug);
}

export function getDaily(): DailyPost[] {
  if (useGitHub()) {
    return readDir("tulisan")
      .map(({ slug, data, html }) => ({
        slug,
        title: str(data.title, slug),
        date: str(data.date),
        excerpt: str(data.excerpt),
        html,
        ...(data.photos ? { photos: String(data.photos).split(",").filter(Boolean) } : {}),
        ...(data.song ? { song: str(data.song) } : {}),
      }))
      .sort((a, b) => b.date.localeCompare(a.date));
  }
  return readDir("tulisan")
    .map(({ slug, data, html }) => ({
      slug,
      title: str(data.title, slug),
      date: str(data.date),
      excerpt: str(data.excerpt),
      html,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getDailyPost(slug: string): DailyPost | undefined {
  return getDaily().find((p) => p.slug === slug);
}

// Versi async yang mencoba GitHub terlebih dahulu agar tulisan baru yang baru
// disimpan via admin segera tampil di web tanpa perlu rebuild.
export async function getDailyLive(): Promise<DailyPost[]> {
  if (useGitHub()) {
    try {
      return await getDailyViaGitHub();
    } catch (e) {
      console.error("GitHub daily read failed, falling back:", e);
    }
  }
  return getDaily();
}

export async function getDailyPostLive(slug: string): Promise<DailyPost | undefined> {
  if (useGitHub()) {
    try {
      const post = await getDailyPostViaGitHub(slug);
      if (post) return post;
    } catch (e) {
      console.error("GitHub daily read failed, falling back:", e);
    }
  }
  return getDailyPost(slug);
}

export async function getNovelsLive(): Promise<Novel[]> {
  if (useGitHub()) {
    try {
      return await getNovelsViaGitHub();
    } catch (e) {
      console.error("GitHub novel read failed, falling back:", e);
    }
  }
  return getNovels();
}

export async function getNovelLive(slug: string): Promise<Novel | undefined> {
  if (useGitHub()) {
    try {
      const novel = await getNovelViaGitHub(slug);
      if (novel) return novel;
    } catch (e) {
      console.error("GitHub novel read failed, falling back:", e);
    }
  }
  return getNovel(slug);
}

import fs from "fs";
import path from "path";
import { useGitHub, ghPutMarkdown, ghGetMarkdown, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH } from "@/lib/content.github";

const ROOT = path.join(process.cwd(), "content");
const FILE = "gallery.json";
const GITHUB_RAW_BASE = (owner: string, repo: string, branch: string, subpath: string) =>
  `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${subpath}`;

export type GalleryData = { images: string[] };

export async function getGallery(): Promise<GalleryData> {
  if (useGitHub()) {
    try {
      const got = await ghGetMarkdown("content", FILE);
      if (got) return JSON.parse(got.content) as GalleryData;
    } catch {}
  }
  try {
    const full = path.join(ROOT, FILE);
    if (fs.existsSync(full)) return JSON.parse(fs.readFileSync(full, "utf8")) as GalleryData;
  } catch {}
  return { images: [] };
}

export async function saveGallery(data: GalleryData): Promise<void> {
  if (useGitHub()) {
    await ghPutMarkdown("content", FILE, JSON.stringify(data, null, 2), "admin: update gallery");
    return;
  }
  if (process.env.VERCEL === "1") {
    throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Data galeri tidak dapat disimpan karena filesystem read-only.");
  }
  fs.mkdirSync(ROOT, { recursive: true });
  fs.writeFileSync(path.join(ROOT, FILE), JSON.stringify(data, null, 2));
}

export function galleryUrl(filename: string): string {
  if (useGitHub()) {
    return GITHUB_RAW_BASE(GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH, `public/covers/${filename}`);
  }
  return `/covers/${filename}`;
}

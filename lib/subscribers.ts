import fs from "fs";
import path from "path";
import {
  addSubscriberViaGitHub,
  getSubscribersViaGitHub,
  removeSubscriberViaGitHub,
  useGitHub,
} from "./content.github";

const SUBSCRIBERS_FILE = path.join(process.cwd(), ".subscribers.json");

export type Subscriber = { email: string; createdAt: string };

function readSubscribersLocal(): Subscriber[] {
  try {
    if (!fs.existsSync(SUBSCRIBERS_FILE)) return [];
    const raw = JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, "utf8")) as Subscriber[];
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export async function getSubscribers(): Promise<Subscriber[]> {
  if (useGitHub()) return getSubscribersViaGitHub();
  return readSubscribersLocal();
}

export async function addSubscriber(email: string): Promise<Subscriber | null> {
  if (useGitHub()) return addSubscriberViaGitHub(email);
  if (process.env.VERCEL === "1") {
    throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Data pelanggan tidak dapat disimpan karena filesystem read-only.");
  }
  const subscribers = readSubscribersLocal();
  const existing = subscribers.find((s) => s.email === email);
  if (existing) return existing;
  const entry: Subscriber = { email, createdAt: new Date().toISOString() };
  subscribers.push(entry);
  fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(subscribers, null, 2), "utf8");
  return entry;
}

export async function removeSubscriber(email: string): Promise<boolean> {
  if (useGitHub()) return removeSubscriberViaGitHub(email);
  if (process.env.VERCEL === "1") {
    throw new Error("GITHUB_TOKEN tidak dikonfigurasi di Vercel Environment Variables. Data pelanggan tidak dapat disimpan karena filesystem read-only.");
  }
  const subscribers = readSubscribersLocal();
  const next = subscribers.filter((s) => s.email !== email);
  if (next.length === subscribers.length) return false;
  fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(next, null, 2), "utf8");
  return true;
}
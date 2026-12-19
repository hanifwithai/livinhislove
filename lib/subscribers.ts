import fs from "fs";
import path from "path";

const SUBSCRIBERS_FILE = path.join(process.cwd(), ".subscribers.json");

export type Subscriber = { email: string; createdAt: string };

export function getSubscribers(): Subscriber[] {
  try {
    if (!fs.existsSync(SUBSCRIBERS_FILE)) return [];
    const raw = JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, "utf8")) as Subscriber[];
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function addSubscriber(email: string): Subscriber | null {
  const subscribers = getSubscribers();
  const existing = subscribers.find((s) => s.email === email);
  if (existing) return existing;
  const entry: Subscriber = { email, createdAt: new Date().toISOString() };
  subscribers.push(entry);
  fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(subscribers, null, 2), "utf8");
  return entry;
}

export function removeSubscriber(email: string): boolean {
  const subscribers = getSubscribers();
  const next = subscribers.filter((s) => s.email !== email);
  if (next.length === subscribers.length) return false;
  fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(next, null, 2), "utf8");
  return true;
}

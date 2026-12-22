import { isAuthed } from "@/lib/admin";
import { getSubscribers } from "@/lib/subscribers";
import { EmailError, EMAIL_FROM_NAME, escapeHtml, sendEmail } from "@/lib/emailer";

export type NotifyPayload = {
  title?: string;
  category?: "novel" | "tulisan" | "gallery";
  link?: string;
  excerpt?: string;
};

const CATEGORY_LABEL = { novel: "novel", tulisan: "tulisan", gallery: "gallery" } as const;

/**
 * Emails every subscriber about a new/updated piece of content.
 * Safe to call from write paths (best-effort) or standalone via /api/admin/notify.
 */
export async function notifySubscribers(payload: NotifyPayload): Promise<{ sent: number; total: number }> {
  const subscribers = await getSubscribers();
  if (subscribers.length === 0) return { sent: 0, total: 0 };

  const category = payload.category ?? "novel";
  const label = CATEGORY_LABEL[category] ?? "novel";
  const link = payload.link ?? "/";
  const excerpt = payload.excerpt?.trim();

  const html = `<table role="presentation" width="100%" style="background:#f5f1e9;padding:28px"><tr><td style="font-family:Arial,sans-serif;color:#20201e;padding:26px"><p style="color:#9a674d;text-transform:uppercase;letter-spacing:2px;font-size:11px">${EMAIL_FROM_NAME} · ${label} baru</p><h1 style="font-family:Georgia,serif;font-weight:400">${escapeHtml(payload.title ?? "")}</h1>${excerpt ? `<p style="font-size:15px;line-height:1.7">${escapeHtml(excerpt)}</p>` : ""}<p style="margin:24px 0 0"><a href="${link}" style="display:inline-block;background:#9a674d;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-size:14px">Baca sekarang</a></p><p style="font-size:12px;color:#69665f;margin-top:24px">Kamu menerima email ini karena mendaftar untuk mendapatkan kabar terbaru.</p></td></tr></table>`;

  try {
    const id = await sendEmail({
      to: subscribers.map((s) => s.email),
      subject: `${label.charAt(0).toUpperCase()}${label.slice(1)} baru: ${payload.title ?? ""}`,
      html,
      idempotencyKey: `notify-${Date.now()}-${String(payload.title ?? "").slice(0, 32)}`,
    });
    return { sent: subscribers.length, total: subscribers.length };
  } catch (error) {
    if (error instanceof EmailError) throw error;
    throw error;
  }
}

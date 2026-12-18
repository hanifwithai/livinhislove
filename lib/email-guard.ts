const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "goo.gl", "rebrand.ly"];
const CREDENTIAL_PHRASES = ["reply with your password", "send your password", "cvv", "seed phrase", "recovery phrase", "confirm your card number"];

export function assertSafeEmail(subject: string, html: string) {
  if (/<\s*(form|input|textarea|select)\b/i.test(html)) throw new Error("No forms or input fields in email");
  const body = `${subject}\n${html}`.toLowerCase();
  for (const phrase of CREDENTIAL_PHRASES) if (body.includes(phrase)) throw new Error("Email asks for credentials");
  for (const match of html.matchAll(/(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
    const url = match[1].trim().toLowerCase();
    if (url.startsWith("mailto:") || url.startsWith("#")) continue;
    if (!url.startsWith("https://")) throw new Error("Email links must use absolute https");
    const host = new URL(url).hostname;
    if (!host || host.includes("xn--") || SHORTENERS.some((shortener) => host === shortener || host.endsWith(`.${shortener}`))) throw new Error("Unsafe email link");
  }
}
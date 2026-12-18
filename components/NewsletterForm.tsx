"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    const response = await fetch("/api/newsletter/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const result = await response.json() as { error?: string };
    setSending(false);
    setMessage(response.ok ? "Cek inbox untuk konfirmasi langganan." : result.error || "Belum bisa mengirim. Coba lagi.");
  }
  return (
    <form className="flex flex-col sm:flex-row gap-3 rounded-xl border border-line bg-paper-deep p-4 focus-within:ring-1.5 focus-within:ring-rust transition-all" onSubmit={submit} data-testid="newsletter-form">
      <input
        type="email"
        required
        className="flex-1 min-w-0 rounded-lg border-none bg-transparent text-ink text-sm placeholder:text-muted/60 focus:outline-none"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Alamat email kamu"
        aria-label="Alamat email kamu"
        data-testid="newsletter-email-input"
      />
      <button
        type="submit"
        className="rounded-lg bg-ink text-paper px-4 py-2 text-xs font-medium transition-all hover:bg-rust active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-rust disabled:opacity-60"
        disabled={sending}
        data-testid="newsletter-submit-button"
      >
        {sending ? "Mengirim…" : "↗"}
      </button>
      <p className="text-[10px] text-muted/70 mt-2 sm:mt-0 sm:text-right">{message || "Tidak ada spam. Hanya tulisan yang layak dibaca."}</p>
    </form>
  );
}

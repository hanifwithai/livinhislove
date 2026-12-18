"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/newsletter/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const result = await response.json() as { error?: string };
    setMessage(response.ok ? "Cek inbox untuk konfirmasi langganan." : result.error || "Belum bisa mengirim. Coba lagi.");
  }
  return <form className="newsletter-form" onSubmit={submit} data-testid="newsletter-form"><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Alamat email kamu" aria-label="Alamat email kamu" data-testid="newsletter-email-input" /><button type="submit" data-testid="newsletter-submit-button">↗</button><small>{message || "Tidak ada spam. Hanya tulisan yang layak dibaca."}</small></form>;
}
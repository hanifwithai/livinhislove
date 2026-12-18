"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Kind = "novel" | "tulisan";

const novelDefaults = {
  title: "",
  slug: "",
  author: "",
  year: new Date().getFullYear(),
  color: "#8a5a44",
  tagline: "",
  synopsis: "",
  cover: "",
  body: "",
};
const dailyDefaults = {
  title: "",
  slug: "",
  date: new Date().toISOString().slice(0, 10),
  excerpt: "",
  body: "",
};

export default function AdminPanel({ novels, daily }: { novels: string[]; daily: string[] }) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [kind, setKind] = useState<Kind>("novel");
  const [novelForm, setNovelForm] = useState(novelDefaults);
  const [dailyForm, setDailyForm] = useState(dailyDefaults);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t = sessionStorage.getItem("admin-token");
    if (t) setToken(t);
  }, []);

  function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    })
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json()).error ?? "Gagal masuk");
        return r.json();
      })
      .then(({ token }: { token: string }) => {
        sessionStorage.setItem("admin-token", token);
        setToken(token);
      })
      .catch((e) => setLoginError(e.message));
  }

  function logout() {
    sessionStorage.removeItem("admin-token");
    setToken(null);
    setPassword("");
  }

  async function loadForEdit(slug: string) {
    const res = await fetch(`/api/admin/${kind === "novel" ? "novel" : "tulisan"}?slug=${slug}`, {
      headers: { "x-admin-token": token ?? "" },
    });
    const data = await res.json();
    if (kind === "novel") setNovelForm({ ...novelDefaults, ...data });
    else setDailyForm({ ...dailyDefaults, ...data });
    setMessage(`Mengedit: ${slug}`);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const body = kind === "novel" ? novelForm : dailyForm;
    const res = await fetch(`/api/admin/${kind}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": token ?? "" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setMessage(`Gagal: ${data.error}`);
      return;
    }
    setMessage(`Tersimpan! ${data.slug} sudah tampil di web.`);
    router.refresh();
  }

  async function remove(slug: string) {
    if (!confirm(`Hapus ${slug}?`)) return;
    const res = await fetch(`/api/admin/${kind}?slug=${slug}`, {
      method: "DELETE",
      headers: { "x-admin-token": token ?? "" },
    });
    if (res.ok) {
      setMessage(`${slug} dihapus.`);
      router.refresh();
    } else {
      setMessage(`Gagal menghapus ${slug}.`);
    }
  }

  if (!token) {
    return (
      <form onSubmit={login} style={{ marginTop: 32, maxWidth: 360 }} data-testid="admin-login">
        <label> Password admin
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required style={{ width: "100%", padding: 10, marginTop: 6 }} />
        </label>
        <button className="button" style={{ marginTop: 16 }} disabled={saving}>Masuk →</button>
        {loginError && <p className="muted" style={{ color: "#a33" }}>{loginError}</p>}
      </form>
    );
  }

  const form: Record<string, unknown> = kind === "novel" ? novelForm : dailyForm;
  const setForm = (v: Record<string, unknown>) =>
    kind === "novel" ? setNovelForm(v as typeof novelDefaults) : setDailyForm(v as typeof dailyDefaults);
  const field = (k: string) => ({
    value: (form as Record<string, unknown>)[k] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [k]: e.target.value }),
  });

  const input = { width: "100%", padding: 10, marginTop: 6 } as React.CSSProperties;
  const label = { display: "block", marginTop: 16, fontSize: 13 } as React.CSSProperties;

  return (
    <div style={{ marginTop: 32 }} data-testid="admin-panel">
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <button onClick={() => setKind("novel")} style={{ fontWeight: kind === "novel" ? 700 : 400 }}>Novel</button>
        <button onClick={() => setKind("tulisan")} style={{ fontWeight: kind === "tulisan" ? 700 : 400 }}>Tulisan Harian</button>
        <span style={{ flex: 1 }} />
        <button onClick={() => { kind === "novel" ? setNovelForm(novelDefaults) : setDailyForm(dailyDefaults); setMessage("Form baru."); }}>+ Baru</button>
        <button onClick={logout}>Keluar</button>
      </div>

      <form onSubmit={save} style={{ maxWidth: 640 }}>
        {kind === "novel" ? (
          <>
            <label style={label}>Judul<input {...field("title")} style={input} required /></label>
            <label style={label}>Slug (opsional, otomatis dari judul)<input {...field("slug")} style={input} /></label>
            <label style={label}>Penulis<input {...field("author")} style={input} /></label>
            <label style={label}>Tahun<input type="number" value={novelForm.year} onChange={(e) => setNovelForm({ ...novelForm, year: Number(e.target.value) })} style={input} /></label>
            <label style={label}>Warna buku<input {...field("color")} style={input} placeholder="#8a5a44" /></label>
            <label style={label}>Tagline<input {...field("tagline")} style={input} /></label>
            <label style={label}>Nama file sampul (di /covers, opsional)<input {...field("cover")} style={input} placeholder="kopi-pukul-lima.svg" /></label>
            <label style={label}>Sinopsis<textarea {...field("synopsis")} rows={3} style={input} /></label>
            <label style={label}>Cerita di balik novel (markdown)<textarea {...field("body")} rows={10} style={input} /></label>
          </>
        ) : (
          <>
            <label style={label}>Judul<input {...field("title")} style={input} required /></label>
            <label style={label}>Slug (opsional)<input {...field("slug")} style={input} /></label>
            <label style={label}>Tanggal (YYYY-MM-DD)<input {...field("date")} style={input} /></label>
            <label style={label}>Kutipan singkat<input {...field("excerpt")} style={input} /></label>
            <label style={label}>Isi tulisan (markdown)<textarea {...field("body")} rows={12} style={input} /></label>
          </>
        )}
        <button className="button" style={{ marginTop: 24 }} disabled={saving}>
          {saving ? "Menyimpan…" : "Simpan & tampilkan di web"}
        </button>
      </form>

      {message && <p className="muted" style={{ marginTop: 14 }}>{message}</p>}

      <div style={{ marginTop: 48 }}>
        <h2 style={{ font: "500 20px Georgia", margin: 0 }}>{kind === "novel" ? "Novel terdaftar" : "Tulisan terdaftar"}</h2>
        <ul style={{ padding: 0, listStyle: "none" }}>
          {(kind === "novel" ? novels : daily).map((slug) => (
            <li key={slug} style={{ display: "flex", gap: 10, alignItems: "center", borderBottom: "1px solid var(--line)", padding: "8px 0" }}>
              <span style={{ flex: 1 }}>{slug}</span>
              <button onClick={() => loadForEdit(slug)}>Edit</button>
              <button onClick={() => remove(slug)}>Hapus</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

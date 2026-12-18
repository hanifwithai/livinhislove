"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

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

  const inputClasses =
    "w-full rounded-lg border border-line bg-paper text-ink px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1.5 focus:ring-rust transition-colors";
  const labelClasses = "block text-xs font-medium text-muted mb-1.5 uppercase tracking-wider";
  const btnKind =
    "px-4 py-2 rounded-lg text-sm font-medium transition-all border rounded-md hover:scale-[1.02] active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-rust";

  if (!token) {
    return (
      <section className="section" data-testid="admin-page">
        <div className="container max-w-md mx-auto">
          <div className="card mb-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-8 h-8 rounded-full border border-line flex items-center justify-center text-xs font-bold">A</span>
              <div>
                <h2 className="text-lg font-serif">Masuk ke Panel Admin</h2>
                <p className="text-xs text-muted">Ketikkan kata sandi admin untuk mengelola novel dan tulisan harian.</p>
              </div>
            </div>
            <form onSubmit={login} className="space-y-3" data-testid="admin-login">
              <label className={labelClasses}>
                Kata sandi admin
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  className={inputClasses}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <button className="button w-full" disabled={saving} data-testid="admin-login-button">
                {saving ? "Memproses…" : "Masuk →"}
              </button>
              {loginError && (
                <p className="text-xs text-rust bg-rust/10 rounded-lg p-2.5" role="alert">
                  {loginError}
                </p>
              )}
            </form>
          </div>
          <p className="text-center text-xs text-muted">
            Kembali ke{" "}
            <Link href="/" className="text-rust hover:underline font-medium">
              beranda
            </Link>
          </p>
        </div>
      </section>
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

  return (
    <section className="section" data-testid="admin-page">
      <div className="container">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <div className="lg:w-1/3 space-y-6">
            <div className="card">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 rounded-full border border-line flex items-center justify-center text-xs font-bold bg-ink text-paper">⚙</span>
                <h2 className="text-lg font-serif">Panel Admin</h2>
              </div>
              <p className="text-sm text-muted">Buat, ubah, atau hapus novel &amp; tulisan harian. Perubahan langsung tampil di web.</p>
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-ink">Tipe konten</h3>
                <div className="flex gap-1">
                  <button
                    onClick={() => setKind("novel")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${kind === "novel" ? "bg-ink text-paper border-ink" : "bg-paper text-ink border-line hover:bg-line"}`}
                  >
                    Novel
                  </button>
                  <button
                    onClick={() => setKind("tulisan")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${kind === "tulisan" ? "bg-ink text-paper border-ink" : "bg-paper text-ink border-line hover:bg-line"}`}
                  >
                    Tulisan Harian
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    kind === "novel" ? setNovelForm(novelDefaults) : setDailyForm(dailyDefaults);
                    setMessage("Form baru.");
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border border-line text-ink hover:bg-line transition-colors"
                >
                  <span>+</span> Baru
                </button>
                <button onClick={logout} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border border-line text-ink hover:bg-rust/10 hover:text-rust transition-colors">
                  Keluar
                </button>
              </div>
            </div>
          </div>

          <div className="lg:w-2/3 flex-1 space-y-6">
            <form onSubmit={save} className="space-y-4">
              {kind === "novel" ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClasses}>Judul</label>
                      <input {...field("title")} className={inputClasses} required />
                    </div>
                    <div>
                      <label className={labelClasses}>Penulis</label>
                      <input {...field("author")} className={inputClasses} />
                    </div>
                    <div>
                      <label className={labelClasses}>Tahun</label>
                      <input
                        type="number"
                        className={inputClasses}
                        value={novelForm.year}
                        onChange={(e) => setNovelForm({ ...novelForm, year: Number(e.target.value) })}
                      />
                    </div>
                    <div>
                      <label className={labelClasses}>Warna buku</label>
                      <input {...field("color")} className={inputClasses} placeholder="#8a5a44" />
                    </div>
                  </div>
                  <div>
                    <label className={labelClasses}>Slug (opsional, otomatis dari judul)</label>
                    <input {...field("slug")} className={inputClasses} placeholder="cerita-hari-ini" />
                  </div>
                  <div>
                    <label className={labelClasses}>Tagline</label>
                    <input {...field("tagline")} className={inputClasses} placeholder="Sebuah cerita tentang…" />
                  </div>
                  <div>
                    <label className={labelClasses}>Nama file sampul (di /covers, opsional)</label>
                    <input {...field("cover")} className={inputClasses} placeholder="kopi-pukul-lima.svg" />
                  </div>
                  <div>
                    <label className={labelClasses}>Sinopsis</label>
                    <textarea {...field("synopsis")} rows={3} className={`${inputClasses} resize-none`} />
                  </div>
                  <div>
                    <label className={labelClasses}>Cerita di balik novel (markdown)</label>
                    <textarea {...field("body")} rows={10} className={`${inputClasses} resize-none font-mono text-xs`} />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className={labelClasses}>Judul</label>
                    <input {...field("title")} className={inputClasses} required />
                  </div>
                  <div>
                    <label className={labelClasses}>Slug (opsional)</label>
                    <input {...field("slug")} className={inputClasses} placeholder="catatan-pagi" />
                  </div>
                  <div>
                    <label className={labelClasses}>Tanggal (YYYY-MM-DD)</label>
                    <input {...field("date")} className={inputClasses} type="date" />
                  </div>
                  <div>
                    <label className={labelClasses}>Kutipan singkat</label>
                    <input {...field("excerpt")} className={inputClasses} placeholder="Ringkasan satu kalimat…" />
                  </div>
                  <div>
                    <label className={labelClasses}>Isi tulisan (markdown)</label>
                    <textarea {...field("body")} rows={12} className={`${inputClasses} resize-none font-mono text-xs`} />
                  </div>
                </>
              )}
              <button className="button w-full md:w-auto" disabled={saving} data-testid="admin-save-button">
                {saving ? "Menyimpan…" : "Simpan &amp; tampilkan di web"}
              </button>
            </form>

            {message && (
              <div className="rounded-lg border border-line bg-paper-deep p-3.5 text-sm text-ink">
                {message}
              </div>
            )}

            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-ink">{kind === "novel" ? "Novel terdaftar" : "Tulisan terdaftar"}</h3>
              </div>
              <div className="overflow-hidden rounded-xl border border-line">
                <ul className="divide-y divide-line">
                  {(kind === "novel" ? novels : daily).map((slug) => (
                    <li key={slug} className="flex items-center justify-between px-4 py-3 text-sm transition-colors hover:bg-paper group">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-ink">{slug}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => loadForEdit(slug)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-line text-ink hover:bg-line transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => remove(slug)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-line text-ink hover:bg-rust/50 hover:text-rust transition-colors"
                        >
                          Hapus
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

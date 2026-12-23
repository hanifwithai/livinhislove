"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CorosAdminPanel from "@/components/CorosAdminPanel";
import ProjectGalleryPanel from "@/components/ProjectGalleryPanel";
import ProfileGalleryPanel from "@/components/ProfileGalleryPanel";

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
  coverFront: "",
  coverSpine: "",
  coverBack: "",
  body: "",
};
const dailyDefaults = {
  title: "",
  slug: "",
  date: new Date().toISOString().slice(0, 10),
  excerpt: "",
  body: "",
  photos: [] as string[],
  song: "",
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

  const [showPassword, setShowPassword] = useState(false);
  const [shownPassword, setShownPassword] = useState("");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [forgotPw, setForgotPw] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  const [forgotMode, setForgotMode] = useState(false);
  const [forgotNew, setForgotNew] = useState("");
  const [forgotConfirm, setForgotConfirm] = useState("");
  const [forgotKey, setForgotKey] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotMsg, setForgotMsg] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadingDailyPhoto, setUploadingDailyPhoto] = useState(false);
  const [uploadingDailySong, setUploadingDailySong] = useState(false);
  const [dailyPhotoError, setDailyPhotoError] = useState("");
  const [dailySongError, setDailySongError] = useState("");
  const [coverError, setCoverError] = useState("");
  const [uploadingFront, setUploadingFront] = useState(false);
  const [uploadingSpine, setUploadingSpine] = useState(false);
  const [uploadingBack, setUploadingBack] = useState(false);
  const [coverErrorFront, setCoverErrorFront] = useState("");
  const [coverErrorSpine, setCoverErrorSpine] = useState("");
  const [coverErrorBack, setCoverErrorBack] = useState("");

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

  async function revealPassword() {
    setPwError("");
    setPwMsg("");
    if (showPassword && shownPassword) {
      setShowPassword(false);
      return;
    }
    const res = await fetch("/api/admin/password", { headers: { "x-admin-token": token ?? "" } });
    const data = await res.json();
    if (!res.ok) {
      setPwError(data.error || "Gagal menampilkan password.");
      return;
    }
    setShownPassword(data.password);
    setShowPassword(true);
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError("");
    setPwMsg("");
    if (!forgotPw && newPw !== confirmPw) {
      setPwError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }
    setPwLoading(true);
    const res = await fetch("/api/admin/password", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": token ?? "" },
      body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw, forgot: forgotPw }),
    });
    const data = await res.json();
    setPwLoading(false);
    if (!res.ok) {
      setPwError(data.error || "Gagal reset kata sandi.");
      return;
    }
    sessionStorage.removeItem("admin-token");
    setToken(null);
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
    setForgotPw(false);
    setShowPassword(false);
    setShownPassword("");
    setPwMsg("Kata sandi berhasil direset. Masuk dengan kata sandi baru.");
  }

  async function uploadCover(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setCoverError("");
    setMessage("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "x-admin-token": token ?? "" },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload gagal");
      setNovelForm((prev) => ({ ...prev, cover: data.filename }));
      setMessage(`Sampul diunggah: ${data.filename}`);
    } catch (err) {
      setCoverError((err as Error).message || "Upload gagal");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function uploadCoverField(
    e: React.ChangeEvent<HTMLInputElement>,
    field: "coverFront" | "coverSpine" | "coverBack",
    setUploadingState: (v: boolean) => void,
    setErrorState: (v: string) => void
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingState(true);
    setErrorState("");
    setMessage("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "x-admin-token": token ?? "" },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload gagal");
      setNovelForm((prev) => ({ ...prev, [field]: data.filename }));
      setMessage(`Sampul ${field} diunggah: ${data.filename}`);
    } catch (err) {
      setErrorState((err as Error).message || "Upload gagal");
    } finally {
      setUploadingState(false);
      e.target.value = "";
    }
  }

  async function uploadDailyFile(
    e: React.ChangeEvent<HTMLInputElement>,
    field: "photo" | "song",
    accept: string,
    setUploadingState: (v: boolean) => void,
    setErrorState: (v: string) => void
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingState(true);
    setErrorState("");
    setMessage("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "x-admin-token": token ?? "" },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload gagal");
      const filename = data.results?.[0]?.filename ?? data.filename;
      if (field === "photo") {
        setDailyForm((prev) => ({ ...prev, photos: [...(prev.photos || []), filename] }));
      } else {
        setDailyForm((prev) => ({ ...prev, [field]: filename }));
      }
      setMessage(`File diunggah: ${filename}`);
    } catch (err) {
      setErrorState((err as Error).message || "Upload gagal");
    } finally {
      setUploadingState(false);
      e.target.value = "";
    }
  }
  async function forgotReset(e: React.FormEvent) {
    e.preventDefault();
    setForgotError("");
    setForgotMsg("");
    if (forgotNew !== forgotConfirm) {
      setForgotError("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    setForgotLoading(true);
    const res = await fetch("/api/admin/password/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recoveryKey: forgotKey, newPassword: forgotNew, confirm: forgotConfirm }),
    });
    const data = await res.json();
    setForgotLoading(false);
    if (!res.ok) {
      setForgotError(data.error || "Gagal reset.");
      return;
    }
    setForgotMsg("Kata sandi berhasil direset. Silakan masuk dengan kata sandi baru.");
    setForgotNew("");
    setForgotConfirm("");
    setForgotKey("");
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

            {!forgotMode ? (
              <button
                type="button"
                onClick={() => { setForgotMode(true); setForgotError(""); setForgotMsg(""); }}
                className="mt-3 w-full text-center text-xs text-rust hover:underline"
              >
                Lupa kata sandi?
              </button>
            ) : (
              <form onSubmit={forgotReset} className="mt-3 space-y-2 border-t border-line pt-3">
                <p className="text-xs text-muted">Reset kata sandi lupa. Butuh kunci recovery (ADMIN_RESET_KEY).</p>
                <label className={labelClasses}>
                  Kata sandi baru (min. 6 karakter)
                  <input type="password" required className={inputClasses} value={forgotNew} onChange={(e) => setForgotNew(e.target.value)} autoComplete="new-password" />
                </label>
                <label className={labelClasses}>
                  Konfirmasi kata sandi baru
                  <input type="password" required className={inputClasses} value={forgotConfirm} onChange={(e) => setForgotConfirm(e.target.value)} autoComplete="new-password" />
                </label>
                <label className={labelClasses}>
                  Kunci recovery (ADMIN_RESET_KEY)
                  <input type="text" required className={inputClasses} value={forgotKey} onChange={(e) => setForgotKey(e.target.value)} placeholder="Isi ADMIN_RESET_KEY" />
                </label>
                <button type="submit" disabled={forgotLoading} className="button w-full">
                  {forgotLoading ? "Memproses…" : "Reset kata sandi"}
                </button>
                {forgotError && <p className="text-xs text-rust bg-rust/10 rounded-lg p-2" role="alert">{forgotError}</p>}
                {forgotMsg && <p className="text-xs text-teal bg-teal/10 rounded-lg p-2">{forgotMsg}</p>}
                <button type="button" onClick={() => { setForgotMode(false); setForgotError(""); setForgotMsg(""); }} className="w-full text-center text-xs text-muted hover:underline">
                  Batal
                </button>
              </form>
            )}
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

            <CorosAdminPanel token={token} />

            <ProjectGalleryPanel token={token} />

            <ProfileGalleryPanel token={token} />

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

            <div className="card">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 rounded-full border border-line flex items-center justify-center text-xs font-bold">🔑</span>
                <h3 className="text-sm font-semibold text-ink">Kata Sandi</h3>
              </div>

              <div className="space-y-3">
                <div>
                  <button
                    onClick={revealPassword}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border border-line text-ink hover:bg-line transition-colors"
                  >
                    {showPassword && shownPassword ? "Sembunyikan password" : "Lihat password"}
                  </button>
                  {showPassword && (
                    <div className="mt-2 rounded-lg border border-line bg-paper p-2.5">
                      {shownPassword ? (
                        <code className="text-sm break-all select-all">{shownPassword}</code>
                      ) : (
                        <span className="text-xs text-muted">Memuat…</span>
                      )}
                    </div>
                  )}
                </div>

                <form onSubmit={resetPassword} className="space-y-2 pt-2 border-t border-line">
                  <p className="text-[11px] text-muted">Reset kata sandi untuk lupa kata sandi atau mengganti.</p>
                  {!forgotPw && (
                    <label className={labelClasses}>
                      Kata sandi saat ini
                      <input type="password" className={inputClasses} value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} autoComplete="current-password" />
                    </label>
                  )}
                  <label className={`${labelClasses} normal-case tracking-normal font-normal`}>
                    <span className="flex items-center gap-2 normal-case tracking-normal">
                      <input type="checkbox" checked={forgotPw} onChange={(e) => setForgotPw(e.target.checked)} />
                      Saya lupa kata sandi (lewati kata sandi saat ini)
                    </span>
                  </label>
                  <label className={labelClasses}>
                    Kata sandi baru (min. 6 karakter)
                    <input type="password" required minLength={6} className={inputClasses} value={newPw} onChange={(e) => setNewPw(e.target.value)} autoComplete="new-password" />
                  </label>
                  <label className={labelClasses}>
                    Konfirmasi kata sandi baru
                    <input type="password" required className={inputClasses} value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} autoComplete="new-password" />
                  </label>
                  <button type="submit" disabled={pwLoading} className="button w-full">
                    {pwLoading ? "Memproses…" : "Reset kata sandi"}
                  </button>
                  {pwError && <p className="text-xs text-rust bg-rust/10 rounded-lg p-2" role="alert">{pwError}</p>}
                  {pwMsg && <p className="text-xs text-teal bg-teal/10 rounded-lg p-2">{pwMsg}</p>}
                </form>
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
                    <label className={labelClasses}>Sampul novel</label>
                    <div className="flex flex-col sm:flex-row gap-3 items-start">
                      <div className="flex-1 w-full">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                          onChange={uploadCover}
                          disabled={uploading}
                          className="w-full text-xs text-muted file:mr-3 file:rounded-md file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-ink file:cursor-pointer disabled:opacity-60"
                          data-testid="novel-cover-input"
                        />
                        <p className="mt-1.5 text-[11px] text-muted">PNG/JPG/WebP/GIF/SVG, maksimal 5MB. Tersimpan otomatis di /covers.</p>
                        {uploading && <p className="mt-1.5 text-xs text-muted">Mengunggah…</p>}
                        {coverError && <p className="mt-1.5 text-xs text-rust">{coverError}</p>}
                      </div>
                      <div className="shrink-0">
                        {novelForm.cover ? (
                          <div className="relative">
                            <img src={`/covers/${novelForm.cover}`} alt="Pratinjau sampul" className="h-24 w-16 object-contain bg-paper-deep rounded-md border border-line" />
                            <button
                              type="button"
                              onClick={() => setNovelForm({ ...novelForm, cover: "" })}
                              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rust text-paper text-xs leading-none"
                              title="Hapus sampul"
                            >
                              ×
                            </button>
                          </div>
                        ) : (
                          <div className="h-24 w-16 rounded-md border border-dashed border-line flex items-center justify-center text-[10px] text-muted">Preview</div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className={labelClasses}>Sampul 3D (Depan, Punggung, Belakang)</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {[
                        { key: "coverFront" as const, label: "Sampul Depan", setUp: setUploadingFront, setErr: setCoverErrorFront, err: coverErrorFront, up: uploadingFront },
                        { key: "coverSpine" as const, label: "Sampul Punggung", setUp: setUploadingSpine, setErr: setCoverErrorSpine, err: coverErrorSpine, up: uploadingSpine },
                        { key: "coverBack" as const, label: "Sampul Belakang", setUp: setUploadingBack, setErr: setCoverErrorBack, err: coverErrorBack, up: uploadingBack },
                      ].map(({ key, label, setUp, setErr, err, up }) => (
                        <div key={key} className="flex flex-col gap-2 items-start">
                          <label className={labelClasses}>{label}</label>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                            onChange={(e) => uploadCoverField(e, key, setUp, setErr)}
                            disabled={up}
                            className="w-full text-xs text-muted file:mr-3 file:rounded-md file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-ink file:cursor-pointer disabled:opacity-60"
                          />
                          <p className="mt-1 text-[10px] text-muted">PNG/JPG/WebP/GIF/SVG, maks 5MB.</p>
                          {up && <p className="mt-1 text-xs text-muted">Mengunggah…</p>}
                          {err && <p className="mt-1 text-xs text-rust">{err}</p>}
                          <div className="mt-1.5">
                            {novelForm[key as keyof typeof novelForm] ? (
                              <div className="relative">
                                <img
                                  src={`/covers/${novelForm[key as keyof typeof novelForm]}`}
                                  alt={`Pratinjau ${label}`}
                                  className="h-16 w-11 object-contain bg-paper-deep rounded-md border border-line"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setNovelForm({ ...novelForm, [key]: "" })
                                  }
                                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rust text-paper text-xs leading-none"
                                  title={`Hapus ${label.toLowerCase()}`}
                                >
                                  ×
                                </button>
                              </div>
                            ) : (
                              <div className="h-16 w-11 rounded-md border border-dashed border-line flex items-center justify-center text-[9px] text-muted">
                                Preview
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="mt-1.5 text-[10px] text-muted">
                      Tiga sampul akan digabung menjadi buku 3D yang berputar 360° di halaman novel.
                    </p>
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
                     <label className={labelClasses}>Foto (opsional)</label>
                     <input
                       type="file"
                       accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                       onChange={(e) => uploadDailyFile(e, "photo", "image/*", setUploadingDailyPhoto, setDailyPhotoError)}
                       disabled={uploadingDailyPhoto}
                       className="w-full text-xs text-muted file:mr-3 file:rounded-md file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-ink file:cursor-pointer disabled:opacity-60"
                     />
                     {uploadingDailyPhoto && <p className="mt-1.5 text-xs text-muted">Mengunggah…</p>}
                     {dailyPhotoError && <p className="mt-1.5 text-xs text-rust">{dailyPhotoError}</p>}
                     {dailyForm.photos && dailyForm.photos.length > 0 && (
                       <div className="flex flex-wrap gap-2 mt-1.5">
                         {dailyForm.photos.map((p, i) => (
                           <div key={i} className="relative">
                             <img src={`/covers/${p}`} alt="" className="h-16 w-16 object-cover rounded border border-line" />
                             <button
                               type="button"
                               onClick={() => setDailyForm((prev) => ({ ...prev, photos: prev.photos.filter((_, idx) => idx !== i) }))}
                               className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rust text-paper text-xs leading-none"
                             >
                               ×
                             </button>
                           </div>
                         ))}
                       </div>
                     )}
                   </div>
                   <div>
                     <label className={labelClasses}>Lagu pengantar (opsional)</label>
                     <input
                       type="file"
                       accept="audio/*"
                       onChange={(e) => uploadDailyFile(e, "song", "audio/*", setUploadingDailySong, setDailySongError)}
                       disabled={uploadingDailySong}
                       className="w-full text-xs text-muted file:mr-3 file:rounded-md file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-ink file:cursor-pointer disabled:opacity-60"
                     />
                     {uploadingDailySong && <p className="mt-1.5 text-xs text-muted">Mengunggah…</p>}
                     {dailySongError && <p className="mt-1.5 text-xs text-rust">{dailySongError}</p>}
                     {dailyForm.song && <p className="mt-1.5 text-xs text-muted">Tersimpan: {dailyForm.song}</p>}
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

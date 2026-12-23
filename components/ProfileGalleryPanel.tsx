"use client";

import { useEffect, useState } from "react";

const inputClasses = "w-full rounded-lg border border-line bg-paper text-ink px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1.5 focus:ring-rust transition-colors";
const labelClasses = "block text-xs font-medium text-muted mb-1.5 uppercase tracking-wider";

export default function ProfileGalleryPanel({ token }: { token: string }) {
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/gallery", { headers: { "x-admin-token": token ?? "" } })
      .then(async (r) => { if (!r.ok) throw new Error((await r.json()).error); return r.json(); })
      .then((d) => setImages(d.images ?? []))
      .catch((e) => setErr(e.message || "Gagal memuat galeri"));
  }, [token]);

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", headers: { "x-admin-token": token ?? "" }, body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload gagal");
      const filename = data.results?.[0]?.filename ?? data.filename;
      setImages((prev) => [...prev, filename]);
    } catch (err) { setErr((err as Error).message); }
    finally { setUploading(false); e.target.value = ""; }
  }

  async function save() {
    setSaving(true);
    setMsg("");
    setErr("");
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": token ?? "" },
        body: JSON.stringify({ images }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg("Galeri profil tersimpan.");
    } catch (e) { setErr((e as Error).message); }
    finally { setSaving(false); }
  }

  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-ink mb-3">Galeri Profil (3D)</h3>
      <input type="file" accept="image/*" onChange={upload} disabled={uploading} className="w-full text-xs text-muted file:mr-3 file:rounded-md file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-ink file:cursor-pointer disabled:opacity-60" />
      {uploading && <p className="mt-1.5 text-xs text-muted">Mengunggah…</p>}
      {err && <p className="mt-1.5 text-xs text-rust">{err}</p>}
      {msg && <p className="mt-1.5 text-xs text-teal">{msg}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {images.map((img, i) => (
          <div key={i} className="relative">
            <img src={`/covers/${img}`} alt="" className="h-12 w-12 object-cover rounded border border-line" />
            <button type="button" onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))} className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rust text-paper text-xs leading-none">×</button>
          </div>
        ))}
      </div>
      <button onClick={save} disabled={saving} className="button mt-3 w-full">{saving ? "Menyimpan…" : "Simpan galeri"}</button>
    </div>
  );
}
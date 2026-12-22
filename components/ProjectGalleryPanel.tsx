"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { imageUrl } from "@/lib/storage";

type ProjectImage = {
  src: string;
  thumb?: string;
  alt?: string;
};

type ProjectBooklet = {
  id: string;
  title: string;
  author: string;
  color: string;
  thickness?: number;
  gallery: ProjectImage[];
};

type ProjectsData = {
  booklets: Record<string, ProjectBooklet>;
};

const inputClasses =
  "w-full rounded-lg border border-line bg-paper text-ink px-3.5 py-2.5 text-sm focus:outline-none focus:ring-1.5 focus:ring-rust transition-colors";
const labelClasses = "block text-xs font-medium text-muted mb-1.5 uppercase tracking-wider";
const btnKind =
  "px-4 py-2 rounded-lg text-sm font-medium transition-all border rounded-md hover:scale-[1.02] active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-rust";

export default function ProjectGalleryPanel({ token }: { token: string }) {
  const [data, setData] = useState<ProjectsData | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [gallery, setGallery] = useState<ProjectImage[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [uploading, setUploading] = useState(false);
  const [newSrc, setNewSrc] = useState("");
  const [newThumb, setNewThumb] = useState("");
  const [newAlt, setNewAlt] = useState("");

  const booklets = useMemo(() => (data ? Object.values(data.booklets) : []), [data]);

  useEffect(() => {
    fetch("/api/admin/project-gallery", { cache: "no-store", headers: { "x-admin-token": token ?? "" } })
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json()).error ?? "Gagal memuat galeri project");
        return r.json();
      })
      .then((d) => setData(d as ProjectsData))
      .catch((e) => setErr(e.message || "Gagal memuat galeri project"));
  }, [token]);

  useEffect(() => {
    if (!data || !selectedId) return;
    setGallery([...(data.booklets[selectedId]?.gallery ?? [])]);
    setDirty(false);
  }, [data, selectedId]);

  const selectBooklet = (id: string) => {
    setErr("");
    setMsg("");
    setSelectedId(id);
  };

  const addImage = () => {
    if (!newSrc.trim()) return;
    const img: ProjectImage = {
      src: newSrc.trim(),
      ...(newThumb.trim() ? { thumb: newThumb.trim() } : {}),
      ...(newAlt.trim() ? { alt: newAlt.trim() } : {}),
    };
    setGallery((prev) => [...prev, img]);
    setNewSrc("");
    setNewThumb("");
    setNewAlt("");
    setDirty(true);
    setMsg("");
  };

  const removeImage = (index: number) => {
    setGallery((prev) => prev.filter((_, i) => i !== index));
    setDirty(true);
  };

  const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      for (const file of Array.from(files)) {
        fd.append("file", file);
      }
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "x-admin-token": token ?? "" },
        body: fd,
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Upload gagal");
      const results: Array<{ filename: string; url: string }> = d.results ?? [];
      for (const r of results) {
        setGallery((prev) => [
          ...prev,
          { src: r.url, alt: r.filename },
        ]);
      }
      setMsg(`${results.length} gambar diunggah.`);
      if (d.errors && d.errors.length > 0) {
        setErr((prev) => (prev ? prev + "; " : "") + d.errors.join("; "));
      }
    } catch (err2) {
      setErr((err2 as Error).message || "Upload gagal");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const saveGallery = async () => {
    if (!selectedId || !data) return;
    setSaving(true);
    setErr("");
    setMsg("");
    try {
      const res = await fetch("/api/admin/project-gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": token ?? "" },
        body: JSON.stringify({ bookletId: selectedId, gallery }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Gagal menyimpan galeri");
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          booklets: { ...prev.booklets, [selectedId]: { ...prev.booklets[selectedId], gallery } },
        };
      });
      setDirty(false);
      setMsg(`Galeri tersimpan: ${d.count} gambar.`);
    } catch (err2) {
      setErr((err2 as Error).message || "Gagal menyimpan galeri");
    } finally {
      setSaving(false);
    }
  };

  if (!token) return null;
  if (!data) return <p className="text-xs text-muted">Memuat daftar booklet…</p>;
  if (booklets.length === 0) return <p className="text-xs text-muted">Belum ada booklet project.</p>;

  const current = data.booklets[selectedId ?? ""];

  return (
    <div className="card mb-6" data-testid="project-gallery-panel">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full border border-line flex items-center justify-center text-xs font-bold">🖼</span>
          <div>
            <h3 className="text-sm font-semibold text-ink">Galeri Project (Booklet)</h3>
            <p className="text-[11px] text-muted">
              Kelola gambar galeri per booklet. Gambar diunggah ke /covers dan disimpan ke {".data/projects.json"}.
            </p>
          </div>
        </div>
        {saving ? (
          <button disabled className="px-3 py-1.5 rounded-lg text-xs font-medium border border-line text-ink disabled:opacity-60">
            Menyimpan…
          </button>
        ) : (
          <button
            onClick={saveGallery}
            disabled={!dirty}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${dirty ? "bg-ink text-paper border-ink" : "bg-paper text-ink border-line hover:bg-line"}`}
          >
            Simpan Galeri
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label className={labelClasses}>Pilih booklet</label>
          <select
            value={selectedId ?? ""}
            onChange={(e) => selectBooklet(e.target.value)}
            className={inputClasses}
            disabled={saving}
          >
            {booklets.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title} · {b.author}
              </option>
            ))}
          </select>
          {selectedId && current && (
            <p className="mt-1 text-[11px] text-muted">
              {current.title} · gambar galeri saat ini: {current.gallery.length}
            </p>
          )}
        </div>

        {selectedId ? (
          <>
            <div className="space-y-2">
              <label className={labelClasses}>Gambar galeri</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[400px] overflow-y-auto p-2 rounded-lg border border-line bg-paper-deep">
                {gallery.length === 0 ? (
                  <p className="col-span-full text-xs text-muted text-center">Belum ada gambar. Unggah atau masukkan URL di bawah.</p>
                ) : (
                  gallery.map((img, i) => (
                    <div key={i} className="relative group">
                      <img
                        src={imageUrl(img.src)}
                        alt={img.alt ?? ""}
                        className="w-full h-24 object-cover rounded-md border border-line bg-paper"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rust text-paper text-xs leading-none"
                        title="Hapus gambar"
                      >
                        ×
                      </button>
                      <p className="mt-1 text-[10px] text-muted truncate">{img.alt ?? img.src}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-line">
              <label className={labelClasses}>Tambah gambar</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                <div className="relative">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                      multiple
                      onChange={uploadImage}
                      disabled={uploading}
                      className="w-full text-xs text-muted file:mr-3 file:rounded-md file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-ink file:cursor-pointer disabled:opacity-60"
                    />
                  {uploading && <p className="mt-1 text-xs text-muted">Mengunggah…</p>}
                </div>
                <div>
                  <label className={labelClasses}>URL gambar</label>
                  <input
                    type="text"
                    placeholder="https://… atau nama file di /covers"
                    value={newSrc}
                    onChange={(e) => setNewSrc(e.target.value)}
                    className={inputClasses}
                  />
                </div>
                <div>
                  <label className={labelClasses}>URL thumbnail (opsional)</label>
                  <input
                    type="text"
                    placeholder="thumbnail"
                    value={newThumb}
                    onChange={(e) => setNewThumb(e.target.value)}
                    className={inputClasses}
                  />
                </div>
                <div>
                  <label className={labelClasses}>Alt teks (opsional)</label>
                  <input
                    type="text"
                    placeholder="deskripsi gambar"
                    value={newAlt}
                    onChange={(e) => setNewAlt(e.target.value)}
                    className={inputClasses}
                  />
                </div>
                <button onClick={addImage} className={btnKind} bg-ink text-paper border-ink>
                  Tambah
                </button>
              </div>
              {msg && <p className="mt-1 text-[11px] text-teal">{msg}</p>}
              {err && <p className="mt-1 text-[11px] text-rust">{err}</p>}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

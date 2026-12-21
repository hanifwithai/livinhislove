"use client";

import { useCallback, useState } from "react";
import Bookshelf, { type BookshelfBook } from "@/components/ui/beui-bookshelf";
import MorphGallery from "@/components/ui/morph-gallery";
import StreetBookletGallery from "@/components/StreetBookletGallery";
import type { ProjectBooklet } from "@/lib/projects";

type Mode = "shelf" | "gallery";

export default function ProjectShelf({
  booklets,
}: {
  booklets: Record<string, ProjectBooklet>;
}) {
  const [mode, setMode] = useState<Mode>("shelf");
  const [activeId, setActiveId] = useState<string | null>(null);

  const books: BookshelfBook[] = Object.values(booklets).map((b) => ({
    id: b.id,
    title: b.title,
    author: b.author,
    color: b.color,
    thickness: b.thickness,
    coverImage: undefined,
  }));

  const currentBook = booklets[activeId ?? ""];
  const galleryItems = currentBook?.gallery ?? [];
  const useImagePlayer = currentBook?.template === "image-player";

  const handleValueChange = useCallback(
    (id: string | null) => {
      if (id === null) {
        if (activeId) setMode("gallery");
      } else {
        setMode("shelf");
        setActiveId(id);
      }
    },
    [activeId]
  );

  const backToShelf = () => setMode("shelf");

  if (mode === "gallery") {
    return (
      <section className="project-gallery">
        <div className="project-gallery__head">
          <button onClick={backToShelf} className="inline-flex items-center gap-2 text-xs font-semibold text-rust hover:text-rust/80">
            ← Kembali ke rak buku
          </button>
          <div className="project-gallery__title">
            <p className="eyebrow">Galeri</p>
            <h2>{currentBook?.title ?? ""}</h2>
          </div>
        </div>
        <div className="project-gallery__stage">
          {!currentBook || galleryItems.length === 0 ? (
            <p className="muted project-gallery__empty">
              Belum ada gambar galeri untuk booklet ini. Tambahkan melalui Panel Admin.
            </p>
          ) : useImagePlayer ? (
            <StreetBookletGallery images={galleryItems} title={currentBook.title} />
          ) : (
            <MorphGallery
              items={galleryItems.map((g) => ({
                src: g.src,
                thumb: g.thumb ?? g.src,
                alt: g.alt ?? currentBook.title,
              }))}
              height="70svh"
              duration={1200}
              noiseScale={3.5}
              edge={0.15}
              drift={0.5}
              loop
              autoplay={0}
              arrows
              thumbnails
              className="w-full"
            />
          )}
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="sec-head">
        <div>
          <p className="eyebrow">Project</p>
          <h2>Karya &amp; proyek</h2>
        </div>
      </div>
      <p className="muted">
        Rak buku karya &amp; proyek. Klik sekali sebuah buku untuk membuka sampulnya, klik sekali lagi
        untuk membuka galeri fotonya. Gambar galeri dapat diperbarui melalui Panel Admin.
      </p>
      <Bookshelf
        books={books}
        value={activeId ?? undefined}
        sound={false}
        height={320}
        onValueChange={handleValueChange}
        className="w-full mt-8"
      />
    </section>
  );
}
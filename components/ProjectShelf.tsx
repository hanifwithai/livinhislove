"use client";

import { useCallback, useState } from "react";
import Bookshelf, { type BookshelfBook } from "@/components/ui/beui-bookshelf";
import MorphGallery from "@/components/ui/morph-gallery";
import StreetBookletGallery from "@/components/StreetBookletGallery";
import CoverflowCarousel from "@/components/ui/coverflow-carousel";
import type { ProjectBooklet } from "@/lib/projects";

type Mode = "shelf" | "cover" | "gallery";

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
    coverImage: b.coverImage ?? b.gallery[0]?.thumb ?? b.gallery[0]?.src,
  }));

  const currentBook = booklets[activeId ?? ""];
  const galleryItems = currentBook?.gallery ?? [];
  const useImagePlayer = currentBook?.template === "image-player";

  const handleValueChange = useCallback(
    (id: string | null) => {
      if (id === null) {
        // Klik pada buku yang sedang terbuka -> tutup kembali ke rak.
        setMode("shelf");
        setActiveId(null);
      } else {
        // Buka booklet: tampilkan sampulnya terlebih dahulu.
        setMode("cover");
        setActiveId(id);
      }
    },
    [activeId]
  );

  const backToShelf = () => setMode("shelf");

  const handleBackToCover = () => setMode("cover");

  const handleOpenGallery = () => {
    if (activeId) setMode("gallery");
  };

  if (mode === "cover") {
    return (
      <section className="project-cover" data-testid="project-cover">
        <div className="project-cover__bar">
          <button
            onClick={backToShelf}
            className="inline-flex items-center gap-2 text-xs font-semibold text-rust hover:text-rust/80"
          >
            ← Kembali ke rak buku
          </button>
          <span className="project-cover__bar-label">Cover booklet</span>
        </div>
        <div className="project-cover__stage">
          <div className="project-cover__book" style={{ backgroundColor: currentBook?.color }}>
            {currentBook?.coverImage ? (
              <img
                src={currentBook.coverImage}
                alt={currentBook.title}
                className="project-cover__photo"
              />
            ) : null}
            <span className="project-cover__spine" style={{ backgroundColor: currentBook?.color }} />
            <span className="project-cover__text">
              <span className="project-cover__kicker">{currentBook?.author ?? "Booklet"}</span>
              <strong className="project-cover__title">{currentBook?.title}</strong>
              <span className="project-cover__meta">
                {galleryItems.length > 0
                  ? `${galleryItems.length} foto dalam galeri`
                  : "Belum ada foto galeri"}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={handleOpenGallery}
            disabled={galleryItems.length === 0}
            className="project-cover__open"
          >
            {galleryItems.length > 0 ? "Buka template galeri →" : "Galeri belum tersedia"}
          </button>
          {galleryItems.length === 0 && (
            <p className="muted project-gallery__empty">
              Belum ada gambar galeri untuk booklet ini. Tambahkan melalui Panel Admin.
            </p>
          )}
        </div>
      </section>
    );
  }

  if (mode === "gallery") {
    return (
      <section className="project-gallery">
        <div className="project-gallery__head">
          <button onClick={handleBackToCover} className="inline-flex items-center gap-2 text-xs font-semibold text-rust hover:text-rust/80">
            ← Kembali ke sampul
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
          ) : currentBook?.template === "coverflow" ? (
            <CoverflowCarousel
              items={galleryItems.map((g) => ({
                id: g.alt ?? g.src,
                image: g.src,
                alt: g.alt ?? currentBook.title,
              }))}
              loop
              autoplay
              autoplayDelay={4000}
              className="w-full"
            />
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
          <h2>Perjalanan Penulis with His Lens</h2>
        </div>
      </div>
      <p className="muted">
        Rak buku hasil perjalanan Penulis with His Lens. Klik tiap Booklet untuk membuka foto dan gambar yang menjadi bagian dari perjalanan Penulis.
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
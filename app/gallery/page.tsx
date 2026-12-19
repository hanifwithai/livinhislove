import Link from "next/link";

export default function Gallery() {
  return (
    <main className="page-wide" data-testid="gallery-page">
      <section className="section">
        <div className="container">
          <p className="eyebrow">Ruang visual</p>
          <h1 className="detail-title">Gallery</h1>
          <p className="muted mt-2">Kumpulan visual dan karya dari berbagai proyek.</p>
        </div>
      </section>
    </main>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <main data-testid="not-found-page" className="flex-1 flex items-center justify-center">
      <section className="container max-w-md mx-auto text-center py-16">
        <div className="text-5xl font-serif text-rust mb-6">✳</div>
        <p className="eyebrow justify-center">Tidak ditemukan</p>
        <h1 className="text-4xl font-serif mb-4">Halaman tidak ditemukan</h1>
        <p className="muted mb-8">Hal yang Anda cari tidak ada. Mungkin sudah dihapus atau diubah.</p>
        <Link href="/" className="button">Kembali ke dashboard</Link>
      </section>
    </main>
  );
}

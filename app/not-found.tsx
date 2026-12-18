import Link from "next/link";

export default function NotFound() {
  return (
    <main data-testid="not-found-page">
      <h1>Halaman tidak ditemukan</h1>
      <p><Link href="/">Kembali ke dashboard</Link></p>
    </main>
  );
}

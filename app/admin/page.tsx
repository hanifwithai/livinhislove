import Link from "next/link";
import AdminPanel from "@/components/AdminPanel";
import { getNovels, getDaily } from "@/lib/content.server";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  const novels = getNovels().map((n) => n.slug);
  const daily = getDaily().map((p) => p.slug);
  return (
    <main className="reading" data-testid="admin-page">
      <p className="eyebrow">Backend</p>
      <h1>Panel Admin</h1>
      <p className="muted">
        Buat, ubah, atau hapus novel &amp; tulisan. Perubahan langsung tampil di web.{" "}
        <Link href="/">Lihat beranda →</Link>
      </p>
      <AdminPanel novels={novels} daily={daily} />
    </main>
  );
}

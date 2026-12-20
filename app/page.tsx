import Link from "next/link";
import NovelCard from "@/components/NovelCard";
import DailyList from "@/components/DailyList";
import { getDaily, getNovels } from "@/lib/content.server";
import NewsletterForm from "@/components/NewsletterForm";
import OrbitHero from "@/components/ui/orbit-cards-hero";

export default function Dashboard() {
  const novels = getNovels();
  const daily = getDaily().slice(0, 5);

  return (
    <main data-testid="home-page">
      <section className="hero-embed">
        <OrbitHero
          brand="NAURA"
          titleLine1="Cerita yang"
          titleLine2="tinggal lebih lama."
          subtitle="Ruang kecil untuk novel, catatan harian, dan percakapan yang belum selesai."
          primaryCta="Jelajahi novel"
          secondaryCta="Tonton video"
          image="/profile.jpg"
          imageAlt="Cover Daftar Ibu yang Hebat"
        />
      </section>

      <section>
        <div className="sec-head" data-testid="featured-novels-section">
          <h2>Novel terbit</h2>
          <Link href="/novel">Lihat semua →</Link>
        </div>
        <div className="shelf">
          {novels.map((n) => (
            <NovelCard key={n.slug} novel={n} />
          ))}
        </div>
      </section>

      <section>
        <div className="sec-head" data-testid="latest-writing-section">
          <h2>Tulisan terbaru</h2>
          <Link href="/tulisan">Semua tulisan →</Link>
        </div>
        <DailyList posts={daily} />
      </section>
      <section className="newsletter-card" data-testid="newsletter-card">
        <div><p className="eyebrow">Surat kecil, sesekali</p><h2>Temani halaman<br /><em>berikutnya.</em></h2></div>
        <div><p className="muted">Dapatkan catatan baru dan kabar tentang karya yang sedang tumbuh.</p><NewsletterForm /></div>
      </section>

      <audio autoPlay loop className="fixed bottom-4 right-4 z-50">
        <source src="/Rahman%20Ya%20Rahman%20-%20Relaxing%20Version%20-%20Salahuddin%20Sakib.mp3" type="audio/mpeg" />
      </audio>
    </main>
  );
}

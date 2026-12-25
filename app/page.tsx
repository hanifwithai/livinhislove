import Link from "next/link";
import NovelCard from "@/components/NovelCard";
import DailyList from "@/components/DailyList";
import { getDailyLive, getNovelsLive } from "@/lib/content.server";
import NewsletterForm from "@/components/NewsletterForm";
import TokyoSkylineHero from "@/components/ui/sunset-skyline-hero";
import BackgroundAudio from "@/components/AudioPlayer";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const novels = await getNovelsLive();
  const daily = (await getDailyLive()).slice(0, 5);

  return (
    <main data-testid="home-page" className="home-page">
      <BackgroundAudio />
      <section className="hero-embed">
        <TokyoSkylineHero
          title="あなたは、今から永遠に敬愛し続ける人物です。"
          scrollHint="SCROLL"
          brandMark="ナウラ"
          navItems={[]}
          signature={{ name: "AksaraKasih", url: "/" }}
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
    </main>
  );
}

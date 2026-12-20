import Link from "next/link";
import { notFound } from "next/navigation";
import ReadingMode from "@/components/ReadingMode";
import NovelDetailBook from "@/components/NovelDetailBook";
import { getNovel } from "@/lib/content.server";

export default async function NovelDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const novel = getNovel(slug);
  if (!novel) notFound();

  const showPricing = novel.slug === "daftar-ibu-yang-hebat";

  return (
    <main className="page-wide" data-testid="novel-detail-page">
      <section className="section">
        <div className="container">
          <div className="grid lg:grid-cols-[1fr_1fr] gap-8 items-center mb-12">
            <NovelDetailBook
              slug={novel.slug}
              title={novel.title}
              author={novel.author}
              color={novel.color}
              tagline={novel.tagline}
              orderUrl={novel.orderUrl}
              price={novel.price}
              cover={novel.cover}
              coverFront={novel.coverFront}
              coverSpine={novel.coverSpine}
              coverBack={novel.coverBack}
              coverSize={novel.coverSize}
              coverTerms={novel.coverTerms}
              showPricing={showPricing}
            />
            <div>
              <p className="eyebrow">{novel.year || "Terbit"}</p>
              <h1 className="detail-title">{novel.title}</h1>
              <p className="muted mt-2">oleh {novel.author}</p>
              {novel.tagline && <p className="mt-3 font-serif italic text-lg text-rust">{novel.tagline}</p>}
              {novel.synopsis && <p className="mt-5 text-ink leading-relaxed">{novel.synopsis}</p>}
            </div>
          </div>
        </div>
      </section>

      {novel.html.trim() && (
        <section className="story-full" data-testid="story-section">
          <div className="story-full-inner">
            <ReadingMode>
              <h2 className="story-title">Cerita di balik novel</h2>
              <article className="prose" dangerouslySetInnerHTML={{ __html: novel.html }} />
            </ReadingMode>
          </div>
        </section>
      )}

      <div className="container">
        <Link href="/novel" className="button-outline my-16">← Kembali ke rak buku</Link>
      </div>

      {slug === "daftar-ibu-yang-hebat" && (
        <audio autoPlay loop className="fixed bottom-4 right-4 z-50">
          <source src="/Audio/Koi%20no%20Tsuzuki%20-%20%E8%88%9F%E6%B4%A5%E7%9C%9F%E7%BF%94.mp3" type="audio/mpeg" />
        </audio>
      )}
    </main>
  );
}

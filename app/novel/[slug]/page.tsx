import Link from "next/link";
import { notFound } from "next/navigation";
import Book3D from "@/components/Book3D";
import { getNovel, getNovels } from "@/lib/content";
import ReadingMode from "@/components/ReadingMode";

export function generateStaticParams() {
  return getNovels().map((n) => ({ slug: n.slug }));
}

export default async function NovelDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const novel = getNovel(slug);
  if (!novel) notFound();

  return (
    <main className="reading" data-testid="novel-detail-page">
      <section className="section">
        <div className="container">
          <div className="grid lg:grid-cols-[1fr_1fr] gap-8 items-center mb-12">
            <div className="flex items-center justify-center">
              <Book3D size="lg" title={novel.title} author={novel.author} color={novel.color} cover={novel.cover} />
            </div>
            <div>
              <p className="eyebrow">{novel.year || "Terbit"}</p>
              <h1>{novel.title}</h1>
              <p className="muted mt-2">oleh {novel.author}</p>
              {novel.tagline && <p className="mt-3 font-serif italic text-lg text-rust">{novel.tagline}</p>}
              {novel.synopsis && <p className="mt-5 text-ink leading-relaxed">{novel.synopsis}</p>}
            </div>
          </div>

          {novel.html.trim() && (
            <section className="story" data-testid="story-section">
              <div className="prose-head border-t border-line pt-12">
                <h2 className="text-2xl font-serif mb-8">Cerita di balik novel</h2>
                <ReadingMode><article className="prose" dangerouslySetInnerHTML={{ __html: novel.html }} /></ReadingMode>
              </div>
            </section>
          )}
        </div>
      </section>

      <div className="container">
        <Link href="/novel" className="button-outline mb-16">← Kembali ke rak buku</Link>
      </div>
    </main>
  );
}

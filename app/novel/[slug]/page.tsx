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
      <div className="detail">
        <Book3D size="lg" title={novel.title} author={novel.author} color={novel.color} cover={novel.cover} />
        <div>
          <p className="eyebrow">{novel.year || "Terbit"}</p>
          <h1>{novel.title}</h1>
          <p className="muted">oleh {novel.author}</p>
          {novel.tagline && <p><em>{novel.tagline}</em></p>}
          {novel.synopsis && <p className="synopsis">{novel.synopsis}</p>}
        </div>
      </div>

      {novel.html.trim() && (
        <section className="story" data-testid="story-section">
          <h2>Cerita di balik novel</h2>
          <ReadingMode><article className="prose" dangerouslySetInnerHTML={{ __html: novel.html }} /></ReadingMode>
        </section>
      )}

      <p style={{ marginTop: 48 }}><Link href="/novel">← Kembali ke rak buku</Link></p>
    </main>
  );
}

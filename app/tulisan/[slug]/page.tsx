import Link from "next/link";
import { notFound } from "next/navigation";
import { getDaily, getDailyPostLive } from "@/lib/content.server";
import ReadingMode from "@/components/ReadingMode";
import TulisanBacksound from "@/components/TulisanBacksound";
import IntroSongPlayer from "@/components/IntroSongPlayer";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return getDaily().map((p) => ({ slug: p.slug }));
}

export default async function DailyDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getDailyPostLive(slug);
  if (!post) notFound();

  return (
    <main className="reading writing" data-testid="writing-detail-page">
      {/* Mungkin tetap mengiringi selama user membaca tulisan di section ini. */}
      <TulisanBacksound src="/Audio/Mungkin.mp3" />
      <section className="section">
        <div className="container">
          <p className="muted text-xs uppercase tracking-wider mb-3">{post.date}</p>
          <h1>{post.title}</h1>
          {post.song && <IntroSongPlayer src={`/covers/${post.song}`} />}
          <div className="mt-10">
            <ReadingMode><article className="prose" dangerouslySetInnerHTML={{ __html: post.html }} /></ReadingMode>
          </div>
          {post.photos && post.photos.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-3">
              {post.photos.map((p, i) => (
                <img key={i} src={`/covers/${p}`} alt="" className="max-w-full rounded-lg border border-line" />
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="container">
        <Link href="/tulisan" className="button-outline mb-16">← Kembali ke tulisan harian</Link>
      </div>
    </main>
  );
}
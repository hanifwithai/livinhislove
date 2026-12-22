import Link from "next/link";
import { notFound } from "next/navigation";
import { getDaily, getDailyPostLive } from "@/lib/content.server";
import ReadingMode from "@/components/ReadingMode";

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
      <section className="section">
        <div className="container">
          <p className="muted text-xs uppercase tracking-wider mb-3">{post.date}</p>
          <h1>{post.title}</h1>
          <div className="mt-10">
            <ReadingMode><article className="prose" dangerouslySetInnerHTML={{ __html: post.html }} /></ReadingMode>
          </div>
        </div>
      </section>

      <div className="container">
        <Link href="/tulisan" className="button-outline mb-16">← Kembali ke tulisan harian</Link>
      </div>
    </main>
  );
}
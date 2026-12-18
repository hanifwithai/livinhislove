import Link from "next/link";
import { notFound } from "next/navigation";
import { getDaily, getDailyPost } from "@/lib/content";
import ReadingMode from "@/components/ReadingMode";

export function generateStaticParams() {
  return getDaily().map((p) => ({ slug: p.slug }));
}

export default async function DailyDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getDailyPost(slug);
  if (!post) notFound();

  return (
    <main className="reading" data-testid="writing-detail-page">
      <p className="muted">{post.date}</p>
      <h1>{post.title}</h1>
      <ReadingMode><article className="prose" dangerouslySetInnerHTML={{ __html: post.html }} /></ReadingMode>
      <p style={{ marginTop: 48 }}><Link href="/tulisan">← Kembali ke tulisan harian</Link></p>
    </main>
  );
}

import Link from "next/link";
import Book3D from "@/components/Book3D";
import type { Novel } from "@/lib/content";

export default function NovelCard({ novel }: { novel: Novel }) {
  return (
    <article className="shelf-item" data-testid={`novel-card-${novel.slug}`}>
      <Link href={`/novel/${novel.slug}`} className="shelf-item-link">
        <Book3D title={novel.title} author={novel.author} color={novel.color} cover={novel.cover} />
        <h3 data-testid={`novel-title-${novel.slug}`}>{novel.title}</h3>
        <p className="muted">
          {novel.year || ""} {novel.year ? "·" : ""} {novel.author}
        </p>
      </Link>
    </article>
  );
}

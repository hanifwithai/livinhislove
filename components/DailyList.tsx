import Link from "next/link";
import type { DailyPost } from "@/lib/content";

export default function DailyList({ posts }: { posts: DailyPost[] }) {
  if (posts.length === 0) return <p className="muted" data-testid="writing-empty-state">Belum ada tulisan.</p>;
  return (
    <ul className="list">
      {posts.map((p) => (
        <li key={p.slug} data-testid={`writing-row-${p.slug}`}>
          <div className="muted">{p.date}</div>
          <Link href={`/tulisan/${p.slug}`} data-testid={`writing-link-${p.slug}`}>{p.title}</Link>
          {p.excerpt && <p className="muted">{p.excerpt}</p>}
        </li>
      ))}
    </ul>
  );
}

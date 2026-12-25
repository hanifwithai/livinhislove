"use client";

import Link from "next/link";
import Book3D from "@/components/Book3D";
import { getBacksoundControl, type BacksoundControl } from "@/components/TulisanBacksound";
import type { Novel } from "@/lib/content";

const NOVEL_BACKSOUND = "/Audio/Muara.mp3";

export default function NovelCard({ novel }: { novel: Novel }) {
  const activateBacksound = () => {
    // CTA membuka novel: pastikan backsound Muara tetap mengiringi, lalu lanjut ke halaman novel.
    const control: BacksoundControl | undefined = getBacksoundControl(NOVEL_BACKSOUND);
    control?.unmute();
    control?.ensurePlaying();
  };

  return (
    <article className="shelf-item" data-testid={`novel-card-${novel.slug}`}>
      <Link
        href={`/novel/${novel.slug}`}
        className="shelf-item-link"
        onClick={activateBacksound}
        onPointerDown={activateBacksound}
      >
        <Book3D title={novel.title} author={novel.author} color={novel.color} cover={novel.cover} />
        <h3 data-testid={`novel-title-${novel.slug}`}>{novel.title}</h3>
        <p className="muted">
          {novel.year || ""} {novel.year ? "·" : ""} {novel.author}
        </p>
        <span className="novel-open-cta" data-testid={`novel-cta-${novel.slug}`}>
          Buka novel <span aria-hidden="true">→</span>
        </span>
      </Link>
    </article>
  );
}

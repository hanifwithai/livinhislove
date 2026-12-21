"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import Book3D from "@/components/Book3D";
import { Book360Stage } from "@/components/Book360Showcase";
import DaftarIbuPricing from "@/components/DaftarIbuPricing";
import BorderBeam from "@/components/ui/border-beam";

type Props = {
  slug: string;
  title: string;
  author: string;
  color: string;
  tagline: string;
  orderUrl?: string;
  price?: string;
  cover?: string;
  coverFront?: string;
  coverSpine?: string;
  coverBack?: string;
  coverSize?: string;
  coverTerms?: string;
  showPricing: boolean;
};

function BeamButton({
  children,
  onClick,
  className,
}: {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <span className="relative inline-block">
      <BorderBeam
        size={160}
        duration={6}
        delay={0}
        borderWidth={3}
        colorFrom="#ffaa40"
        colorTo="#9c40ff"
      />
      <button
        type="button"
        className={cn("relative z-10 book360-btn", className)}
        onClick={onClick}
      >
        {children}
      </button>
    </span>
  );
}

export default function NovelDetailBook({
  slug,
  title,
  author,
  color,
  tagline,
  orderUrl,
  price,
  cover,
  coverFront,
  coverSpine,
  coverBack,
  coverSize,
  coverTerms,
  showPricing,
}: Props) {
  const [specOpen, setSpecOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const hasFullCover = Boolean(coverFront && coverSpine && coverBack);
  const isDaftarIbu = slug === "daftar-ibu-yang-hebat";

  const restart = () => {
    const el = wrapRef.current;
    if (!el) return;
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
  };

  const isBeamShowcase = isDaftarIbu && hasFullCover;

  const book = hasFullCover ? (
    <Book360Stage
      title={title}
      author={author}
      coverFront={coverFront!}
      coverSpine={coverSpine!}
      coverBack={coverBack!}
      paused={paused}
      wrapRef={wrapRef as React.RefObject<HTMLDivElement>}
    />
  ) : (
    <Book3D
      size={isDaftarIbu ? "xl" : "lg"}
      title={title}
      author={author}
      color={color}
      cover={cover}
      coverFront={coverFront}
      coverSpine={coverSpine}
      coverBack={coverBack}
    />
  );

  const bookShowcase = isBeamShowcase ? (
    <div className="flex flex-col items-start gap-4 max-w-fit">
      {/* Background showcase box: BorderBeam hanya melingkari kotak buku, lebarnya sama dengan grup tombol di bawahnya */}
      <div className="relative w-full">
        <BorderBeam
          size={400}
          duration={6}
          delay={0}
          borderWidth={3}
          colorFrom="#ffaa40"
          colorTo="#9c40ff"
        />
        <Book360Stage
          title={title}
          author={author}
          coverFront={coverFront!}
          coverSpine={coverSpine!}
          coverBack={coverBack!}
          paused={paused}
          wrapRef={wrapRef as React.RefObject<HTMLDivElement>}
        />
      </div>
      <div className="mt-4 flex flex-wrap items-start gap-3">
        <BeamButton onClick={() => setPaused((p) => !p)}>
          {paused ? "Lanjutkan putaran" : "Jeda putaran"}
        </BeamButton>
        <BeamButton onClick={() => setSpecOpen(true)}>
          Spesifikasi Novel
        </BeamButton>
        <BeamButton onClick={restart}>Putar ulang</BeamButton>
      </div>
    </div>
  ) : (
    book
  );

  return (
    <div className="flex flex-col items-center justify-center">
      {bookShowcase}
      {(coverSize || coverTerms) && (
        <div className="mt-4 flex flex-col items-center gap-1 text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
          {coverSize && <span className="font-semibold">Ukuran sampul: {coverSize}</span>}
          {coverTerms && <span>{coverTerms}</span>}
        </div>
      )}
      {showPricing && (
        <DaftarIbuPricing
          novel={{ title, tagline, orderUrl, price }}
          isOpen={specOpen}
          setIsOpen={setSpecOpen}
        />
      )}
    </div>
  );
}

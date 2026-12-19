"use client";

import { useState } from "react";
import Book3D from "@/components/Book3D";
import Book360Showcase from "@/components/Book360Showcase";
import DaftarIbuPricing from "@/components/DaftarIbuPricing";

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
  const hasFullCover = Boolean(coverFront && coverSpine && coverBack);

  return (
    <div className="flex flex-col items-center justify-center">
      {hasFullCover ? (
        <Book360Showcase
          title={title}
          author={author}
          coverFront={coverFront!}
          coverSpine={coverSpine!}
          coverBack={coverBack!}
          onSpecOpen={() => setSpecOpen(true)}
        />
      ) : (
        <Book3D
          size={slug === "daftar-ibu-yang-hebat" ? "xl" : "lg"}
          title={title}
          author={author}
          color={color}
          cover={cover}
          coverFront={coverFront}
          coverSpine={coverSpine}
          coverBack={coverBack}
        />
      )}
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
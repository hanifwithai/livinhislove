"use client";

import { useEffect, useRef } from "react";
import InfiniteGallery from "@/components/ui/3d-gallery-photography";

export default function ProfileGallerySection({ images }: { images: string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <section ref={ref} data-profile-gallery className="relative mt-16 w-full overflow-hidden bg-gradient-to-b from-[#c7d2fe] via-[#e0e7ff] to-[#0b0b10]">
      <div className="relative h-[70vh] w-full">
        <InfiniteGallery images={images} speed={1.2} zSpacing={3} visibleCount={12} className="h-full w-full" />
      </div>
    </section>
  );
}
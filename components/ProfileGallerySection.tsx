"use client";

import { useEffect, useRef } from "react";
import InfiniteGallery from "@/components/ui/3d-gallery-photography";

export default function ProfileGallerySection({ images }: { images: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, []);

  return (
    <section ref={ref} data-profile-gallery className="relative w-full overflow-hidden">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src="/gallery/motion%20header/background%20gallery%203D.mp4"
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative h-screen w-full">
        <InfiniteGallery images={images} speed={1.2} zSpacing={3} visibleCount={12} className="h-full w-full" />
      </div>
    </section>
  );
}
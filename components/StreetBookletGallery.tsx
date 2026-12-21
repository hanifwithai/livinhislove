'use client'

import Image from 'next/image';
import { Camera } from 'lucide-react';
import * as React from 'react';
import { ImagePlayer } from '@/components/ui/image-player';
import type { ProjectImage } from '@/lib/projects';

export default function StreetBookletGallery({
  images,
  title,
}: {
  images: ProjectImage[];
  title: string;
}) {
  const sources = React.useMemo(() => images.map((image) => image.src), [images]);

  if (images.length === 0) {
    return (
      <p className="muted">
        Belum ada gambar galeri untuk booklet ini. Tambahkan melalui Panel Admin.
      </p>
    );
  }

  return (
    <section className="street-gallery w-full" aria-label={`Galeri ${title}`}>
      <div className="street-gallery__frame">
        <ImagePlayer
          images={sources}
          interval={3500}
          loop
          renderImage={(src, index) => (
            <>
              <Image
                src={src}
                alt={images[index]?.alt ?? title}
                fill
                sizes="(max-width: 768px) 100vw, 1176px"
                className="object-cover"
              />
              <span className="street-gallery__counter">
                <Camera className="h-4 w-4" aria-hidden />
                {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
              </span>
            </>
          )}
        />
      </div>
      <div className="street-gallery__foot">
        <p className="muted">{images.length} foto · slide otomatis setiap 3,5 detik</p>
      </div>
    </section>
  );
}
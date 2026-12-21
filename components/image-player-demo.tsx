'use client'
import { ImagePlayer } from "@/components/ui/image-player";
import Image from 'next/image';

const IMAGES = [
  'https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=2000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=2000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=2000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=2000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1444723121867-7a241cacace9?q=80&w=2000&auto=format&fit=crop',
];

export default function DemoOne() {
  return (<div className="h-screen p-12 flex items-center justify-center">
      <ImagePlayer
        images={IMAGES}
        interval={3000}
        renderImage={(src) => (
          <Image
            src={src}
            width={1600}
            height={1000}
            className="size-full h-auto max-h-full max-w-xl object-cover inline-block align-middle"
            alt="street photography"
          />
        )}
      />
    </div>)
}
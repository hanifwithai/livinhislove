"use client";

import dynamic from "next/dynamic";

const ProfileGallerySection = dynamic(
  () => import("@/components/ProfileGallerySection"),
  { ssr: false }
);

export default function ProfileGalleryClient({ images }: { images: string[] }) {
  return <ProfileGallerySection images={images} />;
}

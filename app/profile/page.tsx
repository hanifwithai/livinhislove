import OrbitHero from "@/components/ui/orbit-cards-hero";
import ProfileGallerySection from "@/components/ProfileGallerySection";
import AuthorBio from "@/components/ui/author-bio";
import ProfileAudioManager from "@/components/ProfileAudioManager";
import { getGallery } from "@/lib/gallery";

export default async function ProfilePage() {
  const gallery = await getGallery();
  const sampleImages = gallery.images.length
    ? gallery.images.map((f) => (f.startsWith("http") ? f : `/covers/${f}`))
    : [
        "/gallery/motion header/IMG_0914.jpg",
        "/gallery/motion header/IMG_0917.jpg",
        "/gallery/motion header/IMG_0918.jpg",
        "/gallery/motion header/IMG_0919.jpg",
      ];

  return (
    <main className="profile-page" data-testid="profile-page">
      <ProfileAudioManager />
      <section className="min-h-screen overflow-hidden">
        <div className="origin-top scale-125">
          <OrbitHero
            minimal
            image="/profile.jpg"
            imageAlt="Foto profil penulis"
          />
        </div>
      </section>

      <ProfileGallerySection images={sampleImages} />

      <AuthorBio />
    </main>
  );
}

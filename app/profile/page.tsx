import OrbitHero from "@/components/ui/orbit-cards-hero";
import ProfileGalleryClient from "@/components/ProfileGalleryClient";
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

      {/* Section 1: Orbit Hero — full viewport height, background gunung Rinjani dengan overlay 60% agar tidak terlalu terang */}
      <section className="relative min-h-screen overflow-hidden bg-[url('/gallery/motion%20header/background%20section%20profile%20hero.png')] bg-cover bg-center bg-no-repeat">
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative origin-top scale-125 z-10">
          <OrbitHero
            minimal
            transparentBg
            image="/profile.jpg"
            imageAlt="Foto profil penulis"
          />
        </div>
      </section>

      {/* Section 2: 3D Gallery — full bleed, background video */}
      <section className="relative w-full overflow-hidden">
        <ProfileGalleryClient images={sampleImages} />
      </section>

      {/* Section 3: About the Author — full bleed */}
      <section className="relative w-full overflow-hidden">
        <AuthorBio />
      </section>
    </main>
  );
}

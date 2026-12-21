import OrbitHero from "@/components/ui/orbit-cards-hero";

export default function ProfilePage() {
  return (
    <main className="profile-page" data-testid="profile-page">
      <OrbitHero
        minimal
        image="/profile.jpg"
        imageAlt="Foto profil penulis"
      />
    </main>
  );
}

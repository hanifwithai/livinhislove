import NovelCard from "@/components/NovelCard";
import TulisanBacksound from "@/components/TulisanBacksound";
import { getNovelsLive } from "@/lib/content.server";

export const dynamic = "force-dynamic";

export default async function NovelTerbit() {
  const novels = await getNovelsLive();
  return (
    <main data-testid="novel-shelf-page" style={{ paddingTop: 72 }}>
      <TulisanBacksound src="/Audio/Muara.mp3" />
      <p className="eyebrow">Rak buku</p>
      <h1>Novel Terbit</h1>
      <p className="muted">Klik buku untuk membaca sinopsis dan cerita di balik penerbitannya.</p>
      <div className="shelf" style={{ marginTop: 32 }}>
        {novels.map((n) => (
          <NovelCard key={n.slug} novel={n} />
        ))}
      </div>
    </main>
  );
}

import NovelCard from "@/components/NovelCard";
import { getNovels } from "@/lib/content.server";

export default function NovelTerbit() {
  return (
    <main data-testid="novel-shelf-page" style={{ paddingTop: 72 }}>
      <p className="eyebrow">Rak buku</p>
      <h1>Novel Terbit</h1>
      <p className="muted">Klik buku untuk membaca sinopsis dan cerita di balik penerbitannya.</p>
      <div className="shelf" style={{ marginTop: 32 }}>
        {getNovels().map((n) => (
          <NovelCard key={n.slug} novel={n} />
        ))}
      </div>
    </main>
  );
}

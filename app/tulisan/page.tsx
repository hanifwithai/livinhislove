import DailyList from "@/components/DailyList";
import { getDaily } from "@/lib/content";

export default function TulisanHarian() {
  return (
    <main className="reading" data-testid="writing-page">
      <p className="eyebrow">Diperbarui setiap hari</p>
      <h1>Tulisan Harian</h1>
      <p className="muted">Catatan terbaru ada di atas.</p>
      <div style={{ marginTop: 32 }}>
        <DailyList posts={getDaily()} />
      </div>
    </main>
  );
}

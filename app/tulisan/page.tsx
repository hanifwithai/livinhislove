import DailyList from "@/components/DailyList";
import { getDailyLive } from "@/lib/content.server";

export const dynamic = "force-dynamic";

export default async function TulisanHarian() {
  const posts = await getDailyLive();
  return (
    <main className="reading writing" data-testid="writing-page">
      <section className="section pb-0">
        <div className="container">
          <p className="eyebrow">Diperbarui setiap hari</p>
          <h1 className="mb-4">Tulisan Harian</h1>
          <p className="muted max-w-lg">Catatan terbaru ada di atas.</p>
        </div>
      </section>
      <section className="section pt-10">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <DailyList posts={posts} />
          </div>
        </div>
      </section>
    </main>
  );
}
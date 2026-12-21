import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import BackgroundAudio from "@/components/AudioPlayer";
import "./globals.css";

export const metadata: Metadata = {
  title: process.env.SITE_NAME ?? "AksaraKasih",
  description: "Ruang kecil untuk novel, catatan harian, dan percakapan yang belum selesai.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col">
        <Nav />
        {children}
        <Footer />
        <BackgroundAudio />
      </body>
    </html>
  );
}

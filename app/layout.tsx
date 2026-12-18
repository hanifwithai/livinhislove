import type { Metadata } from "next";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: process.env.SITE_NAME ?? "AksaraKasih",
  description: "Ruang kecil untuk novel, catatan harian, dan percakapan yang belum selesai.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}

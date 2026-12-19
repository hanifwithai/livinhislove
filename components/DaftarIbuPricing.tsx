"use client";

import React from "react";
import type { Novel } from "@/lib/content";

type BookPricingProps = {
  novel: Pick<Novel, "title" | "tagline" | "orderUrl" | "price">;
  isOpen?: boolean;
  setIsOpen?: (open: boolean) => void;
};

const specs = [
  { name: "Penulis", desc: "Mohammad Hanifudin Fuadi" },
  { name: "Penerbit", desc: "PT Kirei Nara Press, anggota IKAPI" },
  { name: "Tebal", desc: "x + 172 halaman, ukuran 20,5 cm" },
  { name: "Terbit", desc: "Cetakan 1, Desember 2026" },
  { name: "ISBN", desc: "978-634-97645-1-3" },
];

const motifs = [
  {
    name: "Teh Telang",
    tag: "Perubahan",
    desc: "Berubah warna ketika diberi asam. Apa yang membuat seseorang berubah ketika ia menemukan tempat untuk tumbuh?",
  },
  {
    name: "Dua Amplop",
    tag: "Dua arah waktu",
    desc: "Surat dari masa lalu dan benih dari masa depan. Apa isi amplop yang belum pernah dibuka?",
  },
  {
    name: "Bunga Biru",
    tag: "Sisi lembut",
    desc: "Kuku merah dan bunga biru menyimpan sisi Alex yang akhirnya berani diakui. Siapa pemilik warna itu sebenarnya?",
  },
];

const features = [
  "Kisah Alex, dua puluh delapan tahun, yang menunggu ibunya",
  "Surat yang tak pernah dikirim selama delapan belas tahun",
  "Perjalanan dari kota ke kota hingga ke tanah suci",
  "Pesan tentang sabar, doa, dan langkah memilih rumah yang menjadi tempat ia pulang dan tumbuh",
];

export default function DaftarIbuPricing({ novel, isOpen: openProp, setIsOpen: setOpenProp }: BookPricingProps) {
  const [isOpen, setIsOpen] = React.useState<boolean>(openProp ?? false);
  const orderUrl = novel.orderUrl || "#";

  React.useEffect(() => {
    if (openProp !== undefined) setIsOpen(openProp);
  }, [openProp]);

  const price = novel.price ? Number(String(novel.price).replace(/[^0-9]/g, "")) : null;

  const close = () => {
    setIsOpen(false);
    setOpenProp?.(false);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail dan pricelist ${novel.title}`}
        >
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />
          <div className="relative bg-white dark:bg-zinc-900 max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border border-white/20 m-4 md:m-8">
            <button
              onClick={close}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Tutup"
            >
              <span className="text-sm font-bold">×</span>
            </button>

            <div className="p-6 md:p-8 space-y-8">
              <div className="space-y-3">
                <h3 className="text-purple-600 font-semibold uppercase tracking-widest text-sm">
                  Detail Buku
                </h3>
                <h2 className="text-3xl font-bold tracking-tighter text-black dark:text-white">
                  {novel.title}
                </h2>
                <p className="italic text-lg text-purple-700 dark:text-purple-300">{novel.tagline}</p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Spesifikasi
                    </h4>
                    <ul className="space-y-3">
                      {specs.map((item) => (
                        <li key={item.name} className="flex justify-between text-sm text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-800 pb-2">
                          <span className="font-semibold">{item.name}</span>
                          <span>{item.desc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Tiga Motif
                    </h4>
                    <ul className="space-y-4">
                      {motifs.map((m) => (
                        <li key={m.name} className="rounded-lg bg-purple-50 dark:bg-purple-950/20 p-4">
                          <div className="flex items-baseline justify-between gap-2 mb-1">
                            <span className="text-lg font-extrabold text-purple-700 dark:text-purple-300">
                              {m.name}
                            </span>
                            <span className="text-xs uppercase tracking-wider font-bold text-purple-500">
                              {m.tag}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{m.desc}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-2xl bg-gradient-to-br from-purple-400 to-purple-700 p-6 text-zinc-50 shadow-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-purple-200/90 mb-1">
                          Edisi Cetak
                        </p>
                        <span className="text-3xl font-bold tracking-tighter text-black">
                          Rp 104.000,-
                        </span>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-purple-100/90">
                      Spesifikasi lengkap buku yang terbentuk dalam bentuk cetak.
                    </p>
                    <a
                      href={orderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 w-full block text-center rounded-md bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-purple-600 active:scale-[0.98]"
                    >
                      Pesan Sekarang
                      <span aria-hidden="true"> ↗</span>
                    </a>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                      Yang Anda Dapat
                    </h4>
                    <ul className="space-y-3">
                      {features.map((featureItem) => (
                        <li key={featureItem} className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-300 list-none">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 flex-none shrink-0 text-purple-600 mt-0.5"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          {featureItem}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

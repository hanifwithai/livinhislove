"use client";

import React, { useState } from "react";
import styles from "./DaftarIbuShowcase.module.css";
import { Novel } from "@/lib/content";
import Image from "next/image";

// Place asset paths relative to /public
const COVER_FRONT = "/covers/Daftar Ibu yang Hebat/assets/cover-depan.jpg";
const COVER_BACK = "/covers/Daftar Ibu yang Hebat/assets/cover-belakang.webp";
const SPINE = "/covers/Daftar Ibu yang Hebat/assets/punggung.webp";

const SPECS = [
  { name: "Format", desc: "Jacket Edition, Hardcover" },
  { name: "Halaman", desc: "320 hal" },
  { name: "Percetakan", desc: "Indrapesantren Press, Surakarta" },
  { name: "ISBN", desc: "Masih dalam proses penerbitan" },
];

const MOTIFS = [
  { name: "MOTIVASI IBU", tag: "SPIRIT", desc: "Bentuk pengakuan kasih dan doa dari ibu untuk keluarganya." },
  { name: "NARASI POETIS", tag: "PANCANA", desc: "Gaya bahasa yang lembut, emosional, dan penuh makna." },
  { name: "WARISAN GENERASI", tag: "WISATA", desc: "Cerita tentang perjuangan ibu dalam masa kini maupun masa lalu." },
];

const FEATURES = [
  "Edisi terbatas dengan numbering unique",
  "Lilin wangi premium dari percetakan lokal",
  "Buku bebas koreksi digital-ready",
];

const HIGHLIGHTS = [
  { name: "Tata Letak Premium", desc: "Desain interior yang dipertahankan dan diperhalus." },
  { name: "Pembungkus Hardcover", desc: "Dulux cover dengan finish satin, perlindungan maksimal." },
];

export default function DaftarIbuShowcase({ novel }: { novel: Novel }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const price = novel.price ? Number(String(novel.price).replace(/[^0-9]/g, "")) : null;
  const orderUrl = novel.orderUrl || "#";

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-br from-purple-400 to-purple-700 px-6 py-2.5 text-sm font-semibold text-zinc-50 transition-all hover:scale-[1.02] active:scale-[0.98]"
      >
        Spesifikasi Novel
        <span aria-hidden="true">▾</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail spesifikasi ${novel.title}`}
        >
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          <div className="relative bg-white dark:bg-zinc-900 max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border border-white/20 m-4 md:m-8">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Tutup"
            >
              <span className="text-sm font-bold">×</span>
            </button>

            <div className="p-6 md:p-8 space-y-8">
              <div className="space-y-3">
                <h3 className="text-purple-600 font-semibold uppercase tracking-widest text-sm">Detail Buku</h3>
                <h2 className="text-3xl font-bold tracking-tighter text-black dark:text-white">{novel.title}</h2>
                <p className="italic text-lg text-purple-700 dark:text-purple-300">{novel.tagline}</p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Spesifikasi</h4>
                    <ul className="space-y-3">
                      {SPECS.map((item) => (
                        <li key={item.name} className="flex justify-between text-sm text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-800 pb-2">
                          <span className="font-semibold">{item.name}</span>
                          <span>{item.desc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Tiga Motif</h4>
                    <ul className="space-y-4">
                      {MOTIFS.map((m) => (
                        <li key={m.name} className="rounded-lg bg-purple-50 dark:bg-purple-950/20 p-4">
                          <div className="flex items-baseline justify-between gap-2 mb-1">
                            <span className="text-lg font-extrabold text-purple-700 dark:text-purple-300">{m.name}</span>
                            <span className="text-xs uppercase tracking-wider font-bold text-purple-500">{m.tag}</span>
                          </div>
                          <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{m.desc}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-2xl bg-gradient-to-br from-purple-400 to-purple-700 p-6 text-zinc-50 shadow-lg">
                    <p className="text-xs uppercase tracking-wider text-purple-200/90 mb-1">Edisi Cetak</p>
                    <span className="text-3xl font-bold tracking-tighter">
                      {price !== null ? `Rp ${price.toLocaleString("id-ID")}` : "Segera hadir"}
                    </span>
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
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Yang Anda Dapat</h4>
                    <ul className="space-y-3">
                      {FEATURES.map((featureItem) => (
                        <li key={featureItem} className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-300 list-none">
                          ✓
                          {featureItem}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {HIGHLIGHTS.map((item) => (
                    <div key={item.name} className="flex gap-x-3">
                      <div className="flex-none w-12 h-12 rounded-full text-purple-600 flex items-center justify-center font-bold">✦</div>
                      <div>
                        <h5 className="text-lg font-bold tracking-tight text-black dark:text-gray-100">{item.name}</h5>
                        <p className="text-gray-600 dark:text-gray-400 mt-1 md:text-sm">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

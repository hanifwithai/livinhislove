"use client";

import { useEffect } from "react";
import { startSectionBacksound } from "@/components/sectionBacksound";

export { getBacksoundControl, type BacksoundControl } from "@/components/sectionBacksound";

type TulisanBacksoundProps = {
  src?: string;
};

/**
 * Backsound halaman/section: autoplay + loop, hanya satu backsound aktif dalam satu waktu.
 *
 * Audio dikelola oleh manager (bukan elemen <audio> milik React), sehingga saat user
 * berpindah antar-halaman dalam section yang sama (mis. /novel -> /novel/[slug] atau
 * /tulisan -> /tulisan/[slug]) backsound TIDAK direply / tidak di-reset — ia lanjut
 * dari posisi terakhir. Backsound benar-benar berhenti saat section berubah
 * (komponen ini unmount) atau saat kembali ke section hero.
 */
export default function TulisanBacksound({ src = "/Audio/Mungkin.mp3" }: TulisanBacksoundProps) {
  useEffect(() => {
    startSectionBacksound(src);
  }, [src]);

  return null;
}

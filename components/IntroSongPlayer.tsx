"use client";

import { useEffect } from "react";

export default function IntroSongPlayer({ src }: { src: string }) {
  useEffect(() => {
    const bg = document.querySelector("audio.fixed") as HTMLAudioElement | null;
    if (bg) bg.pause();

    const audio = new Audio(src);
    audio.loop = true;
    audio.autoplay = true;
    audio.play().catch(() => {});

    return () => {
      audio.pause();
      audio.src = "";
      if (bg) bg.play().catch(() => {});
    };
  }, [src]);

  return null;
}
"use client";

import { useEffect } from "react";

export default function IntroSongPlayer({ src }: { src: string }) {
  useEffect(() => {
    const audio = new Audio(src);
    audio.loop = true;
    audio.autoplay = true;
    audio.dataset.introSong = "1";
    audio.play().catch(() => { });
    return () => {
      audio.pause();
      audio.src = "";
    };
  }, [src]);

  return null;
}

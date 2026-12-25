'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { stopSectionBacksound } from '@/components/sectionBacksound';

const DEFAULT_SRC = '/Audio/Koi%20no%20Tsuzuki%20-%20%E8%88%9F%E6%B4%A5%E7%9C%9F%E7%BF%94.mp3';

/** Lagu pengantar "Koi no Tsuzuki" HANYA untuk section hero / web utama ("/").
 *  Di section lain lagu ini berhenti (pause + reset). Saat user masuk kembali
 *  ke hero, lagu berhenti dulu lalu diputar ulang dari awal (replay).
 */
function isHeroPath(pathname: string | null): boolean {
  return !pathname || pathname === '/' || pathname === '';
}

export default function BackgroundAudio() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const pathname = usePathname();
  const isHero = isHeroPath(pathname);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!isHero) {
      // Bukan section hero: pastikan lagu pengantar berhenti.
      audio.loop = false;
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {
        /* abaikan */
      }
      return;
    }

    // Masuk ke hero: backsound section lain dihentikan, lalu lagu pengantar
    // selalu diputar ulang dari awal (replay).
    stopSectionBacksound();

    const owner = audioRef;
    let disposed = false;
    audio.loop = true;
    audio.volume = 1;
    try {
      audio.currentTime = 0;
    } catch {
      /* abaikan */
    }

    const playMutedFallback = () => {
      if (disposed) return;
      if (audio.muted) return;
      // Autoplay ber suara ditolak browser: fallback ke muted agar lagu tetap berjalan.
      audio.muted = true;
      audio.play().catch(() => { });
    };

    const start = (allowUnmuteRetry: boolean) => {
      if (disposed) return;
      audio.muted = false;
      audio
        .play()
        .then(() => {
          if (!allowUnmuteRetry || !audio.muted) return;
          // Sudah jalan: coba naikkan ke bersuara bila diizinkan.
          audio.muted = false;
          const retry = audio.play();
          if (retry) retry.catch(playMutedFallback);
        })
        .catch(() => {
          if (disposed) return;
          if (audio.muted) return;
          // Play() ditolak (NotAllowedError) atau diinterupsi: coba lagi muted.
          playMutedFallback();
        });
    };

    const unmute = () => {
      if (disposed) return;
      audio.muted = false;
      if (audio.paused) start(false);
    };

    // Jaga lagu pengantar tetap jalan (loop) selama berada di section hero.
    const enforce = () => {
      if (disposed || owner.current !== audio || !audio.isConnected) return;
      if (audio.loop !== true) audio.loop = true;
      if (audio.paused) start(true);
    };

    // Elemen lain tidak boleh men-pause / mematikan lagu pengantar dari luar.
    const originalPause = audio.pause.bind(audio);
    audio.pause = () => {
      if (!audio.isConnected) originalPause();
    };
    const setMutedGuard = () => {
      if (disposed) return;
      if (audio.loop !== true) audio.loop = true;
      if (audio.muted && !audio.paused) {
        // Muted karena fallback autoplay: coba bersuara lagi bila browser mengizinkan.
        unmute();
      }
    };

    start(true);
    document.addEventListener('click', unmute, { once: true });
    window.addEventListener('pointerdown', unmute, true);
    window.addEventListener('keydown', unmute, true);
    audio.addEventListener('pause', enforce);
    audio.addEventListener('ended', enforce);
    audio.addEventListener('volumechange', setMutedGuard);
    const guard = window.setInterval(enforce, 1200);

    return () => {
      disposed = true;
      window.clearInterval(guard);
      audio.removeEventListener('pause', enforce);
      audio.removeEventListener('ended', enforce);
      audio.removeEventListener('volumechange', setMutedGuard);
      window.removeEventListener('pointerdown', unmute, true);
      window.removeEventListener('keydown', unmute, true);
      document.removeEventListener('click', unmute);
      audio.loop = false;
      originalPause();
      try {
        audio.currentTime = 0;
      } catch {
        /* abaikan */
      }
      audio.pause = originalPause;
    };
  }, [isHero]);

  return (
    <audio
      ref={audioRef}
      data-hero-audio="koi-no-tsuzuki"
      autoPlay
      loop
      playsInline
      preload="auto"
      className="fixed bottom-4 right-4 z-50"
      style={{ display: 'none' }}
    >
      <source src={DEFAULT_SRC} type="audio/mpeg" />
    </audio>
  );
}

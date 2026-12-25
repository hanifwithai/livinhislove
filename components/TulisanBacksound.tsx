"use client";

import { useEffect, useRef } from "react";

type TulisanBacksoundProps = {
  src?: string;
};

type AudioWithOwner = HTMLAudioElement & { __backsoundOwner?: string };

let ownerSeq = 0;

/** Api kontrol yang dipakai tombol CTA untuk membuat backsound tetap berbunyi. */
export type BacksoundControl = {
  /** Coba play (ber suara). Jika ditolak browser, fallback ke muted. */
  ensurePlaying: () => void;
  /** Coba nyalakan suara (dipanggil dari gestur user/klik CTA). */
  unmute: () => void;
  isPlaying: () => boolean;
};

const controls = new Map<string, BacksoundControl>();

/** Ambil kontrol backsound berdasarkan `src` (mis. "/Audio/Muara.mp3"). */
export function getBacksoundControl(src: string): BacksoundControl | undefined {
  return controls.get(src);
}

/**
 * Backsound halaman: autoplay + loop, hanya satu backsound aktif dalam satu waktu.
 * Audio dihentikan saat komponen unmount (pindah halaman), sehingga tidak ikut
 * berlanjut ke halaman/section lain.
 */
export default function TulisanBacksound({ src = "/Audio/Mungkin.mp3" }: TulisanBacksoundProps) {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current as AudioWithOwner | null;
    if (!audio) return;

    const ownerId = `backsound-${++ownerSeq}`;
    audio.__backsoundOwner = ownerId;
    let disposed = false;

    // Hanya satu lagu yang boleh berbunyi: matikan audio lain milik halaman
    // sebelumnya, termasuk lagu pengantar hero (Koi no Tsuzuki) bila masih tersisa.
    const silenceOthers = () => {
      const others = Array.from(document.querySelectorAll("audio")).filter(
        (el) => el !== audio && !el.paused && el !== audioRef.current
      );
      others.forEach((el) => {
        if (disposed) return;
        if ((el as AudioWithOwner).__backsoundOwner) {
          // Backsound halaman lain yang masih jalan: matikan permanen.
          el.pause();
          el.currentTime = 0;
        } else {
          el.pause();
        }
      });
    };
    silenceOthers();
    // Pengaman: audio layout (hero) yang di-render belakangan setelah komponen ini mount
    // juga tidak boleh ikut berbunyi di section ini.
    const silenceTimer = window.setTimeout(silenceOthers, 400);

    audio.loop = true;
    audio.volume = 1;
    audio.muted = false; // coba autoplay ber suara dulu

    // Elemen lain (mis. audio layout) tidak boleh men-pause backsound ini.
    const originalPause = audio.pause.bind(audio);
    audio.pause = () => {
      // Izinkan hanya jika audio sudah dilepas dari DOM (unmount).
      if (!audio.isConnected) originalPause();
    };

    const playMutedFallback = () => {
      if (disposed) return;
      if (!audio.muted) {
        // Browser memblokir autoplay ber suara; fallback ke muted agar tidak diam total.
        audio.muted = true;
        audio.play().catch(() => { });
      }
    };

    const unmute = () => {
      if (disposed) return;
      audio.muted = false;
      if (audio.paused) audio.play().catch(() => { });
    };

    const enforce = () => {
      if (disposed || !audio.isConnected) return;
      if (audio.loop !== true) audio.loop = true;
      if (audio.paused) {
        audio
          .play()
          .then(() => {
            if (!audio.muted) return;
            // Sudah bisa jalan; coba naikkan ke bersuara bila diizinkan.
            audio.muted = false;
            const retry = audio.play();
            if (retry) retry.catch(playMutedFallback);
          })
          .catch(playMutedFallback);
      }
    };

    // Gestur user pertama kali: buka suara & pastikan masih berjalan.
    const onUserGesture = () => {
      unmute();
      window.removeEventListener("pointerdown", onUserGesture, true);
      window.removeEventListener("keydown", onUserGesture, true);
    };

    enforce();
    window.addEventListener("pointerdown", onUserGesture, true);
    window.addEventListener("keydown", onUserGesture, true);
    audio.addEventListener("pause", enforce);
    audio.addEventListener("ended", enforce);

    // Pengaman ringan untuk backsound di elemen lain yang terpasang belakangan.
    const guard = window.setInterval(enforce, 1500);
    const onVisibility = () => {
      if (document.visibilityState === "visible") enforce();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Jaga agar backsound hanya milik src ini: jika backsound src sama dipasang di halaman
    // baru (transisi), ops yang terbaru menang dan yang lama berhenti.
    const control: BacksoundControl = {
      ensurePlaying: enforce,
      unmute,
      isPlaying: () => !audio.paused,
    };
    const prev = controls.get(src);
    controls.set(src, control);
    if (prev && prev !== control) {
      prev.ensurePlaying = () => { };
      prev.unmute = () => { };
    }

    return () => {
      disposed = true;
      window.clearInterval(guard);
      window.clearTimeout(silenceTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointerdown", onUserGesture, true);
      window.removeEventListener("keydown", onUserGesture, true);
      audio.removeEventListener("pause", enforce);
      audio.removeEventListener("ended", enforce);
      if (controls.get(src) === control) controls.delete(src);

      // Hentikan backsound saat pindah halaman (supaya tidak bocor ke halaman lain).
      audio.loop = false;
      originalPause();
      try {
        audio.currentTime = 0;
      } catch {
        /* abaikan */
      }

    };
  }, [src]);

  return (
    <audio
      ref={audioRef}
      src={src}
      autoPlay
      loop
      playsInline
      preload="auto"
      data-backsound={src}
      className="hidden"
    />
  );
}

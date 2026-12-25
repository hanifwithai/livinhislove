"use client";

/**
 * Manager backsound section.
 *
 * Setiap section (mis. /novel, /novel/[slug], /tulisan, /tulisan/[slug]) memakai
 * satu elemen <audio> yang sama. Elemen ini tidak dipasang ke DOM (bukan child
 * React), sehingga tetap hidup / tidak re-mount walau terjadi re-render atau
 * soft-refresh dari server component saat pindah ke halaman detail.
 *
 * Lagu hanya di-reset/diputar dari awal bila masuk ke section BARU
 * (lagu dengan `src` lain), atau saat kembali ke hero (Koi no Tsuzuki).
 */

type SectionAudio = {
  src: string;
  audio: HTMLAudioElement;
  enforce: () => void;
  unmute: () => void;
  teardown: () => void;
  control: BacksoundControl;
};

/** Api kontrol yang dipakai tombol CTA untuk membuat backsound tetap berbunyi. */
export type BacksoundControl = {
  /** Coba play (ber suara). Jika ditolak browser, fallback ke muted. */
  ensurePlaying: () => void;
  /** Coba nyalakan suara (dipanggil dari gestur user/klik CTA). */
  unmute: () => void;
  isPlaying: () => boolean;
};

let current: SectionAudio | null = null;
const controls = new Map<string, BacksoundControl>();

/** Ambil kontrol backsound berdasarkan `src` (mis. "/Audio/Muara.mp3"). */
export function getBacksoundControl(src: string): BacksoundControl | undefined {
  return controls.get(src);
}

/** Matikan semua audio lain yang bukan milik backsound section ini. */
function silenceOthers(target: HTMLAudioElement) {
  document.querySelectorAll<HTMLAudioElement>("audio").forEach((el) => {
    if (el === target) return;
    // Lagu intro per-tulisan (IntroSongPlayer) dibiarkan, yang dimatikan hanya
    // backsound section lain dan lagu pengantar hero (Koi no Tsuzuki).
    if (el.dataset.introSong) return;
    if (el.dataset.heroAudio) {
      // Lagu pengantar hero (Koi no Tsuzuki) tidak boleh berbunyi di section lain.
      try {
        el.loop = false;
        el.pause();
        el.currentTime = 0;
      } catch {
        /* abaikan */
      }
      return;
    }
    if (!el.paused) el.pause();
  });
}

/** Hentikan backsound section yang sedang aktif (mis. saat kembali ke hero). */
export function stopSectionBacksound() {
  if (!current) return;
  const active = current;
  current = null;
  active.teardown();
  controls.delete(active.src);
  const audio = active.audio;
  audio.loop = false;
  audio.pause();
  try {
    audio.currentTime = 0;
  } catch {
    /* abaikan */
  }
  audio.src = "";
}

/**
 * Mulai (atau lanjutkan) backsound section.
 *  - Jika backsound dengan `src` sama masih aktif: dilanjutkan tanpa reset.
 *  - Jika `src` berbeda: backsound lama dihentikan, yang baru diputar dari awal.
 */
export function startSectionBacksound(src: string): BacksoundControl {
  if (current && current.src === src) {
    current.enforce();
    return current.control;
  }

  stopSectionBacksound();

  const audio = new Audio(src);
  audio.loop = true;
  audio.volume = 1;
  audio.preload = "auto";
  audio.muted = false; // coba autoplay ber suara dulu
  audio.dataset.backsound = src;

  let disposed = false;

  const playMutedFallback = () => {
    if (disposed) return;
    if (!audio.muted) {
      // Browser memblokir autoplay ber suara; fallback ke muted agar tidak diam total.
      audio.muted = true;
      audio.play().catch(() => {});
    }
  };

  const unmute = () => {
    if (disposed) return;
    audio.muted = false;
    if (audio.paused) audio.play().catch(() => {});
  };

  const enforce = () => {
    if (disposed) return;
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

  const onUserGesture = () => {
    unmute();
    window.removeEventListener("pointerdown", onUserGesture, true);
    window.removeEventListener("keydown", onUserGesture, true);
  };

  const onVisibility = () => {
    if (document.visibilityState === "visible") enforce();
  };

  const guard = window.setInterval(() => {
    if (disposed) return;
    silenceOthers(audio);
    enforce();
  }, 1200);
  const silenceGuard = window.setTimeout(() => silenceOthers(audio), 400);

  window.addEventListener("pointerdown", onUserGesture, true);
  window.addEventListener("keydown", onUserGesture, true);
  audio.addEventListener("pause", enforce);
  audio.addEventListener("ended", enforce);
  document.addEventListener("visibilitychange", onVisibility);

  const control: BacksoundControl = {
    ensurePlaying: enforce,
    unmute,
    isPlaying: () => !audio.paused,
  };

  const teardown = () => {
    if (disposed) return;
    disposed = true;
    window.clearInterval(guard);
    window.clearTimeout(silenceGuard);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pointerdown", onUserGesture, true);
    window.removeEventListener("keydown", onUserGesture, true);
    audio.removeEventListener("pause", enforce);
    audio.removeEventListener("ended", enforce);
  };

  const entry: SectionAudio = { src, audio, enforce, unmute, teardown, control };
  current = entry;
  controls.set(src, control);

  silenceOthers(audio);
  enforce();

  return control;
}

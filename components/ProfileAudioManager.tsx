"use client";

import { useEffect } from "react";

export default function ProfileAudioManager() {
  useEffect(() => {
    // Pause global background song "Koi no Tsuzuki" while on profile page
    const globalAudio = document.querySelector("audio.fixed") as HTMLAudioElement | null;
    if (globalAudio) globalAudio.pause();

    const koi = document.querySelector("audio[data-koi]") as HTMLAudioElement | null;
    if (koi) koi.pause();

    const sepatu = new Audio("/Audio/Sepatu.mp3");
    sepatu.loop = true;
    sepatu.dataset.role = "sepatu";

    const terbuang = new Audio("/Audio/Terbuang%20dalam%20waktu.mp3");
    terbuang.loop = true;
    terbuang.dataset.role = "terbuang";

    let inGallery = false;

    const startSepatu = () => {
      terbuang.pause();
      sepatu.currentTime = 0;
      sepatu.play().catch(() => {});
    };

    const startTerbuang = () => {
      sepatu.pause();
      terbuang.currentTime = 0;
      terbuang.play().catch(() => {});
    };

    sepatu.play().catch(() => {});

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!inGallery) {
              inGallery = true;
              startTerbuang();
            }
          } else {
            if (inGallery) {
              inGallery = false;
              startSepatu();
            }
          }
        });
      },
      { threshold: 0.3 }
    );

    const tryObserve = () => {
      const galleryEl = document.querySelector("[data-profile-gallery]") as HTMLElement | null;
      if (galleryEl) {
        obs.observe(galleryEl);
      } else {
        setTimeout(tryObserve, 500);
      }
    };
    tryObserve();

    return () => {
      obs.disconnect();
      sepatu.pause();
      terbuang.pause();
      sepatu.src = "";
      terbuang.src = "";
      if (globalAudio) globalAudio.play().catch(() => {});
    };
  }, []);

  return null;
}

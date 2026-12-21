'use client';

import { useEffect, useRef } from 'react';

export default function BackgroundAudio() {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const tryPlay = () => audio.play().catch(() => {});

    tryPlay();

    document.addEventListener('click', tryPlay, { once: true });

    return () => {
      document.removeEventListener('click', tryPlay);
      audio.pause();
    };
  }, []);

  return (
    <audio
      ref={audioRef}
      autoPlay
      loop
      className="fixed bottom-4 right-4 z-50"
    >
      <source
        src="/Audio/Koi%20no%20Tsuzuki%20-%20%E8%88%9F%E6%B4%A5%E7%9C%9F%E7%BF%94.mp3"
        type="audio/mpeg"
      />
    </audio>
  );
}
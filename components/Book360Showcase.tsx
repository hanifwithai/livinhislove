"use client";

import { useRef, useState } from "react";
import { imageUrl } from "@/lib/storage";

type Props = {
  title: string;
  author: string;
  coverFront: string;
  coverSpine: string;
  coverBack: string;
  onSpecOpen?: () => void;
};

export default function Book360Showcase({
  title,
  author,
  coverFront,
  coverSpine,
  coverBack,
  onSpecOpen,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  const restart = () => {
    const el = wrapRef.current;
    if (!el) return;
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
  };

  return (
    <main className="book360-stage" style={{ "--turn-duration": "35s" } as React.CSSProperties}>
      <section className="book360-scene" aria-label="Mockup buku 3D berputar 360 derajat">
        <div
          ref={wrapRef}
          className={`book360-wrap${paused ? " paused" : ""}`}
          id="bookWrap"
        >
          <div className="book360-book">
            <div className="book360-face book360-front">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={encodeURI(imageUrl(coverFront))} alt="Cover depan novel" />
            </div>
            <div className="book360-face book360-back">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={encodeURI(imageUrl(coverBack))} alt="Cover belakang novel" />
            </div>
            <div className="book360-face book360-spine">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={encodeURI(imageUrl(coverSpine))} alt="Punggung buku" />
            </div>
            <div className="book360-face book360-fore-edge" aria-label="Tepi halaman buku" />
            <div className="book360-face book360-top" />
            <div className="book360-face book360-bottom" />
          </div>
        </div>
      </section>

      <div className="book360-controls">
        <button type="button" className="book360-btn" onClick={() => setPaused((p) => !p)}>
          {paused ? "Lanjutkan putaran" : "Jeda putaran"}
        </button>
        {onSpecOpen && (
          <button type="button" className="book360-btn book360-spec" onClick={onSpecOpen}>
            Spesifikasi Novel
          </button>
        )}
        <button type="button" className="book360-btn" onClick={restart}>
          Putar ulang
        </button>
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";

export default function ReadingMode({ children }: { children: React.ReactNode }) {
  const [scale, setScale] = useState(1);
  const [wide, setWide] = useState(false);
  const dec = () => setScale(Math.max(0.9, Number((scale - 0.1).toFixed(1))));
  const inc = () => setScale(Math.min(1.3, Number((scale + 0.1).toFixed(1))));
  return (
    <div className={`reading-mode${wide ? " is-wide" : ""}`} style={{ "--reading-scale": scale } as React.CSSProperties} data-testid="reading-mode">
      <div className="reading-content">
        <div className="reading-controls" role="group" aria-label="Mode baca">
          <span>Mode baca</span>
          <div className="seg">
            <button type="button" onClick={() => setWide(false)} aria-pressed={!wide}>Kolom sempit</button>
            <button type="button" onClick={() => setWide(true)} aria-pressed={wide}>Kolom lebar</button>
          </div>
          <span className="scale-ctrl">
            <button type="button" onClick={dec} aria-label="Perkecil teks">−</button>
            <b>{Math.round(scale * 100)}%</b>
            <button type="button" onClick={inc} aria-label="Perbesar teks">+</button>
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

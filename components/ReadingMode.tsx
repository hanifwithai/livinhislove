"use client";

import { useState } from "react";

export default function ReadingMode({ children }: { children: React.ReactNode }) {
  const [scale, setScale] = useState(1);
  const [wide, setWide] = useState(false);
  return (
    <div className={`reading-mode${wide ? " is-wide" : ""}`} style={{ "--reading-scale": scale } as React.CSSProperties} data-testid="reading-mode">
      <div className="reading-controls">
        <span>Mode baca</span>
        <button onClick={() => setScale(Math.max(0.9, Number((scale - 0.1).toFixed(1))))} aria-label="Perkecil teks">−</button>
        <b>{Math.round(scale * 100)}%</b>
        <button onClick={() => setScale(Math.min(1.3, Number((scale + 0.1).toFixed(1))))} aria-label="Perbesar teks">+</button>
        <button onClick={() => setWide(!wide)}>{wide ? "Kolom sempit" : "Kolom lebar"}</button>
      </div>
      <div className="prose-head">{children}</div>
    </div>
  );
}

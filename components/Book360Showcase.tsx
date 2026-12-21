"use client";

import { useRef, useState } from "react";
import { imageUrl } from "@/lib/storage";

type Book360CommonProps = {
  title: string;
  author: string;
  coverFront: string;
  coverSpine: string;
  coverBack: string;
  style?: React.CSSProperties;
};

/**
 * Book 360 visual stage only (no control buttons).
 * Accepts external pause state and wrap ref so a parent can control playback
 * and place the beam border around just this element.
 */
export function Book360Stage({
  title,
  author,
  coverFront,
  coverSpine,
  coverBack,
  style,
  paused: pausedProp,
  wrapRef: wrapRefProp,
}: Book360CommonProps & {
  paused?: boolean;
  wrapRef?: React.RefObject<HTMLDivElement>;
}) {
  const internalWrapRef = useRef<HTMLDivElement>(null);
  const [internalPaused, setInternalPaused] = useState(false);

  const wrapRef = wrapRefProp ?? internalWrapRef;
  const paused = pausedProp ?? internalPaused;

  const togglePause = () => {
    if (typeof paused === "boolean" && paused === internalPaused) {
      // controlled mode: parent handles toggling
      return;
    }
    setInternalPaused((p) => !p);
  };

  const restart = () => {
    const el = wrapRef.current;
    if (!el) return;
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
  };

  return (
    <main
      className="book360-stage"
      style={{ "--turn-duration": "35s", ...style } as React.CSSProperties}
    >
      <section className="book360-scene" aria-label="Mockup buku 3D berputar 360 derajat">
        <div
          ref={wrapRef}
          className={`book360-wrap${paused ? " paused" : ""}`}
          id="bookWrap"
          onDoubleClick={restart}
        >
          <div className="book360-book">
            <div className="book360-face book360-front">
              <img src={encodeURI(imageUrl(coverFront))} alt="Cover depan novel" />
            </div>
            <div className="book360-face book360-back">
              <img src={encodeURI(imageUrl(coverBack))} alt="Cover belakang novel" />
            </div>
            <div className="book360-face book360-spine">
              <img src={encodeURI(imageUrl(coverSpine))} alt="Punggung buku" />
            </div>
            <div className="book360-face book360-fore-edge" aria-label="Tepi halaman buku" />
            <div className="book360-face book360-top" />
            <div className="book360-face book360-bottom" />
          </div>
        </div>
      </section>
    </main>
  );
}

/**
 * Control buttons for Book360. Accepts handlers so a parent can wire them up
 * independently from the stage.
 */
export function Book360Controls({
  paused,
  onPauseToggle,
  onSpecOpen,
  onRestart,
}: {
  paused?: boolean;
  onPauseToggle?: () => void;
  onSpecOpen?: () => void;
  onRestart?: () => void;
}) {
  return (
    <div className="book360-controls">
      <button
        type="button"
        className="book360-btn"
        onClick={onPauseToggle}
      >
        {paused ? "Lanjutkan putaran" : "Jeda putaran"}
      </button>
      {onSpecOpen && (
        <button type="button" className="book360-btn book360-spec" onClick={onSpecOpen}>
          Spesifikasi Novel
        </button>
      )}
      <button type="button" className="book360-btn" onClick={onRestart}>
        Putar ulang
      </button>
    </div>
  );
}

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
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);

  const restart = () => {
    const el = wrapRef.current;
    if (!el) return;
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
  };

  return (
    <div className="book360-showcase">
      <Book360Stage
        title={title}
        author={author}
        coverFront={coverFront}
        coverSpine={coverSpine}
        coverBack={coverBack}
        paused={paused}
        wrapRef={wrapRef as React.RefObject<HTMLDivElement>}
      />
      <Book360Controls
        paused={paused}
        onPauseToggle={() => setPaused((p) => !p)}
        onSpecOpen={onSpecOpen}
        onRestart={restart}
      />
    </div>
  );
}

"use client";
import { useEffect } from "react";
import { SignatureMark } from "./ui/SignatureMark";

// Real SVG ink strokes; the last swash and dot complete before the fade.
const INTRO_MS = 5850;
export function Landing({ onComplete }) {
  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setTimeout(() => onComplete({ transferInk: !media.matches }), media.matches ? 80 : INTRO_MS);
    const onKey = (e) => { if (e.key === "Escape") onComplete({ transferInk: false }); };
    document.addEventListener("keydown", onKey);
    return () => { clearTimeout(timer); document.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; };
  }, [onComplete]);
  return (
    <div className="signature-intro editorial-intro" aria-label="Laxman Bhandari, introduction">
      <SignatureMark animated className="intro-calligraphy" />
      <button type="button" className="signature-skip" onClick={() => onComplete({ transferInk: false })}>Skip intro</button>
    </div>
  );
}

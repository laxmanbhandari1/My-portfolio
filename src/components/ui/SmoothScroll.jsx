"use client";
import { useEffect } from "react";

// Native scrolling keeps input on the browser compositor. Pause all
// repeating decorative motion as soon as its scene leaves the viewport.
export function SmoothScroll() {
  useEffect(() => {
    const scenes = [...document.querySelectorAll(".hero2,.marquee,.solar-stage")];
    const visible = new Set();
    const sync = () => scenes.forEach(el => { el.dataset.motion = visible.has(el) && !document.hidden ? "on" : "off"; });
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target);
      sync();
    });
    scenes.forEach(el => io.observe(el));
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);
  return null;
}

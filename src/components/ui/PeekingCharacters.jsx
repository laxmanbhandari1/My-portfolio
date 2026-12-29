"use client";
import { useEffect, useRef, useState } from "react";

const CAST = [
  { id: "brick", name: "Red", color: "#e85a4b", eye: "#251c18", mood: "curious" },
  { id: "paper", name: "Pip", color: "#f6ead7", eye: "#332b22", mood: "shy" },
  { id: "ink", name: "Ink", color: "#5a6377", eye: "#211f29", mood: "calm" },
  { id: "sun", name: "Sunny", color: "#e4ad55", eye: "#412b17", mood: "cheerful" },
];

// CSS variables move independent head/eye layers; no React rerender on pointer
// movement. Characters only listen and animate when their stage is visible.
export function PeekingCharacters({ focusField, typing, status }) {
  const wrap = useRef(null), frame = useRef(0), active = useRef(false);
  const point = useRef(null), focus = useRef({ focusField, typing });
  const [reaction, setReaction] = useState("");
  const [live, setLive] = useState("");
  const timer = useRef(0);
  useEffect(() => { focus.current = { focusField, typing }; }, [focusField, typing]);
  useEffect(() => {
    const node = wrap.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(pointer: fine)");
    if (!node) return;
    const chars = Array.from(node.querySelectorAll(".contact-character"));
    const faces=chars.map(c=>c.querySelector(".character-face"));
    const draw = () => {
      frame.current = 0;
      if (!active.current || reduce.matches || document.hidden) return;
      const f = focus.current;
      const field = f.focusField && document.getElementById(`contact-${f.focusField}`);
      let target = point.current;
      if (f.typing && field) { const r = field.getBoundingClientRect(); target = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
      if (!target && field) { const r = field.getBoundingClientRect(); target = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
      const rects=faces.map(face=>face.getBoundingClientRect());
      chars.forEach((char, i) => {
        const r = rects[i];
        const dx = target ? target.x - r.left - r.width / 2 : 0;
        const dy = target ? target.y - r.top - r.height / 2 : 0;
        const norm = Math.max(65, Math.hypot(dx, dy));
        char.style.setProperty("--gaze-x", `${Math.max(-4.2, Math.min(4.2, dx / norm * (4.5 + i * .15)))}px`);
        char.style.setProperty("--gaze-y", `${Math.max(-3.5, Math.min(3.5, dy / norm * 3.8))}px`);
        char.style.setProperty("--head-turn", `${dx / norm * (3.3 + i * .3)}deg`);
      });
    };
    const schedule = () => { if (active.current && !frame.current) frame.current = requestAnimationFrame(draw); };
    const move = (e) => { if (!fine.matches || !active.current) return; point.current = { x: e.clientX, y: e.clientY }; schedule(); };
    const leave = () => { point.current = null; schedule(); };
    const observer = new IntersectionObserver(([entry]) => { active.current = entry.isIntersecting; node.dataset.visible = String(active.current); if (active.current) schedule(); }, { rootMargin: "30px" });
    observer.observe(node);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    node.addEventListener("character-look", schedule);
    return () => { observer.disconnect(); window.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); node.removeEventListener("character-look", schedule); cancelAnimationFrame(frame.current); clearTimeout(timer.current); };
  }, []);
  useEffect(() => { wrap.current?.dispatchEvent(new Event("character-look")); }, [focusField, typing]);
  function greet(id, name) {
    clearTimeout(timer.current);
    setReaction(id);
    setLive(`${name} waves hello.`);
    timer.current = setTimeout(() => { setReaction(""); setLive(""); }, 1100);
  }
  const state = status === "done" ? "celebrate" : status === "sending" ? "sending" : status === "error" ? "concern" : typing ? "typing" : focusField ? "listening" : "idle";
  return (
    <div className="contact-companions">
      <div className="character-stage" ref={wrap} data-state={state} data-visible="false">
        <div className="character-platform" />
        {CAST.map((c, i) => (
          <button type="button" key={c.id} className={`contact-character character-${c.id}`} style={{ "--body-color": c.color, "--eye-color": c.eye, "--i": i }}
            data-reacting={reaction === c.id ? "true" : "false"} data-mood={c.mood} aria-label={`Say hello to ${c.name}`} onClick={() => greet(c.id, c.name)}>
            <span className="character-pose">
              <span className="character-arm left" /><span className="character-arm right" />
              <span className="character-body">
                <span className="character-face">
                  <span className="character-brow left" /><span className="character-brow right" />
                  <span className="character-eyes"><span className="character-eye"><i /></span><span className="character-eye"><i /></span></span>
                  <span className="character-mouth" /><span className="character-cheek left" /><span className="character-cheek right" />
                </span>
              </span>
              <span className="character-foot left" /><span className="character-foot right" />
            </span>
          </button>
        ))}
      </div>
      <span className="character-note">Say hello <span aria-hidden="true">↗</span></span>
      <span className="sr-only" aria-live="polite">{live}</span>
    </div>
  );
}

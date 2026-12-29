"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { playPaperTurn } from "@/lib/siteAudio";
import { SoundControl } from "./SoundControl";

const segmentsFor = columns => columns === 1 ? 7 : 11;
const PAGE_MS = 1050;
const ease = (t) => t < .5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;

// A single flexible leaf tessellated into narrow, double-sided paper strips.
// Integrating their local angles gives an actual paper bend instead of a
// flat card rotating through space. Only the moving leaf is animated.
export function PageTurnBook({ pages, label, variant = "journal" }) {
  const stage = useRef(null), leaf = useRef(null), frame = useRef(0);
  const [compact, setCompact] = useState(false);
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const indexRef = useRef(0), busy = useRef(false), touch = useRef(null);
  const columns = compact ? 1 : 2;

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const narrow = el.clientWidth < 680;
      setCompact(narrow);
      setSize({ w: el.clientWidth, h: el.clientHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const next = compact ? indexRef.current : Math.floor(indexRef.current / 2) * 2;
    if (!turn) { indexRef.current = next; setIndex(next); }
  }, [compact, turn]);

  const go = (dir) => {
    if (busy.current) return;
    const from = indexRef.current;
    const to = from + dir * columns;
    if (to < 0 || to >= pages.length) return;
    playPaperTurn(dir);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !size.w) {
      indexRef.current = to; setIndex(to); return;
    }
    busy.current = true;
    setTurn({ from, to, dir, columns });
  };

  useLayoutEffect(() => {
    if (!turn || !leaf.current) return;
    const strips = Array.from(leaf.current.querySelectorAll(".book-strip"));
        const w = size.w / turn.columns;
    const segments = strips.length;
    const step = w / segments;
    const shadow=stage.current?.querySelector(".book-shadow-cast");
    const sign = turn.dir > 0 ? 1 : -1;
    const begin = performance.now();
    const finish = () => {
      indexRef.current = turn.to;
      setIndex(turn.to); setTurn(null); busy.current = false;
    };
    function draw(now) {
      const t = Math.min(1, (now - begin) / PAGE_MS);
      const p = ease(t);
      const bend = Math.sin(Math.PI * p) * 1.65;
      let x = 0, z = 0;
      for (let i = 0; i < strips.length; i++) {
        const u = (i + .5) / segments;
        const theta = Math.max(0,Math.min(Math.PI,Math.PI * p + bend * (u - .42)));
        const strip = strips[i];
        const lift = -Math.sin(Math.PI*p)*u*u*3;
        strip.style.transform = `translate3d(${sign*x}px,${lift}px,${z}px) rotateY(${-sign*theta}rad)`;

        x += Math.cos(theta) * step;
        z += Math.sin(theta) * step;
      }
      if(shadow)shadow.style.opacity=String(Math.sin(Math.PI*p)*.23);
      if (t < 1) frame.current = requestAnimationFrame(draw);
      else finish();
    }
    draw(begin);
    return () => cancelAnimationFrame(frame.current);
  }, [turn, size.w]);
  // A breakpoint switch while a leaf is moving settles it at its intended page.
  useEffect(() => {
    if (turn && turn.columns !== columns) {
      cancelAnimationFrame(frame.current);
      const to = columns === 2 ? Math.floor(turn.to / 2) * 2 : turn.to;
      indexRef.current = to; setIndex(to); setTurn(null); busy.current = false;
    }
  }, [columns, turn]);

  const content = (n, side, clone = false) => (
    <div className={`book-page ${side}`} aria-hidden={clone ? "true" : undefined}>
      <div className="book-page-content">{pages[n] || <div className="book-end-mark">LB<span>.</span></div>}</div>
      {n < pages.length && <div className="book-folio">{String(n + 1).padStart(2, "0")}</div>}
    </div>
  );
  let visible = compact ? [index] : [index, index + 1];
  if (turn) visible = turn.columns === 1 ? [turn.to] : turn.dir > 0 ? [turn.from, turn.to + 1] : [turn.to, turn.from + 1];
  const segments=segmentsFor(turn?.columns || columns);
  const width = size.w / (turn?.columns || columns), stripW = width / segments;
  const front = turn ? (turn.columns === 1 || turn.dir < 0 ? turn.from : turn.from + 1) : 0;
  const back = turn ? (turn.dir > 0 ? turn.to : turn.to + 1) : 0;
  const side = turn?.dir > 0 ? "right" : "left";
  const swipeStart = (e) => { if (e.pointerType === "touch" && !e.target.closest("a,button")) touch.current = { x: e.clientX, y: e.clientY }; };
  const swipeEnd = (e) => {
    if (!touch.current) return;
    const dx = e.clientX - touch.current.x, dy = e.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) go(dx < 0 ? 1 : -1);
  };
  return (
    <div className={`page-turn-book book-${variant}`} role="region" aria-label={label}
      onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(e.key === "ArrowRight" ? 1 : -1); } }}>
      <div className={`book-shell ${compact ? "book-single" : "book-spread"}`}>
        <span className="book-ribbon" aria-hidden="true" />
        <div ref={stage} className="book-stage" onPointerDown={swipeStart} onPointerUp={swipeEnd} onPointerCancel={() => { touch.current = null; }}>
          <div className="book-base" aria-hidden={turn ? "true" : undefined} inert={turn ? "" : undefined}>
            {visible.map((n, i) => <div className="book-base-half" key={i}>{content(n, compact ? "single" : i ? "right" : "left")}</div>)}
          </div>
          {turn && <div className={`book-shadow-cast cast-${side}`} aria-hidden="true" />}
          {turn && size.w > 0 && (
            <div className={`book-leaf turn-${side}`} ref={leaf} aria-hidden="true" inert=""
              style={{ "--leaf-width": `${width}px`, "--leaf-height": `${size.h}px`, "--hinge": `${turn.columns === 1 ? (turn.dir > 0 ? 0 : size.w) : size.w / 2}px` }}>
              {Array.from({ length: segments }, (_, i) => {
                const frontOffset = (turn.dir > 0 ? i : segments - 1 - i) * stripW;
                const backOffset = (turn.dir > 0 ? segments - 1 - i : i) * stripW;
                return (
                  <div className="book-strip" key={i} style={{ width: stripW + .80, "--paper-shade": String(.035 + .055 * i / segments), left: turn.dir > 0 ? 0 : -stripW, transformOrigin: turn.dir > 0 ? "left center" : "right center" }}>
                    <div className="book-strip-face face-front"><div className="book-strip-print" style={{ left: -frontOffset }}>{content(front, compact ? "single" : side, true)}</div><i /></div>
                    <div className="book-strip-face face-back"><div className="book-strip-print" style={{ left: -backOffset }}>{content(back, compact ? "single" : side === "right" ? "left" : "right", true)}</div><i /></div>
                  </div>
                );
              })}
            </div>
          )}
          {!compact && <div className="book-gutter" aria-hidden="true" />}
        </div>
      </div>
      <div className="book-controls">
        <button className="book-prev" type="button" onClick={() => go(-1)} disabled={index === 0} aria-disabled={turn ? true : undefined} aria-label="Previous page"><span aria-hidden="true">←</span><span className="book-control-label">Previous</span></button>
        <div className="book-status"><span className="book-position" aria-live="polite">Page {index + 1}{!compact && index + 1 < pages.length ? `–${index + 2}` : ""} of {pages.length}</span><SoundControl /></div>
        <button className="book-next" type="button" onClick={() => go(1)} disabled={index + columns >= pages.length} aria-disabled={turn ? true : undefined} aria-label="Next page"><span className="book-control-label">Next</span><span aria-hidden="true">→</span></button>
      </div>
    </div>
  );
}

"use client";
import { useEffect, useRef } from "react";
import { SignatureMark } from "./ui/SignatureMark";

export function Hero({ play = true, inkInTransit = false }) {
  const root = useRef(null), collage = useRef(null), photo = useRef(null);
  useEffect(() => {
    if (!play) return;
    const hero=root.current, layers=collage.current, card=photo.current;
    const fine=matchMedia("(min-width: 851px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let bounds=null, frame=0, x=0, y=0;
    let unlocked=false;
    const timer=setTimeout(()=>{unlocked=true;},1600);
    const draw=()=>{
      frame=0;
      if(!bounds||!unlocked||!fine.matches)return;
      const dx=Math.max(-1,Math.min(1,(x-bounds.left)/bounds.width*2-1));
      const dy=Math.max(-1,Math.min(1,(y-bounds.top)/bounds.height*2-1));
      layers.style.translate=`${dx*7}px ${dy*4}px`;
      card.style.translate=`${dx*-4}px ${dy*-3}px`;
    };
    const move=e=>{
      if(!fine.matches||!unlocked||e.pointerType!=="mouse")return;
      if(!bounds)bounds=hero.getBoundingClientRect();
      x=e.clientX;y=e.clientY;
      if(!frame)frame=requestAnimationFrame(draw);
    };
    const reset=()=>{
      cancelAnimationFrame(frame);frame=0;bounds=null;
      layers.style.translate="0px 0px";card.style.translate="0px 0px";
    };
    hero.addEventListener("pointermove",move,{passive:true});
    hero.addEventListener("pointerleave",reset);
    window.addEventListener("resize",reset,{passive:true});
    fine.addEventListener("change",reset);
    document.addEventListener("visibilitychange",reset);
    return ()=>{
      clearTimeout(timer);reset();
      hero.removeEventListener("pointermove",move);hero.removeEventListener("pointerleave",reset);
      window.removeEventListener("resize",reset);fine.removeEventListener("change",reset);
      document.removeEventListener("visibilitychange",reset);
    };
  },[play]);
  return (
    <section className="editorial-hero" id="top" ref={root} data-ready={String(play)} data-ink-flight={String(inkInTransit)} aria-label="Home">
      <div className="editorial-horizon" aria-hidden="true" />
      <div className="editorial-layout">
        <div className="editorial-copy">
          <h1 className="editorial-headline">
            <span className="editorial-line line-creative"><span>Creative
              <svg className="editorial-spark" viewBox="0 0 58 55" aria-hidden="true"><circle className="editorial-spark-dot" data-hero-dot="true" cx="3.5" cy="35" r="3.5" fill="currentColor"/><path className="editorial-spark-rays" pathLength="1" d="M5 18 18 2M18 29 40 20M21 42 39 46" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"/></svg>
            </span></span>
            <span className="editorial-line line-developer"><span>Developer &amp;</span></span>
            <span className="editorial-line line-designer"><span>Designer</span></span>
          </h1>
          <div className="editorial-actions">
            <a className="editorial-work" href="#work">View My Work</a>
            <div className="editorial-handmark" aria-label="Laxman Bhandari">
              <SignatureMark />
            </div>
          </div>
        </div>
        <div className="editorial-collage" ref={collage}>
          <div className="editorial-paper" aria-hidden="true"/>
          <div className="editorial-paper-circle" aria-hidden="true"/>
          <picture className="editorial-portrait">
            <source media="(max-width: 850px)" srcSet="/editorial/portrait-mobile.webp"/>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/editorial/portrait.webp" alt="Laxman Bhandari, wearing a maroon embroidered kurta, with arms crossed" width="767" height="1368" fetchPriority="high" decoding="async" draggable="false"/>
          </picture>
          <figure className="editorial-polaroid" ref={photo} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/editorial/himalaya-small.webp" alt="" width="600" height="400" decoding="async" draggable="false"/>
          </figure>
        </div>
      </div>
    </section>
  );
}

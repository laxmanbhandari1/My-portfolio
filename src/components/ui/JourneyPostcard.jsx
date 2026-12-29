/* eslint-disable @next/next/no-img-element -- pre-compressed local WebP assets with fixed frames */
"use client";
import { useEffect, useRef, useState } from "react";

const FROM = "/editorial/himalaya-small.webp";
const TO = "/editorial/london.webp";
const routePath = "M18 35C92 0 166 0 240 35";
const clamp = v => Math.max(0, Math.min(1,v));

// Along this cubic the x control points are evenly spaced, so x is linear.
// The dot always lands on the visible curve, even on touch screens.
function routePoint(t) {
  const u=1-t;
  return {x:18+222*t,y:35*(u*u*u+t*t*t)};
}

export function JourneyPostcard({ triggerRef, onProgress, onOpenChange }) {
  const [phase,setPhase] = useState("closed");
  const [place,setPlace] = useState("nepal");
  const [visited,setVisited] = useState(false);
  const progress=useRef(0), currentPlace=useRef("nepal");
  const route=useRef(null), dot=useRef(null), trail=useRef(null), slider=useRef(null);
  const sheetPhoto=useRef(null), coverPhoto=useRef(null), closeRef=useRef(null);
  const frame=useRef(0), pending=useRef(0), pointer=useRef(null), bounds=useRef(null), closeTimer=useRef(0);
  const isOpen=phase !== "closed";

  function paint(value) {
    const v=clamp(value);
    progress.current=v;
    const point=routePoint(v);
    dot.current?.setAttribute("cx",String(point.x));
    dot.current?.setAttribute("cy",String(point.y));
    trail.current?.setAttribute("stroke-dashoffset",String(1-v));
    if(sheetPhoto.current) sheetPhoto.current.style.opacity=String(v);
    if(coverPhoto.current) coverPhoto.current.style.opacity=String(v);
    if(slider.current){
      slider.current.value=String(Math.round(v*100));
      slider.current.setAttribute("aria-valuetext",v===0?"Nepal":v===1?"London":v<.5?"From Nepal":"Towards London");
    }
    onProgress(v);
    const next=v<.5?"nepal":"london";
    if(next!==currentPlace.current){currentPlace.current=next;setPlace(next);}
  }
  function schedule(value) {
    pending.current=clamp(value);
    if(!frame.current) frame.current=requestAnimationFrame(()=>{
      frame.current=0;paint(pending.current);
    });
  }
  function jump(value){cancelAnimationFrame(frame.current);frame.current=0;paint(value);}
  const open=()=>{
    if(isOpen)return;
    setVisited(true);setPhase("open");onOpenChange(true);
  };
  function close(restoreFocus=true,instant=false) {
    if(phase!=="open")return;
    cancelAnimationFrame(frame.current);frame.current=0;pointer.current=null;bounds.current=null;
    setPhase("closing");
    const complete=()=>{
      setPhase("closed");onOpenChange(false);
      if(restoreFocus)requestAnimationFrame(()=>triggerRef.current?.focus({preventScroll:true}));
    };
    clearTimeout(closeTimer.current);
    if(instant||matchMedia("(prefers-reduced-motion: reduce)").matches)complete();
    else closeTimer.current=setTimeout(complete,380);
  }

  useEffect(()=>{
    if(phase!=="open")return;
    paint(progress.current);
    const keyboard=e=>{if(e.key==="Escape"){e.preventDefault();close();}};
    document.addEventListener("keydown",keyboard);
    const raf=requestAnimationFrame(()=>closeRef.current?.focus({preventScroll:matchMedia("(min-width: 851px)").matches}));
    return ()=>{cancelAnimationFrame(raf);document.removeEventListener("keydown",keyboard);};
    // The open effect synchronizes newly mounted SVG and input elements.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[phase]);
  useEffect(()=>()=>{cancelAnimationFrame(frame.current);clearTimeout(closeTimer.current);},[]);

  function moveToPointer(e){
    if(!bounds.current)return;
    const r=bounds.current;
    const svgX=(e.clientX-r.left)/r.width*258;
    schedule((svgX-18)/222);
  }
  function pointerDown(e){
    if(phase!=="open"||pointer.current!==null||e.button!==0)return;
    e.preventDefault();
    pointer.current=e.pointerId;
    bounds.current=route.current.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    slider.current?.focus({preventScroll:true});
    moveToPointer(e);
  }
  function pointerMove(e){if(pointer.current===e.pointerId)moveToPointer(e);}
  function pointerEnd(e){
    if(pointer.current!==e.pointerId)return;
    if(e.type==="pointerup"){
      moveToPointer(e);
      cancelAnimationFrame(frame.current);frame.current=0;paint(pending.current);
    }
    pointer.current=null;bounds.current=null;
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  }

  return <>
    <button ref={triggerRef} type="button" className="editorial-polaroid journey-trigger"
      data-open={String(isOpen)} aria-expanded={isOpen} aria-controls="hero-journey-note"
      aria-label="Unfold my Nepal to London journey" onClick={open} disabled={isOpen}>
      <span className="journey-cover-visual">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={FROM} alt="" width="600" height="400" decoding="async" draggable="false"/>
        {visited && <img ref={coverPhoto} className="journey-cover-london" src={TO} alt="" width="1200" height="800" decoding="async" draggable="false" style={{opacity:progress.current}}/>}
      </span>
      <span className="journey-cover-caption"><span aria-hidden="true"/> My journey <span className="journey-fold-mark" aria-hidden="true">↗</span></span>
    </button>
    {isOpen && (
      <section id="hero-journey-note" className="journey-note" data-phase={phase} aria-label="From Nepal to London">
        <header className="journey-note-top">
          <span className="journey-note-kicker">A little of my story</span>
          <button type="button" className="journey-note-close" ref={closeRef} onClick={()=>close()} aria-label="Fold postcard back">Fold back <span aria-hidden="true">×</span></button>
        </header>
        <div className="journey-note-print">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={FROM} alt="" width="600" height="400" decoding="async" draggable="false"/>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={sheetPhoto} className="journey-print-london" src={TO} alt="" width="1200" height="800" decoding="async" draggable="false"/>
          <span className="journey-photo-label">{place==="nepal"?"The Himalayas":"Westminster · London"}</span>
        </div>
        <div className="journey-note-leaf">
          <div className="journey-story" aria-live="polite">
            <span className="journey-story-place">{place==="nepal"?"Roots in Nepal":"Life in London"}</span>
            <p>{place==="nepal"?"From the land of mountains.":"Building for the world."}</p>
          </div>
          <div className="journey-route" ref={route}
            onPointerDown={pointerDown} onPointerMove={pointerMove}
            onPointerUp={pointerEnd} onPointerCancel={pointerEnd}
            onLostPointerCapture={()=>{pointer.current=null;bounds.current=null;}}>
            <svg viewBox="0 0 258 48" preserveAspectRatio="none" aria-hidden="true">
              <path d={routePath} fill="none" stroke="#a69f97" strokeWidth="1.25" strokeDasharray="3 4"/>
              <path ref={trail} d={routePath} fill="none" stroke="#870f20" strokeWidth="1.7" pathLength="1" strokeDasharray="1" strokeDashoffset="1" strokeLinecap="round"/>
              <circle cx="18" cy="35" r="3" fill="#ede0d0" stroke="#74675e" strokeWidth="1"/>
              <circle cx="240" cy="35" r="3" fill="#ede0d0" stroke="#74675e" strokeWidth="1"/>
              <circle ref={dot} className="journey-ink-dot" cx="18" cy="35" r="5.6" fill="#870f20" stroke="#fffdf8" strokeWidth="1.3"/>
            </svg>
            <input ref={slider} type="range" min="0" max="100" step="1" defaultValue={Math.round(progress.current*100)}
              className="journey-slider" aria-label="Move from Nepal to London" aria-valuetext="Nepal"
              onChange={e=>jump(Number(e.target.value)/100)}/>
          </div>
          <div className="journey-route-ends">
            <button type="button" onClick={()=>jump(0)} className={place==="nepal"?"active":""}>Nepal</button>
            <span>Drag the ink dot</span>
            <button type="button" onClick={()=>jump(1)} className={place==="london"?"active":""}>London</button>
          </div>
          <a className="journey-story-link" href="#about" onClick={()=>close(false,true)}>Read my story <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    )}
  </>;
}

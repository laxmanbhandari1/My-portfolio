"use client";
import { useEffect, useRef } from "react";
export function Cursor() {
  const dotRef = useRef(null), ringRef = useRef(null);
  useEffect(() => {
    if (!matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches) return;
    const root = document.documentElement, dot = dotRef.current, ring = ringRef.current;
    let x=0,y=0,rx=0,ry=0,hover=false,scale=1,raf=0,shown=false;
    const draw=()=>{
      raf=0;
      rx+=(x-rx)*.25; ry+=(y-ry)*.25; scale+=((hover?1.68:1)-scale)*.25;
      dot.style.transform=`translate3d(${x}px,${y}px,0)`;
      ring.style.transform=`translate3d(${rx}px,${ry}px,0) scale(${scale})`;
      if(shown && (Math.abs(x-rx)+Math.abs(y-ry)>.15 || Math.abs(scale-(hover?1.68:1))>.01)) raf=requestAnimationFrame(draw);
    };
    const move=e=>{
      if(e.pointerType==="touch")return;
      x=e.clientX;y=e.clientY;
      if(!shown){rx=x;ry=y;shown=true;root.classList.add("has-cursor");root.classList.remove("cursor-hidden");}
      const next=!!e.target.closest?.("a,button,[data-cursor]");
      if(hover!==next){hover=next;root.classList.toggle("cursor-hover",hover);}
      if(!raf)raf=requestAnimationFrame(draw);
    };
    const hide=()=>{shown=false;root.classList.remove("has-cursor","cursor-hover");root.classList.add("cursor-hidden");hover=false;cancelAnimationFrame(raf);raf=0;};
    document.addEventListener("pointermove",move,{passive:true});
    document.addEventListener("pointerleave",hide);
    window.addEventListener("blur",hide);
    root.classList.add("cursor-hidden");
    return ()=>{hide();document.removeEventListener("pointermove",move);document.removeEventListener("pointerleave",hide);window.removeEventListener("blur",hide);root.classList.remove("cursor-hidden");};
  },[]);
  return <><div ref={ringRef} className="cursor-ring" aria-hidden="true"/><div ref={dotRef} className="cursor-dot" aria-hidden="true"/></>;
}

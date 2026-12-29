"use client";
import {useEffect,useRef} from "react";

// No spring, global scroll watcher or continuous frame loop. Native sticky
// positioning, with one composited track update only while it is onscreen.
export function HorizontalScroll({ children, panelCount=3 }) {
  const ref=useRef(null),track=useRef(null),sticky=useRef(null);
  useEffect(()=>{
    let visible=false,raf=0,range=1,travel=0;
    const mobile=matchMedia("(max-width: 760px), (prefers-reduced-motion: reduce)");
    const draw=()=>{
      raf=0;
      if(mobile.matches){track.current.style.transform="none";return;}
      const p=Math.max(0,Math.min(1,-ref.current.getBoundingClientRect().top/range));
      track.current.style.transform=`translate3d(${-p*travel}px,0,0)`;
    };
    const request=()=>{if(visible&&!raf&&!document.hidden)raf=requestAnimationFrame(draw);};
    const measure=()=>{range=Math.max(1,ref.current.offsetHeight-sticky.current.offsetHeight);travel=Math.max(0,track.current.scrollWidth-sticky.current.clientWidth);draw();};
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;track.current.style.willChange=visible&&!mobile.matches?"transform":"auto";draw();});
    const ro=new ResizeObserver(measure);
    io.observe(ref.current);ro.observe(ref.current);ro.observe(sticky.current);
    window.addEventListener("scroll",request,{passive:true});
    window.addEventListener("resize",measure,{passive:true});
    mobile.addEventListener("change",measure);document.addEventListener("visibilitychange",request);
    measure();
    return ()=>{io.disconnect();ro.disconnect();cancelAnimationFrame(raf);window.removeEventListener("scroll",request);window.removeEventListener("resize",measure);mobile.removeEventListener("change",measure);document.removeEventListener("visibilitychange",request);};
  },[]);
  return <section ref={ref} className="h-scroll" style={{height:`${panelCount*100}vh`}}><div className="h-sticky" ref={sticky}><div className="h-track" ref={track}>{children}</div></div></section>;
}

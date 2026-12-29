"use client";
import { useEffect, useRef } from "react";
export function ScrollProgress() {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0, max = 1, previous = -1;
    const draw = () => {
      raf = 0;
      const value = Math.max(0, Math.min(1, window.scrollY / max));
      if (previous !== value) {ref.current.style.transform = `scaleX(${value})`;previous = value;}
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const measure = () => {max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); request();};
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("resize", measure, {passive:true});
    window.addEventListener("scroll", request, {passive:true});
    measure();
    return () => {observer.disconnect();cancelAnimationFrame(raf);window.removeEventListener("resize",measure);window.removeEventListener("scroll",request);};
  }, []);
  return <div className="scroll-progress" ref={ref} style={{transform:"scaleX(0)"}} aria-hidden="true"/>;
}

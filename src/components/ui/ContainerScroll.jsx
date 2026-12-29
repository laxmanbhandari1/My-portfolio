"use client";
import { useEffect,useRef } from "react";
export function ContainerScroll({ titleComponent, children }) {
  const ref=useRef(null);
  useEffect(()=>{
    const el=ref.current;
    const io=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){el.dataset.revealed="true";io.disconnect();}},{threshold:.12});
    io.observe(el);return ()=>io.disconnect();
  },[]);
  return <div className="tilt-scene" ref={ref}><div className="tilt-perspective"><div className="tilt-title">{titleComponent}</div><div className="tilt-card"><div className="tilt-inner">{children}</div></div></div></div>;
}

"use client";
import { useEffect, useState } from "react";
import { navLinks } from "@/lib/data";

const links = [{href:"#top",label:"Home"}, ...navLinks.filter(l=>l.href!=="#top"&&l.href!=="#contact"), {href:"#contact",label:"Contact"}];
export function Nav({article=false}) {
  const [active,setActive]=useState(article?"blog":"top");
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    const sections=links.map(l=>document.getElementById(l.href.slice(1))).filter(Boolean);
    const contained=new Set();
    const io=new IntersectionObserver(entries=>{
      entries.forEach(e=>e.isIntersecting?contained.add(e.target):contained.delete(e.target));
      const first=sections.find(s=>contained.has(s));
      if(first)setActive(first.id);
    },{rootMargin:"-15% 0px -70% 0px",threshold:0});
    sections.forEach(el=>io.observe(el));
    return ()=>io.disconnect();
  },[]);
  useEffect(()=>{
    const close=e=>{if(e.key==="Escape")setOpen(false);};
    document.addEventListener("keydown",close);
    return ()=>document.removeEventListener("keydown",close);
  },[]);
  return (
    <nav className="editorial-nav" aria-label="Primary">
      <div className="editorial-nav-inner">
        <a href={article?"/#top":"#top"} className="editorial-brand" aria-label="Laxman Bhandari, home" onClick={()=>{setActive("top");setOpen(false);}}>
          Laxman <span>Bhandari</span>
        </a>
        <div id="portfolio-nav-links" className="editorial-nav-links" data-open={String(open)}>
          {links.map(l=><a key={l.href} href={article?"/"+l.href:l.href} className={active===l.href.slice(1)?"active":""}
            aria-current={active===l.href.slice(1)?"location":undefined}
            onClick={()=>{setActive(l.href.slice(1));setOpen(false);}}>{l.label}</a>)}
        </div>
        <button type="button" className="editorial-menu" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} aria-controls="portfolio-nav-links" onClick={()=>setOpen(v=>!v)}><span/><span/></button>
      </div>
    </nav>
  );
}

"use client";
import { useEffect, useState, useRef } from "react";
import { profile, navLinks } from "@/lib/data";
import { HeritageWheel, HeritageFront } from "./ui/HeritageVectors";
import { londonClock, hourCrossed } from "@/lib/heritageClock";
import { ringHour } from "@/lib/siteAudio";
import { SoundControl } from "./ui/SoundControl";

export function HeritageFooter() {
  const footer = useRef(null);
  const bar = useRef(null);
  const [clockText, setClockText] = useState("");
  useEffect(() => {
    const node=footer.current;
    if(!node)return;
    const hourHand=node.querySelector("#nl-hour-hand"),minuteHand=node.querySelector("#nl-minute-hand");
    let lastLabel = "";
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    let last=Date.now(),lastRung=-1,visible=false;
    function updateClock() {
      const now=Date.now(),time=londonClock(new Date(now));
      if (visible || lastLabel !== time.label) {
        hourHand?.setAttribute("transform",`rotate(${time.hourAngle})`);
        minuteHand?.setAttribute("transform",`rotate(${time.minuteAngle})`);
      }
      if (lastLabel !== time.label) { lastLabel = time.label; setClockText(time.label); }
      const event=hourCrossed(last,now,lastRung);
      if(event){lastRung=event.key;ringHour(event.count);}
      last=now;
    }
    function syncMotion() {
      const play=visible&&!media.matches&&!document.hidden;
      node.dataset.running=String(play);
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncMotion();},{rootMargin:"0px"});
    observer.observe(node);
    updateClock();syncMotion();
    const timer=setInterval(updateClock,1000);
    const visibility=()=>{updateClock();syncMotion();};
    document.addEventListener("visibilitychange",visibility);
    media.addEventListener("change",syncMotion);
    return ()=>{clearInterval(timer);observer.disconnect();document.removeEventListener("visibilitychange",visibility);media.removeEventListener("change",syncMotion);delete node.dataset.running;};
  },[]);
  useEffect(() => {
    const root = footer.current, bottom = bar.current;
    if (!root || !bottom) return;
    const measure = () => {
      const height = Math.ceil(bottom.getBoundingClientRect().height);
      root.style.setProperty("--footer-bar-height", `${height}px`);
    };
    let resizeFrame;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(measure);
    });
    observer.observe(bottom);
    measure();
    return () => { observer.disconnect(); cancelAnimationFrame(resizeFrame); };
  }, []);
  return (
    <footer className="heritage-footer illustrated-footer" ref={footer} id="footer">
      <div className="heritage-art" aria-hidden="true">
        <HeritageWheel />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="heritage-layer heritage-landscape" src="/heritage/landscape-1440.webp" srcSet="/heritage/landscape-768.webp 768w, /heritage/landscape-1440.webp 1440w, /heritage/landscape-2172.webp 2172w" sizes="100vw" width="2172" height="495" alt="" loading="lazy" decoding="async" draggable="false" />
        <HeritageFront />
      </div>
      <div className="heritage-footer-wash" aria-hidden="true" />
      <div className="heritage-footer-inner">
        <div className="heritage-footer-grid">
          <div className="heritage-footer-brand">
            <a href="#top" aria-label="Back to home" className="footer-wordmark">laxmanbhandari<span>.</span></a>
            <p>From the land of mountains.<br />Building for the world.</p>
          </div>
          <div className="footer-nav-group">
            <h2>Explore</h2>
            <div className="footer-explore-links">{navLinks.map(link => <a href={link.href} key={link.href}>{link.label}</a>)}</div>
          </div>
          <div className="footer-nav-group">
            <h2>Get in touch</h2>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <div className="footer-social-links"><a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></div>
          </div>
          <a className="footer-back-top" href="#top" aria-label="Back to top">↑</a>
        </div>
        <div className="heritage-footer-bottom" ref={bar}>
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span className="footer-clock-label">London <span aria-hidden="true">·</span> <time>{clockText || "--:--"}</time></span>
          <SoundControl />
        </div>
      </div>
    </footer>
  );
}

"use client";
import { useState, useCallback, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Landing } from "./Landing";
import { Nav } from "./Nav";
import { Hero } from "./Hero";
import { StackStatement } from "./StackStatement";
import { About } from "./About";
import { Projects } from "./Projects";
import { SolarSkills } from "./SolarSkills";
import { Blog } from "./Blog";
import { Contact } from "./Contact";
import { HeritageFooter } from "./HeritageFooter";
import { SmoothScroll } from "./ui/SmoothScroll";
import { ScrollProgress } from "./ui/ScrollProgress";
import { Cursor } from "./ui/Cursor";
import { ChatWidget } from "./ChatWidget";
import { Marquee } from "./ui/Marquee";
import { Reveal } from "./ui/Reveal";
import { useSiteAudio } from "@/lib/siteAudio";

// One continuous entrance: the signature finishes and hands its ink dot to the hero.
export function Experience() {
  const [ready, setReady] = useState(false);
  const [flight, setFlight] = useState(null);
  const completed = useRef(false);
  useSiteAudio();
  const finishIntro = useCallback(({ transferInk = false } = {}) => {
    if (completed.current) return;
    completed.current = true;
    if (transferInk && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const from = document.querySelector("[data-intro-dot]");
      const to = document.querySelector("[data-hero-dot]");
      if (from && to) {
        const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
        // The headline is translated before the reveal. Remove that offset
        // from the target rectangle to land precisely in the final composition.
        const word = to.closest(".editorial-line")?.firstElementChild;
        const transform = word && getComputedStyle(word).transform;
        const matrix = transform && transform !== "none" ? new DOMMatrixReadOnly(transform) : null;
        const x = a.left + a.width / 2, y = a.top + a.height / 2;
        const tx = b.left + b.width / 2 - (matrix?.m41 || 0);
        const ty = b.top + b.height / 2 - (matrix?.m42 || 0);
        if (a.width > 0 && b.width > 0 && tx >= 0 && tx <= innerWidth && ty >= 0 && ty <= innerHeight) {
          from.style.visibility = "hidden";
          const size = a.width;
          setFlight({ x: x - size/2, y: y - size/2, size, dx: tx - x, dy: ty - y, scale: b.width/size });
        }
      }
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!flight) return;
    const clear = () => setFlight(null);
    const timer = setTimeout(clear, 1500);
    window.addEventListener("resize", clear, { once: true });
    return () => { clearTimeout(timer); window.removeEventListener("resize", clear); };
  }, [flight]);
  return (
    <>
      <SmoothScroll />
      <ScrollProgress />
      {ready && <Cursor />}
      <motion.main
        id="site"
        initial={false}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 0.65, ease: [0.22, 0.61, 0.36, 1] }}
        style={{ pointerEvents: ready ? "auto" : "none" }}
        aria-hidden={ready ? undefined : true}
        inert={ready ? undefined : ""}
      >
        <Nav />
        <Hero play={ready} inkInTransit={Boolean(flight)} />
        <StackStatement />
        <Marquee />
        <About />
        <Projects />
        <SolarSkills />
        <Reveal><Blog /></Reveal>
        <div className="heritage-experience">
          <Contact />
          <HeritageFooter />
        </div>
      </motion.main>
      {ready && <ChatWidget />}
      {flight && <span aria-hidden="true" className="editorial-ink-flight" onAnimationEnd={() => setFlight(null)}
        style={{ left: flight.x, top: flight.y, width: flight.size, height: flight.size,
          "--flight-x": `${flight.dx}px`, "--flight-y": `${flight.dy}px`, "--flight-scale": flight.scale }} />}
      <AnimatePresence>
        {!ready && (
          <motion.div key="signature" className="signature-overlay" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.35, 0, 0.25, 1] }}>
            <Landing onComplete={finishIntro} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

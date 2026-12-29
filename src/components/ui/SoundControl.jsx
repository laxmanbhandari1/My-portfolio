"use client";
import { setSoundEnabled, useSoundEnabled } from "@/lib/siteAudio";
export function SoundControl({ className = "" }) {
  const on = useSoundEnabled();
  return <button type="button" className={`site-sound-control ${className}`} aria-pressed={on} aria-label={on?"Mute page and clock sounds":"Enable page and clock sounds"} onClick={()=>setSoundEnabled(!on)} title={on?"Mute sounds":"Enable sounds"}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3Z"/>{on?<><path d="M15 9a4 4 0 0 1 0 6M18 5.5a8 8 0 0 1 0 13"/></>:<path d="m16 9 5 6m0-6-5 6"/>}</svg>
    <span>Sound {on?"on":"off"}</span>
  </button>;
}

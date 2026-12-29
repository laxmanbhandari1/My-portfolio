"use client";
import { useEffect, useSyncExternalStore } from "react";

// Original, non-musical sound effects, synthesized locally by Web Audio.
let context, master, paperBuffer, bellBuffer, enabled = true, hydrated = false;
let pageSource, bellSources = [];
const subscribers = new Set();
const snapshot = () => enabled;
const serverSnapshot = () => true;
function subscribe(fn) { subscribers.add(fn); return () => subscribers.delete(fn); }
function loadPreference() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try { enabled = localStorage.getItem("lb-site-sound") !== "off"; } catch {}
  subscribers.forEach(fn => fn());
}
export function setSoundEnabled(value) {
  loadPreference();
  enabled = value;
  try { localStorage.setItem("lb-site-sound", value ? "on" : "off"); } catch {}
  if (master && context) master.gain.setTargetAtTime(value ? .72 : 0, context.currentTime, .025);
  if (!value) { bellSources.forEach(s => { try { s.stop(); } catch {} }); bellSources = []; }
  subscribers.forEach(fn => fn());
  if (value) unlockSound();
}
export function useSoundEnabled() { return useSyncExternalStore(subscribe, snapshot, serverSnapshot); }

function unlockSound() {
  loadPreference();
  if (!enabled) return null;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!context || context.state === "closed") {
      context = new AC();
      master = context.createGain();
      master.gain.value = .72;
      master.connect(context.destination);
      paperBuffer = bellBuffer = null;
    }
    if (context.state !== "running") context.resume().catch(() => {});
    return context;
  } catch { return null; }
}
export function useSiteAudio() {
  useEffect(() => {
    loadPreference();
    // Browsers require a genuine user gesture before sound can play.
    const unlock = () => { unlockSound(); };
    document.addEventListener("pointerdown", unlock, { passive: true });
    document.addEventListener("keydown", unlock);
    return () => {
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
    };
  }, []);
}
function random(seed) { return () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; }; }
function makePaper(ctx) {
  const sr = ctx.sampleRate, n = Math.floor(sr * .99), buffer = ctx.createBuffer(1,n,sr);
  const data = buffer.getChannelData(0), rng = random(38121);
  let low=0, mid=0, previous=0;
  const gaussian=(t,c,w)=>Math.exp(-Math.pow((t-c)/w,2));
  // Fine fibers rubbing as the leaf lifts, a longer air/rustle, then
  // small crisp contact noises as the page settles. No melody or speech.
  for(let i=0;i<n;i++){
    const t=i/sr, white=rng()*2-1;
    low+=.035*(white-low);mid+=.20*(white-mid);
    const detail=(white-previous)*.16+(mid-low)*.85;previous=white;
    const swell=.044*gaussian(t,.17,.12)+.11*gaussian(t,.43,.22)+.062*gaussian(t,.76,.11);
    const grain=.52+.48*Math.sin(t*44+Math.sin(t*70)*.7)**2;
    const snap=.12*gaussian(t,.12,.009)+.09*gaussian(t,.32,.015)+.16*gaussian(t,.82,.018)+.045*gaussian(t,.88,.023);
    const micro=white*(.35+.65*rng());
    const fade=Math.min(1,t/.022,(.99-t)/.025);
    data[i]=(detail*swell*grain+micro*snap+low*.23*swell)*Math.max(0,fade);
  }
  return buffer;
}
function makeBell(ctx) {
  const sr=ctx.sampleRate,n=Math.floor(sr*3.8),buffer=ctx.createBuffer(1,n,sr);
  const data=buffer.getChannelData(0);
  // Inharmonic bronze bell resonance: an original single strike, without
  // the Westminster tune. Its overtones decay independently.
  const modes=[[95,.15,2.2],[191,.30,1.65],[229,.16,1.1],[287,.14,1.08],[389,.13,.83],[518,.065,.42],[719,.038,.25],[1051,.022,.15],[1517,.011,.08]];
  for(let i=0;i<n;i++){
    const t=i/sr; let y=0;
    for(const [f,a,d] of modes)y+=a*Math.sin(2*Math.PI*f*t)*Math.exp(-t/d);
    const envelope=(1-Math.exp(-t/.004))*Math.min(1,(3.8-t)/.25);
    data[i]=y*envelope*.40;
  }
  return buffer;
}
export function playPaperTurn(direction=1) {
  const ctx=unlockSound();
  if(!ctx)return;
  try {
    if(!paperBuffer) paperBuffer=makePaper(ctx);
    if(pageSource){try{pageSource.stop();}catch{}}
    const source=ctx.createBufferSource();
    source.buffer=paperBuffer;source.playbackRate.value=direction>0?1:1.045;
    source.connect(master);source.start();pageSource=source;
    source.onended=()=>{if(pageSource===source)pageSource=null;source.disconnect();};
  } catch {}
}
export function ringHour(count) {
  // Do not try to start unattended audio if the user has not unlocked it.
  if(!enabled||!context||context.state!=="running")return false;
  try {
    if(!bellBuffer)bellBuffer=makeBell(context);
    bellSources.forEach(s=>{try{s.stop();}catch{}});bellSources=[];
    const when=context.currentTime+.025;
    for(let n=0;n<Math.max(1,Math.min(12,count));n++){
      const source=context.createBufferSource();
      source.buffer=bellBuffer;source.connect(master);source.start(when+n*1.72);
      bellSources.push(source);
      source.onended=()=>{source.disconnect();bellSources=bellSources.filter(s=>s!==source);};
    }
    return true;
  } catch{return false;}
}

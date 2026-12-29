const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync('src/lib/heritageWeather.js','utf8').replace('export function startHeritageWeather','function startHeritageWeather');
const callbacks=new Map();let next=0,now=0;let svgStarts=0,svgPauses=0;
const gradient={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),drawImage(){}},{get(o,k){return k in o?o[k]:(()=>{})}});
const canvas=()=>({style:{},getContext:()=>ctx, getBoundingClientRect:()=>({top:0,left:0,width:800,height:180})});
const img={complete:true,naturalWidth:2172,addEventListener(){},removeEventListener(){}};
const clock={setAttribute(name,v){assert(name==='transform');assert(v.startsWith('rotate('))}};
const svg={pauseAnimations(){svgPauses++},unpauseAnimations(){svgStarts++}};
let bandTop=60,artTop=240;
const c1=canvas(),c2=canvas(),c3=canvas();
const art={getBoundingClientRect:()=>({top:artTop,left:0,width:800,height:180,bottom:artTop+180})};
const band={querySelector:()=>c1,getBoundingClientRect:()=>({top:bandTop,left:0,width:800,height:180,bottom:bandTop+180})};
const root={querySelector:(s)=>({'#nl-hour-hand':clock,'#nl-minute-hand':clock,'.heritage-art':art,'.heritage-landscape':img,'.heritage-flood':c2,'.heritage-rain':c3}[s]),querySelectorAll:()=>[svg],getBoundingClientRect:()=>({top:artTop,left:0,width:800,height:400,bottom:artTop+400})};
let intersection;
class IO {constructor(fn){intersection=fn}observe(){}disconnect(){}}
class RO {observe(){}disconnect(){}}
const media={matches:false,addEventListener(){},removeEventListener(){}};
const globals={Math,Date,Intl,console,Uint8ClampedArray,innerWidth:800,innerHeight:700,devicePixelRatio:1,document:{hidden:false,createElement:canvas,addEventListener(){},removeEventListener(){}},matchMedia:()=>media,IntersectionObserver:IO,ResizeObserver:RO,requestAnimationFrame:fn=>{callbacks.set(++next,fn);return next},cancelAnimationFrame:id=>callbacks.delete(id),setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){}};
vm.createContext(globals);vm.runInContext(code+';this.start=startHeritageWeather;',globals);
let paused;const engine=globals.start(root,band,v=>paused=v);
assert(engine&&callbacks.size===1&&!paused);
for(let i=0;i<250;i++){now+=40;const jobs=[...callbacks.values()];callbacks.clear();jobs.forEach(fn=>fn(now));assert(callbacks.size===1)}
engine.toggle();assert(paused&&callbacks.size===0);
engine.toggle();assert(!paused&&callbacks.size===1);
bandTop=2000;artTop=2180;intersection();assert(callbacks.size===0);
engine.destroy();assert(svgStarts>0&&svgPauses>0);
console.log('Weather lifecycle: start, frames, pause/resume, offscreen stop, destroy passed.');

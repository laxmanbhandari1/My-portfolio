// Scroll-activated weather. The landscape is static SVG; only the lightweight
// water patterns and wheel SVG animate, plus two capped-resolution canvases.
// No requestAnimationFrame loop is left running while the footer is offscreen.
export function startHeritageWeather(root, band, reportPaused) {
const art=root.querySelector(".heritage-art"), clouds=band.querySelector("canvas"), rain=root.querySelector(".heritage-rain"), flood=root.querySelector(".heritage-flood");
const cc=clouds.getContext("2d"),rc=rain.getContext("2d"),fc=flood.getContext("2d");
if(!cc||!rc||!fc)return null;
const animated=Array.from(root.querySelectorAll("svg.heritage-layer"));
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const TAU=Math.PI*2;
let paused=reduce.matches,storm=0,water=0,time=0,last=0,frame=0,near=false,dead=false;
let cw=1,ch=1,rw=1,rh=1,fw=1,fh=1,offset=1,cloudY=0,ax=0;
let drops=[],splashes=[],spawn=0,reflection=null;
const maxWater=.255;
const landscape=root.querySelector(".heritage-landscape");
function random(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function fit(canvas,ctx,w,h){let d=Math.min(devicePixelRatio||1,innerWidth<700?1.2:1.5);w=Math.max(1,w);h=Math.max(1,h);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(d,0,0,d,0,0);return [w,h]}
function resize(){
 const br=band.getBoundingClientRect(),ar=art.getBoundingClientRect(),sr=root.getBoundingClientRect();
 [cw,ch]=fit(clouds,cc,br.width,br.height);
 [fw,fh]=fit(flood,fc,ar.width,ar.height);
 cloudY=br.top-sr.top;
 offset=ar.top-br.top;ax=ar.left-sr.left;
 rain.style.top=cloudY+'px';
 [rw,rh]=fit(rain,rc,sr.width,offset+ar.height);
 drops=[];splashes=[];
 captureReflection();
 drawClouds();drawFlood();
}

function captureReflection(){
  const img = root.querySelector(".heritage-landscape");
  if (!img.complete || !img.naturalWidth) return;
  const c=document.createElement("canvas"); c.width=Math.max(1,Math.round(fw));c.height=Math.max(1,Math.round(fh));
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);reflection=c;
}
// Procedurally painted cloud sprites: layered puffs, shaded undersides, light-facing crowns.
function cloudSprite(seed,dark){
 const c=document.createElement('canvas');c.width=320;c.height=132;
 const ctx=c.getContext('2d'),r=random(seed),w=c.width,h=c.height;
 // An overlapping density field makes one continuous cloud, not outlined balls.
 const puffs=[];
 for(let i=0;i<18;i++){
  const x=52+r()*216, arch=Math.max(0,1-Math.pow((x-160)/123,2));
  puffs.push({x,y:73-arch*(10+r()*22)+r()*11,rx:22+r()*27,ry:15+r()*20});
 }
 const noise=(x,y,k)=>{
  const ix=Math.floor(x),iy=Math.floor(y),fx=ease(x-ix),fy=ease(y-iy);
  const hash=(a,b)=>{let n=Math.imul(a+seed+k*31,374761393)+Math.imul(b+97,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};
  return lerp(lerp(hash(ix,iy),hash(ix+1,iy),fx),lerp(hash(ix,iy+1),hash(ix+1,iy+1),fx),fy);
 };
 const im=ctx.createImageData(w,h),data=im.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let field=0;
  for(const p of puffs){
   const dx=(x-p.x)/p.rx,dy=(y-p.y)/p.ry,q=dx*dx+dy*dy;
   if(q<3)field=Math.max(field,Math.exp(-q*1.55));
  }
  if(field<.07)continue;
  const n=(noise(x/42,y/42,1)-.5)*.62+(noise(x/17,y/17,2)-.5)*.28+(noise(x/6,y/6,3)-.5)*.10;
  const d=field+n*.22;
  const alpha=ease((d-.13)/.32)*.97;
  const vertical=clamp((y-18)/94);
  const shade=clamp(.86-vertical*.65+n*.38+field*.08);
  const hi=dark?[213,222,224]:[255,255,252],lo=dark?[105,130,144]:[187,207,215];
  const i=(y*w+x)*4;
  data[i]=lerp(lo[0],hi[0],shade);data[i+1]=lerp(lo[1],hi[1],shade);data[i+2]=lerp(lo[2],hi[2],shade);data[i+3]=alpha*255;
 }
 ctx.putImageData(im,0,0);return c;
}
let cloudLayers;
function buildClouds(){cloudLayers=[
 {x:.16,y:.22,w:.46,seed:738,speed:1.35},
 {x:.51,y:.30,w:.52,seed:447,speed:.84},
 {x:.87,y:.12,w:.49,seed:829,speed:1.1},
 {x:.36,y:.48,w:.37,seed:511,speed:.54},
 {x:.71,y:.47,w:.38,seed:931,speed:.69}
].map(p=>({...p,light:cloudSprite(p.seed,false),dark:cloudSprite(p.seed,true)}));}
function drawClouds(){
 if(!cloudLayers)return;cc.clearRect(0,0,cw,ch);
 const veil=cc.createLinearGradient(0,0,0,ch);
 veil.addColorStop(0,'rgba(201,215,220,0)');veil.addColorStop(.72,'rgba(201,215,220,'+(storm*.10)+')');veil.addColorStop(1,'rgba(201,215,220,0)');
 cc.fillStyle=veil;cc.fillRect(0,0,cw,ch);
 for(const p of cloudLayers){
  const w=Math.max(220,cw*p.w),h=Math.min(ch*.96,w*.409);
  let x=cw*p.x-w/2+Math.sin(time*.075*p.speed+p.seed)*Math.min(22,cw*.022);
  let y=ch*p.y-h*.43+Math.sin(time*.12+p.seed)*3;
  cc.globalAlpha=.85;cc.drawImage(p.light,x,y,w,h);
  cc.globalAlpha=.9*ease(storm);cc.drawImage(p.dark,x,y,w,h);
 }
 cc.globalAlpha=1;
}
function extent(){
 const p=ease(water);
 return {left:fw*lerp(.285,0,p),right:fw*lerp(.735,1,p),depth:fh*(.018+maxWater*water)};
}
function waterline(x){
 const {left,right,depth}=extent(),span=Math.max(1,right-left);
 let relative=(x-left)/span;
 if(relative<0||relative>1)return fh+10;
 // The river swells in the middle first, then overflows toward each bank.
 let bank=ease(Math.min(relative,1-relative)*9);
 if(water>.85)bank=lerp(bank,1,ease((water-.85)/.15));
 const wave=(Math.sin(x*.025+time*1.8)*1.1+Math.sin(x*.061-time*2.2)*.6+Math.sin(x*.012+time*.55)*.7)*(0.55+water);
 return fh-depth*bank + wave*bank;
}
function waterPath(ctx){
 const {left,right}=extent();
 ctx.beginPath();ctx.moveTo(left,fh);
 for(let x=left;x<right;x+=4)ctx.lineTo(x,waterline(x));
 ctx.lineTo(right,waterline(right));ctx.lineTo(right,fh);ctx.closePath();
}
function drawFlood(){
 fc.clearRect(0,0,fw,fh);if(water<.004)return;
 const {left,right,depth}=extent();
 fc.save();waterPath(fc);fc.clip();
 const base=fc.createLinearGradient(0,fh-depth,0,fh);
 base.addColorStop(0,'rgba(111,166,175,.30)');base.addColorStop(.22,'rgba(88,150,161,.48)');base.addColorStop(1,'rgba(48,99,119,.83)');
 fc.fillStyle=base;fc.fillRect(left,fh-depth-4,right-left,depth+7);
 // Wavy reflection of the vector landscape, sampled in narrow scanlines.
 if(reflection && reflection.width>0 && depth>2){
  fc.globalAlpha=.34;let top=fh-depth;
  for(let y=Math.max(0,Math.floor(top));y<fh;y+=3){
   const sy=clamp(Math.round(top-(y-top)*.86),0,Math.max(0,reflection.height-3));
   const warp=Math.sin(y*.35+time*3.2)*2.8+Math.sin(y*.13-time*2.0)*2.1;
   fc.drawImage(reflection,0,sy,reflection.width,3,warp,y,fw,3.15);
  }
  fc.globalAlpha=1;
 }
 const tint=fc.createLinearGradient(0,fh-depth,0,fh);
 tint.addColorStop(0,'rgba(200,237,232,.14)');tint.addColorStop(1,'rgba(32,83,102,.36)');
 fc.fillStyle=tint;fc.fillRect(left,fh-depth-3,right-left,depth+4);
 // Continuous transverse waves, varying highlights with distance.
 const r=random(464);
 for(let i=0;i<Math.min(innerWidth<700?75:180,Math.ceil((right-left)*depth/370));i++){
  let u=r(),v=r(),phase=r()*TAU,l=lerp(9,70,r())*(.5+v);
  let x=left+((u+time*(.007+v*.005))%1)*(right-left);
  let y=fh-depth+v*depth+Math.sin(time*1.8+phase)*1.4;
  let fade=.12+.20*(.5+.5*Math.sin(time*1.4+phase));
  fc.strokeStyle='rgba(223,246,240,'+fade+')';fc.lineWidth=lerp(.45,1.2,v);
  fc.beginPath();fc.moveTo(x-l/2,y);fc.quadraticCurveTo(x,y-1.8,x+l/2,y);fc.stroke();
 }
 for(const s of splashes){
  const t=s.age/s.life;if(s.y<waterline(s.x)-3||s.y>fh)continue;
  fc.strokeStyle='rgba(228,251,245,'+((1-t)*.69)+')';fc.lineWidth=.75;
  fc.beginPath();fc.ellipse(s.x,s.y,2+t*12,.55+t*3,0,0,TAU);fc.stroke();
 }
 fc.restore();
 // Soft foamy contact line, broken into natural sections rather than one rigid border.
 fc.save();fc.strokeStyle='rgba(213,244,239,'+(.22+.36*water)+')';fc.lineWidth=1.15;
 fc.beginPath();for(let x=left;x<=right;x+=3){let y=waterline(x);if(x===left)fc.moveTo(x,y);else fc.lineTo(x,y)}fc.stroke();fc.restore();
}
function spawnDrop(){
 // Rain falls from the contact cloud band and is clipped at the water.
 const depth=Math.random(),x=Math.random()*rw;
 return {x,y:ch*(.38+Math.random()*.20),vx:-(18+depth*55),vy:lerp(250,580,depth),len:lerp(8,21,depth),op:lerp(.12,.39,depth),z:depth};
}
function drawRain(dt){
 rc.clearRect(0,0,rw,rh);
 let count=(rw/1000)*210*storm;spawn+=count*dt;
 const streaks=[[],[],[]];
 while(spawn>=1&&drops.length<(innerWidth<700?145:420)){drops.push(spawnDrop());spawn--}
 if(drops.length>=(innerWidth<700?145:420))spawn=0;
 
 for(let i=drops.length-1;i>=0;i--){
  let d=drops[i];d.x+=d.vx*dt;d.y+=d.vy*dt;
  let lx=d.x-ax, surface=offset+(lx>=0&&lx<=fw?waterline(lx):fh);
  let river=lx>fw*.29&&lx<fw*.74;
  if(water<.02&&river)surface=offset+fh*.91;
  if(d.y>=Math.min(surface,rh)||d.x<-30){
   if(d.x>=ax&&d.x<=ax+fw&&Math.random()<.64&&splashes.length<80)
     splashes.push({x:lx,y:Math.min(fh-1,surface-offset),age:0,life:.50+Math.random()*.45});
   drops.splice(i,1);continue;
  }
  let start=Math.max(ch*.40,d.y-d.len),dx=d.vx/d.vy*(d.y-start);
  if(d.y>start){
   streaks[Math.min(2,Math.floor(d.z*3))].push([d.x-dx,start,d.x,d.y]);
  }
 }
 for(let z=0;z<3;z++){
  const lines=streaks[z];if(!lines.length)continue;
  rc.lineWidth=.55+z*.22;
  // Batched tail/body strokes avoid allocating hundreds of gradients per frame.
  rc.strokeStyle='rgba(108,138,154,'+((.10+z*.035)*storm)+')';rc.beginPath();
  for(const [x1,y1,x2,y2] of lines){rc.moveTo(x1,y1);rc.lineTo(lerp(x1,x2,.57),lerp(y1,y2,.57))}rc.stroke();
  rc.strokeStyle='rgba(81,111,130,'+((.21+z*.055)*storm)+')';rc.beginPath();
  for(const [x1,y1,x2,y2] of lines){rc.moveTo(lerp(x1,x2,.52),lerp(y1,y2,.52));rc.lineTo(x2,y2)}rc.stroke();
 }
 for(let i=splashes.length-1;i>=0;i--){splashes[i].age+=dt;if(splashes[i].age>splashes[i].life)splashes.splice(i,1)}
}

const london=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
let timer=0, resizeTimer=0;
function clock(){
  const parts=Object.fromEntries(london.formatToParts(new Date()).map(p=>[p.type,p.value]));
  const h=Number(parts.hour)%12,m=Number(parts.minute),s=Number(parts.second);
  root.querySelector("#nl-hour-hand")?.setAttribute("transform",`rotate(${h*30+m*.5+s/120})`);
  root.querySelector("#nl-minute-hand")?.setAttribute("transform",`rotate(${m*6+s*.1})`);
}
function syncVectors(on){
  for(const svg of animated){try{on?svg.unpauseAnimations?.():svg.pauseAnimations?.()}catch{}}
  clearInterval(timer);clock();if(on)timer=setInterval(clock,1000);
}
function wantsFrames(){return near&&!paused&&!document.hidden&&!dead;}
function start(){
  if(dead||!near||document.hidden)return;
  if(!cloudLayers){buildClouds();resize()}
  if(!wantsFrames())return;
  if(!frame){last=0;frame=requestAnimationFrame(tick);}
}
function stop(){cancelAnimationFrame(frame);frame=0;last=0;}
function tick(now){
  frame=0;
  if(!wantsFrames())return;
  const elapsed=now-(last||now);
  const minStep=innerWidth<700?30:23;
  if(last&&elapsed<minStep){frame=requestAnimationFrame(tick);return;}
  const dt=Math.min(.065,elapsed/1000);last=now;time+=dt;
  const b=band.getBoundingClientRect(),f=art.getBoundingClientRect();
  const active=b.top<innerHeight*.87&&f.bottom>0;
  const target=active?1:0;
  storm+=(target-storm)*(1-Math.exp(-dt/(target?1.15:2.4)));
  water=clamp(water+dt*(active?Math.max(0,storm-.2)*.12:-.055));
  drawClouds();
  if(storm>.006||water>.004){drawRain(dt);drawFlood();}
  frame=requestAnimationFrame(tick);
}
function setPaused(value){
  paused=value;reportPaused(value);
  syncVectors(wantsFrames());
  if(value){stop();drawClouds();}else start();
}
function updateVisibility(){
  const b=band.getBoundingClientRect(),f=art.getBoundingClientRect();
  near=b.top<innerHeight+130&&f.bottom>-100;
  syncVectors(wantsFrames());
  if(near&&!document.hidden){start()}else{stop()}
}
const io=new IntersectionObserver(updateVisibility,{rootMargin:"140px 0px 140px 0px"});
io.observe(band);io.observe(art);
const ro=new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(near){resize();start()}},80)});
ro.observe(band);ro.observe(art);
const pref=()=>setPaused(reduce.matches);
const onImage=()=>{if(near)captureReflection();};
landscape.addEventListener("load",onImage);
document.addEventListener("visibilitychange",updateVisibility);
reduce.addEventListener("change",pref);
syncVectors(false);reportPaused(paused);updateVisibility();
return {toggle:()=>setPaused(!paused),destroy(){dead=true;stop();clearInterval(timer);clearTimeout(resizeTimer);io.disconnect();ro.disconnect();landscape.removeEventListener("load",onImage);document.removeEventListener("visibilitychange",updateVisibility);reduce.removeEventListener("change",pref);syncVectors(false);}};
}

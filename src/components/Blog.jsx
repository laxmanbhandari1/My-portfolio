/* eslint-disable @next/next/no-img-element */
"use client";
import {useEffect,useRef,useState} from 'react';
import {chapters} from '@/journal';
import {paginate} from '@/journal/paginate';
import {playPaperTurn} from '@/lib/siteAudio';
import {SoundControl} from './ui/SoundControl';
import './notebook.css';

const num=n=>String(n).padStart(2,'0');
const clamp=n=>Math.min(1,Math.max(0,n));
const home={id:Math.min(1,chapters.length-1),page:-1};
function Links({entry}){
 return <footer><a href={entry.project.liveLink}>Live project ↗</a> <a href={entry.project.githubLink}>GitHub ↗</a></footer>
}
function Blocks({blocks,entry}){
 return blocks.map(([Tag,text],i)=>Tag==='footer'?<Links key={i} entry={entry}/>:<Tag key={i}>{text}</Tag>)
}
export function Blog({slug}){
 const initial=slug?{id:chapters.findIndex(a=>a.slug===slug),page:0}:home;
 const [view,setView]=useState(initial),[layout,setLayout]=useState({single:false,pages:[]});
 const [turn,setTurn]=useState(null),[marks,setMarks]=useState({});
 const [plain,setPlain]=useState(false);
 const root=useRef(),surface=useRef(),probe=useRef(),current=useRef(),target=useRef(),canvas=useRef(),job=useRef(),drag=useRef(),anchor=useRef(),suppress=useRef(false);
 const {single,pages}=layout,step=single?1:2;
 const entry=chapters[view.id],reading=view.page>=0;
 function stop(){
 if(job.current)cancelAnimationFrame(job.current.frame);
 if(surface.current){delete surface.current.dataset.grab;delete surface.current.dataset.flip;delete surface.current.dataset.progress}
 job.current=null;drag.current=null;setTurn(null)
 }
 useEffect(()=>{
 let alive=true;
 const measure=()=>{
 if(!alive||!probe.current.clientHeight)return;
 const single=matchMedia('(max-width: 760px)').matches;
 const pages=chapters.map(a=>paginate(probe.current,a));
 stop();setLayout({single,pages});
 setView(v=>v.page<0?(!single&&v.page===-2?{...v,page:-1}:v):{...v,page:Math.floor(Math.min(v.page,pages[v.id].length-1)/(single?1:2))*(single?1:2)});
 };
 let frame;const observer=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(measure)});observer.observe(probe.current);
 document.fonts.ready.then(measure);document.fonts.addEventListener('loadingdone',measure);
 try{setMarks(JSON.parse(localStorage.getItem('lb-reading')||'{}')||{})}catch{}
 const restore=()=>{
 const id=chapters.findIndex(a=>a.path===location.pathname);
 const restored=history.state?.notebook||(id>=0?{id,page:0}:home);
 stop();setPlain(false);setView(restored);
 };
 window.addEventListener('popstate',restore);
 const hash=()=>{if(!slug&&location.hash&&location.pathname.startsWith('/blog/')){history.replaceState({...history.state,notebook:home},'','/'+location.hash);restore()}};window.addEventListener('hashchange',hash);
 return ()=>{alive=false;cancelAnimationFrame(frame);observer.disconnect();document.fonts.removeEventListener('loadingdone',measure);window.removeEventListener('popstate',restore);window.removeEventListener('hashchange',hash);if(job.current)cancelAnimationFrame(job.current.frame);job.current=null};
 },[slug]);
 function finish(j,commit){
 if(job.current!==j)return;
 if(commit){
 const v=j.to;
 if(v.page>=0&&(!reading||view.id!==v.id)){
 history.replaceState({...history.state,notebook:view},'',location.href);
 history.pushState({notebook:v},'',chapters[v.id].path);
 }else if(reading&&v.page<0)history.pushState({notebook:v},'','/#blog');
 else if(reading)history.replaceState({...history.state,notebook:v},'',chapters[v.id].path);
 setView(v);
 if(j.focus)root.current.focus({preventScroll:true});
 }
 stop();
 }
 function animate(j,to){
 j.end=to;if(!j.draw)return;
 if(to)playPaperTurn(j.dir);
 const from=j.progress,duration=j.manual?Math.max(220,820*Math.abs(to-from)):1140;
 let start;
 const tick=now=>{
 if(job.current!==j)return;
 start??=now;
 const t=clamp((now-start)/duration);
 const eased=j.manual?1-(1-t)**3:t*t*(3-2*t);
 j.progress=from+(to-from)*eased;j.draw(j.progress);
 if(t===1)finish(j,!!to);else j.frame=requestAnimationFrame(tick);
 };
 j.frame=requestAnimationFrame(tick);
 }
 function begin(to,dir,manual=false,grip=.92){
 if(job.current||!pages.length)return;
 if(!single&&to.page===-2)to={...to,page:-1};
 const j={to,dir,manual,grip,progress:0,end:manual?null:1,focus:root.current.contains(document.activeElement)};
 job.current=j;
 if(!manual&&matchMedia('(prefers-reduced-motion: reduce)').matches){finish(j,true);return}
 setTurn(j);
 }
 useEffect(()=>{
 if(!turn)return;
 let live=true;
 const j=turn;
 async function setup(){
 const {snapshot,sheet}=await import('@/journal/curl');
 if(!live)return;
 const a=j.dir>0?current.current:target.current,b=j.dir>0?target.current:current.current;
 const [front,back]=await Promise.all([snapshot(a.lastElementChild),single?null:snapshot(b.firstElementChild)]);
 if(!live||job.current!==j)return;
 const paint=sheet(canvas.current,front,back,single);
 j.draw=value=>{
 const p=j.dir===1?value:1-value;
 paint(p,j.grip);surface.current.dataset.progress=value.toFixed(3);
 };
 j.draw(j.progress);surface.current.dataset.flip=String(j.dir);
 if(j.end!==null)animate(j,j.end);
 }
 setup().catch(()=>{if(live){j.draw=()=>{};if(j.end!==null)finish(j,!!j.end)}});
 const book=surface.current;
 return ()=>{live=false;delete book.dataset.flip;delete book.dataset.progress};
 // The turn holds the two spreads fixed for the duration of a gesture.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[turn]);
 function next(dir){
 if(!reading)return {id:(view.id+dir+chapters.length)%chapters.length,page:-1};
 const page=view.page+dir*step;
 if(page<0)return {id:view.id,page:-1};
 if(page>=pages[view.id].length)return {id:(view.id+1)%chapters.length,page:0};
 return {id:view.id,page};
 }
 function contents(){setPlain(false);begin({id:view.id,page:single?-2:-1},-1)}
 function mark(){
 const m={...marks};if(m[entry.slug]===view.page)delete m[entry.slug];else m[entry.slug]=view.page;
 setMarks(m);try{localStorage.setItem('lb-reading',JSON.stringify(m))}catch{}
 }
 function down(e){
 if(e.button!==0||job.current||!e.isPrimary||e.target.closest('button,a'))return;
 const r=surface.current.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;
 if(e.pointerType==='mouse'&&x>.105&&x<.895)return;
 if(e.pointerType==="mouse"){e.preventDefault();surface.current.dataset.grab="1"}
 drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,w:r.width,g:clamp((e.clientY-r.top)/r.height),last:e.clientX,time:performance.now(),speed:0};
 }
 function move(e){
 const d=drag.current;if(!d||d.id!==e.pointerId)return;
 const dx=d.x-e.clientX;
 if(!d.dir){
 if(Math.abs(e.clientY-d.y)>Math.abs(dx)+5){drag.current=null;delete surface.current.dataset.grab;return}
 if(Math.abs(dx)<7)return;
 d.dir=dx>0?1:-1;
 e.currentTarget.setPointerCapture(e.pointerId);
 d.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!d.reduced)begin(next(d.dir),d.dir,true,d.g);
 }
 const now=performance.now();d.speed=(d.last-e.clientX)*d.dir/Math.max(1,now-d.time);d.time=now;d.last=e.clientX;
 d.p=clamp(dx*d.dir/(d.w*.78));
 const j=job.current;
 if(j?.manual){j.progress=d.p;if(j.draw){cancelAnimationFrame(j.frame);j.frame=requestAnimationFrame(()=>j.draw(j.progress))}}
 }
 function release(e){
 const d=drag.current;if(!d||d.id!==e.pointerId)return;drag.current=null;
 delete surface.current.dataset.grab;if(!d.dir)return;
 suppress.current=true;setTimeout(()=>suppress.current=false,150);
 const ok=e.type==='pointerup'&&(d.p>.42||(d.p>.065&&performance.now()-d.time<95&&d.speed>.53));
 if(d.reduced){if(ok)begin(next(d.dir),d.dir);return}
 const j=job.current;if(j){cancelAnimationFrame(j.frame);animate(j,ok?1:0)}
 }
 function arrows(){return <div className="nbArrows">{[-1,1].map(d=><button key={d} aria-label={d<0?'Previous page':'Next page'} onClick={()=>begin(next(d),d)}>{d<0?'←':'→'}</button>)}</div>}
 function index(v){
 const offset=Math.floor(v.id/4)*4;
 return <div className="nbIndex">
 <h2>The <em>notebook.</em></h2>
 <div>{chapters.slice(offset,offset+4).map((item,i)=><button key={item.id} aria-current={offset+i===v.id?'true':undefined} onClick={()=>{if(v.id!==offset+i||single)begin({id:offset+i,page:-1},offset+i<v.id?-1:1)}}><span>{num(offset+i+1)}</span><strong>{item.name}</strong></button>)}</div>
 <img alt="" src="/journal/peaks.svg" draggable="false"/>{arrows()}
 <i>01</i></div>
 }
 function preview(v){
 const a=chapters[v.id],saved=marks[a.slug];
 return <div className="nbPreview">
 <span>{a.category}</span><h3>{a.title}</h3>
 <img src={a.art} alt={a.alt} draggable="false"/>
 <p>{a.intro}</p>
 <div><a href={a.path} onClick={e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();begin({id:v.id,page:0},1)}}>Read article →</a>
 {Number.isInteger(saved)&&<button onClick={()=>begin({id:v.id,page:Math.floor(Math.min(saved,pages[v.id].length-1)/step)*step},1)}>Resume</button>}</div>
 <i>{num(v.id+1)}</i></div>
 }
 function leaf(v,n){
 const a=chapters[v.id],blocks=pages[v.id]?.[n];
 return <div className="nbLeaf">
 <span>{a.name} · {a.minutes} min read</span>
 {blocks?<div className="nbCopy"><Blocks blocks={blocks} entry={a}/></div>:<div className="nbEnd"><img src={a.art} alt=""/><button onClick={()=>begin(next(1),1)}>Next article →</button></div>}
 {blocks&&<i>{num(n+1)}</i>}</div>
 }
 function spread(v){
 if(v.page<0)return single?(v.page===-2?index(v):preview(v)):<>{index(v)}{preview(v)}</>;
 return <>{leaf(v,v.page)}{!single&&leaf(v,v.page+1)}</>
 }
 const total=pages[view.id]?.length||1;
 useEffect(()=>{
 const key=e=>{
 if(!root.current||root.current.contains(e.target)||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||plain||e.target.closest('input,textarea,select,[contenteditable],dialog,[role=dialog]'))return;
 const box=root.current.getBoundingClientRect();
 if(box.top>innerHeight*.4||box.bottom<innerHeight*.6)return;
 if(e.key==='Escape'&&reading)contents();
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const d=e.key==='ArrowRight'?1:-1;begin(next(d),d)}
 };
 window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 });
 
 return <section id="blog" ref={root} aria-label="The notebook" tabIndex={0} className={'nbSection'+(slug?' nbStandalone':'')} onKeyDown={e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'){if(plain)setPlain(false);else contents()}
 if(!plain&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();const d=e.key==='ArrowRight'?1:-1;begin(next(d),d)}
 }}>
 {!slug && <header className="section-head container" style={{width:"min(90%, 1200px)",paddingTop:"clamp(14px, 2vw, 30px)",marginBottom:0}}>
   <div className="eyebrow-row">
     <span className="tick" aria-hidden="true" />
     <span className="mono" style={{color:"var(--ink-soft)"}}><span className="num">{"// 04"}</span> — Writing</span>
   </div>
   <h2 className="section-title">From the blog.</h2>
 </header>}
 <div className="nbBook" hidden={plain}>
 <div className="nbSurface" ref={surface} onPointerLeave={()=>{if(drag.current&&!drag.current.dir){drag.current=null;delete surface.current.dataset.grab}}} onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
 onClickCapture={e=>{if(suppress.current||job.current){e.preventDefault();e.stopPropagation()}}}>
 <div className="nbSpread" ref={current}>{spread(view)}</div>
 {turn&&<div className="nbSpread nbTarget" aria-hidden="true" inert="" ref={target}>{spread(turn.to)}</div>}
 <canvas ref={canvas} aria-hidden="true"/>
 <div className="nbCopy nbProbe" aria-hidden="true" ref={probe}/>
 <div className="nbCorner" aria-hidden="true" onClick={()=>begin(next(1),1)}/>
 <div className="nbBack" aria-hidden="true" onClick={()=>begin(next(-1),-1)}/>
 </div></div>
 <div className="nbBar">
 {reading||single?<button onClick={contents}>Contents</button>:null}
 {reading&&<><button onClick={()=>{if(!job.current)setPlain(!plain)}}>{plain?'Book view':'Full text'}</button>
 {!plain&&<><button aria-pressed={marks[entry.slug]===view.page} onClick={mark}>{marks[entry.slug]===view.page?'Saved ✓':'Bookmark'}</button>
 <span>{Math.min(view.page+step,total)} / {total}</span></>}</>}
 {!plain&&(reading||single)&&arrows()}
 <SoundControl/>
 </div>
 <span className="nbSR" role="status">{entry.title}{reading?' · Page '+(view.page+1)+' of '+total:''}</span>
 {reading&&<article ref={anchor} className={plain?'nbPlain':'nbSR'} aria-hidden={!plain} inert={plain?undefined:''}>
 <h1>{entry.title}</h1><Blocks blocks={entry.blocks} entry={entry}/><Links entry={entry}/>
 <a href={chapters[(view.id+chapters.length-1)%chapters.length].path}>← Previous article</a> · <a href={chapters[(view.id+1)%chapters.length].path}>Next article →</a></article>}
 </section>
}

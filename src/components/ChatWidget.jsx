"use client";
import {useState,useRef,useEffect} from 'react';
import {answer} from '../lib/portfolioChat';
import {online,respond} from '../lib/chatMode';
import s from './PortfolioChat.module.css';

const greeting={role:'assistant',text:'Namaste! I can show you Laxman’s projects, explain how he built them, or help you get in touch.'};
const options=['Projects','Skills','About Laxman','Contact'];
export function ChatWidget(){
 const [open,setOpen]=useState(false),[messages,setMessages]=useState([greeting]),[draft,setDraft]=useState(''),[busy,setBusy]=useState(false);
 const field=useRef(),list=useRef(),trigger=useRef(),active=useRef();
 useEffect(()=>()=>active.current?.abort(),[]);
 useEffect(()=>{if(open)field.current?.focus({preventScroll:true})},[open]);
 useEffect(()=>{if(list.current)list.current.scrollTop=list.current.scrollHeight},[messages,busy,open]);
 function close(){setOpen(false);requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}))}
 function clear(){active.current?.abort();active.current=null;setBusy(false);setMessages([greeting]);setDraft('');field.current?.focus()}
 async function send(value){
 const text=value.trim();if(!text||active.current)return;
 const controller=new AbortController();active.current=controller;
 const history=messages.slice(1).slice(-38);
 const next=[greeting,...history,{role:'user',text}];
 setMessages(next);setDraft('');setBusy(true);field.current?.focus({preventScroll:true});
 const local=answer(text,history);
 let result;
 try{result=await respond(local,next.slice(1),controller.signal)}
 catch{result={...local,mode:'Local fallback'}}
 if(controller.signal.aborted)return;
 setMessages([...next,{...result,role:'assistant'}]);active.current=null;setBusy(false);
 }
 return <div className={s.root} onKeyDown={e=>{if(open&&e.key==='Escape'){e.preventDefault();close()}}}>
 {!open?<button ref={trigger} className={s.launch} aria-label="Open portfolio chat" onClick={()=>setOpen(true)}>
 <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M5 17a9 9 0 1 1 4 3L3 21z"/><path d="M8 11h8m-8 4h5"/></svg></button>:
 <section role="dialog" aria-label="Portfolio chat" className={s.panel} data-lenis-prevent="">
 <header><b>LB.</b><div><strong>Ask about Laxman</strong><small>{online?'AI with local fallback':'Local portfolio guide'}</small></div>
 <button onClick={clear}>Clear</button><button aria-label="Close chat" onClick={close}>×</button></header>
 <div ref={list} role="log" aria-live="polite" className={s.log}>
 {messages.map((m,i)=><div key={i} className={m.role==='user'?s.user:s.reply}>
 {m.mode&&<small>{m.mode}</small>}{m.text}
 {m.href&&<a href={m.href} onClick={()=>setOpen(false)}>{m.label} ↗</a>}</div>)}
 {busy&&<small role="status">Checking the portfolio…</small>}</div>
 <div className={s.choices}>{(messages.at(-1).choices||options).map(t=><button key={t} disabled={busy} onClick={()=>send(t)}>{t}</button>)}</div>
 <form onSubmit={e=>{e.preventDefault();send(draft)}}>
 <input ref={field} aria-label="Ask a question" placeholder="Ask a question…" maxLength={500} value={draft} onChange={e=>setDraft(e.target.value)}/>
 <button disabled={busy||!draft.trim()}>Send</button></form>
 <small className={s.notice}>{online?'Recent messages may go to OpenAI. Keep private details out.':'Chat stays in this tab. Use Contact to send an email.'}</small>
 </section>}
 </div>
}

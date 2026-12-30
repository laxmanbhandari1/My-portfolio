// Measure actual rendered lines. Fit complete paragraphs when possible.
// A heading travels with the first paragraph that follows it.
export function paginate(probe,article){
 const pages=[];let page=[];
 const flush=()=>{if(page.length)pages.push(page);page=[];probe.replaceChildren()};
 const blocks=[['h3',article.title],...article.blocks,['footer','Live project ↗     GitHub ↗']];
 function append(tag,text){
 const el=document.createElement(tag);el.textContent=text;probe.appendChild(el);return el;
 }
 const fits=()=>probe.scrollHeight<=probe.clientHeight;
 for(let i=0;i<blocks.length;i++){
 const [tag,text]=blocks[i];
 const el=append(tag,text);
 const after=tag==='h3'&&blocks[i+1]?append(...blocks[i+1]):null;
 const ok=fits();after?.remove();
 if(!ok&&page.length){el.remove();flush();probe.appendChild(el)}
 if(!fits()){
 let part='';
 for(const word of text.split(' ')){
 el.textContent=part+' '+word;
 if(!fits()&&part){page.push([tag,part]);flush();probe.appendChild(el);part=word}
 else part=el.textContent.trim();
 el.textContent=part;
 }
 page.push([tag,part]);
 }else page.push([tag,text]);
 }
 flush();return pages;
}

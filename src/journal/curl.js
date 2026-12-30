// Integrate the tangent of an inextensible sheet across its width. Each
// narrow band has its own orientation, foreshortening and paper lighting.
import {toCanvas} from 'html-to-image';
let fonts;
const fontCSS=()=>fonts??=Promise.all(['regular','italic','bold'].map(async kind=>{
 const blob=await (await fetch('/editorial/fonts/bodoni-'+kind+'.woff')).blob();
 const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob)});
 return '@font-face{font-family:EditorialBodoni;font-style:'+(kind==='italic'?'italic':'normal')+';font-weight:'+(kind==='bold'?700:400)+';src:url('+url+')}'
})).then(styles=>styles.join('')).catch(()=>'');
export async function snapshot(node){
 const fontEmbedCSS=await fontCSS();
 return toCanvas(node,{fontEmbedCSS,pixelRatio:Math.min(1.5,devicePixelRatio),style:{position:'relative',left:'0',top:'0',visibility:'visible',opacity:'1',backgroundColor:'#faf4eb',mixBlendMode:'normal'}});
}
export function sheet(canvas,front,back,mobile){
 const ctx=canvas.getContext('2d'),box=canvas.parentElement;
 const w=box.clientWidth*(mobile?1:.5),h=box.clientHeight;
 const d=Math.min(devicePixelRatio,mobile?1.3:1.5);
 canvas.width=Math.round(w*2.4*d);canvas.height=Math.round(h*1.4*d);
 const origin=w*1.2;
 let count=mobile?66:112,last=0;
 return (t,grip=.95)=>{
 const start=performance.now(),lift=Math.sin(Math.PI*t);
 ctx.setTransform(d,0,0,d,origin*d,h*.2*d);
 ctx.clearRect(-origin,-h*.2,2*origin,h*1.4);
 const coords=[];
 let x=0,z=0;
 for(let i=0;i<=count;i++){
 const u=i/count;
 // A diagonal leading edge rolls up first. The change in tangent travels
 // inwards; as gravity takes over the free edge straightens onto the stack.
 const angle=Math.PI*t+lift*(1.43*(u-.42)+.21*Math.sin(Math.PI*u)+.35*(.5-t));
 if(i){x+=Math.cos(angle)*w/count;z+=Math.sin(angle)*w/count}
 const elevation=Math.max(0,z),scale=1+elevation/w*.19;
 const twist=(grip-.5)*lift*u*u;
 coords.push({x:x*scale-elevation*.205,y:(1-scale)*h*(.31+grip*.16)-twist*h*.046,
 height:h*scale,skew:-twist*.19,angle,z:elevation});
 }
 const end=coords[count],reach=Math.max(...coords.map(v=>Math.abs(v.x)));
 ctx.save();ctx.beginPath();ctx.rect(mobile?0:-w,0,mobile?w:2*w,h);ctx.clip();
 const extent=Math.min(w,reach+w*(.025+.36*lift));
 for(const sign of [-1,1]){
 const g=ctx.createLinearGradient(0,0,sign*extent,0);
 g.addColorStop(0,'rgba(48,24,5,'+(.22*lift)+')');
 g.addColorStop(.63,'rgba(53,31,12,'+((sign===Math.sign(end.x)?.29:.09)*lift)+')');
 g.addColorStop(1,'rgba(62,35,8,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,extent*sign,h);
 }
 ctx.restore();
 ctx.save();
 ctx.beginPath();ctx.rect(mobile?0:-w,0,mobile?w:2*w,h);ctx.clip();
 ctx.shadowColor='rgba(38,18,6,'+(.4*lift)+')';ctx.shadowBlur=d*(3+lift*w*.067);
 ctx.shadowOffsetY=d*(2+lift*w*.055);ctx.shadowOffsetX=d*lift*w*.025;
 ctx.fillStyle='rgba(57,31,14,'+(.48*lift)+')';
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(end.x,end.y);ctx.lineTo(end.x+end.skew*end.height,end.y+end.height);ctx.lineTo(0,h);ctx.fill();ctx.restore();
 const bands=coords.slice(1).map((b,i)=>({a:coords[i],b,i})).sort((a,b)=>a.a.z-b.a.z);
 for(const {a,b,i} of bands){
 const dx=b.x-a.x,dy=b.y-a.y,reverse=dx<0;
 if(Math.abs(dx)<.01)continue;
 const image=reverse&&back?back:front;
 const sx=(reverse&&back?count-i-1:i)*image.width/count;
 const bw=Math.hypot(dx,dy)||1;
 // Use the lower edge of each strip to compensate for the changing skew.
 const shear=(b.skew-a.skew)*a.height;
 ctx.save();
 ctx.transform((dx+shear*.5)/bw,dy/bw,(a.skew+b.skew)*.5,1,a.x-shear*.25,a.y);
 const width=bw+1.2/d+Math.abs(shear)*.6;
 if(reverse&&back){ctx.translate(width,0);ctx.scale(-1,1)}
 ctx.fillStyle='#faf4eb';ctx.fillRect(0,0,width,a.height);
 ctx.globalAlpha=reverse?(back?1-.94*lift**4:.15):1;
 ctx.drawImage(image,sx,0,image.width/count,image.height,0,0,width,a.height);
 if(reverse&&back&&lift>.05){ctx.globalAlpha=.105*lift**4;ctx.save();ctx.translate(width,0);ctx.scale(-1,1);ctx.drawImage(front,i*front.width/count,0,front.width/count,front.height,0,0,width,a.height);ctx.restore()}
 ctx.globalAlpha=lift*(.04+.32*Math.pow(Math.sin(a.angle+.65),2));
 ctx.fillStyle='#674329';ctx.fillRect(0,0,width,a.height);
 ctx.restore();
 }
 ctx.beginPath();coords.forEach(v=>ctx.lineTo(v.x,v.y));ctx.lineTo(end.x+end.skew*end.height,end.y+end.height);
 for(let i=count;i>=0;i--){const v=coords[i];ctx.lineTo(v.x+v.skew*v.height,v.y+v.height)}
 ctx.lineWidth=1;ctx.strokeStyle='rgba(122,88,51,.42)';ctx.stroke();
 if(last&&start-last>28&&count>50)count-=4;
 last=start;
 };
}

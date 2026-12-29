/* eslint-disable @next/next/no-img-element -- local, pre-sized lightweight vector assets */
// The static illustration is rasterized once; only small isolated layers move.
const W = 2172, H = 495, Y = 195;
const base = "/heritage/";
const box = (x, y, w, h) => ({ left: `${x/W*100}%`, top: `${(y-Y)/H*100}%`, width: `${w/W*100}%`, height: `${h/H*100}%` });

const pods = Array.from({length:32}, (_,i) => {
  const a = i*Math.PI/16;
  return {left: `${50+Math.sin(a)*139/3}%`, top: `${50-Math.cos(a)*139/3}%`};
});

export function HeritageWheel() {
  return <div className="heritage-eye" style={box(1751-144,401-150,288,300)}>
    <div className="eye-rotor">
      <img src={base+"eye-rim.svg"} alt="" loading="lazy" decoding="async" />
      {pods.map((style,i)=><span className="eye-pod" key={i} style={style}><img src={base+"eye-pod.svg"} alt="" loading="lazy" decoding="async" /></span>)}
    </div>
    <img className="eye-support" src={base+"eye-support.svg"} alt="" loading="lazy" decoding="async" />
  </div>;
}
const water = [
  {name:"channel", bounds:[345,340,412,180], texture:[488,214], delta:[75.8243,33.7591]},
  {name:"falls", bounds:[644,494,158,127], texture:[158,207], delta:[0,80]},
  {name:"sea", bounds:[556,598,1022,88], texture:[1177,111], delta:[155,23]},
];
export function HeritageFront() {
  return <>
    {water.map(({name,bounds,texture,delta})=>{
      const [, ,w,h] = bounds, [tw,th] = texture, [dx,dy] = delta;
      return <div key={name} className={`heritage-water water-${name}`} style={{...box(...bounds),maskImage:`url(${base+name}-mask.svg)`,WebkitMaskImage:`url(${base+name}-mask.svg)`}}>
        <div className="water-surface" style={{width:`${tw/w*100}%`,height:`${th/h*100}%`,left:`${-dx/w*100}%`,top:`${-dy/h*100}%`,"--flow-x":`${dx/tw*100}%`,"--flow-y":`${dy/th*100}%`,backgroundImage:`url(${base+name}-flow.svg)`}}/>
      </div>;
    })}
    <div className="heritage-clock" style={box(1987.6-22,388.4-22,44,44)}>
      <img src={base+"clock-dial.svg"} alt="" loading="lazy" decoding="async" />
      <svg viewBox="-22 -22 44 44">
        <g id="nl-hour-hand"><path d="M0 3V-7.2" stroke="#241e18" strokeWidth="2.6" strokeLinecap="round"/><path d="M-1.4 -5L0 -8.9 1.4 -5Z" fill="#241e18"/></g>
        <g id="nl-minute-hand"><path d="M0 3V-12.3" stroke="#241e18" strokeWidth="1.85" strokeLinecap="round"/><path d="M-1 -10L0 -13.5 1 -10Z" fill="#241e18"/></g>
        <circle r="1.8" fill="#806747" stroke="#b8a387" strokeWidth=".55"/>
      </svg>
    </div>
  </>;
}

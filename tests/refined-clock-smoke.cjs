const fs=require("fs"),vm=require("vm"),assert=require("assert");
const code=fs.readFileSync("src/lib/heritageClock.js","utf8").replace(/export function /g,"function ");
const box={Intl,Date,Math};vm.createContext(box);vm.runInContext(code+";this.clock=londonClock;this.cross=hourCrossed;",box);
const utc=(iso)=>Date.parse(iso);
for(const hour of [2,3,4,12,23]){
 const h=String(hour).padStart(2,"0"),now=utc(`2026-12-29T${h}:00:00.500Z`);
 const event=box.cross(now-1000,now,-1);assert(event);assert.equal(event.count,hour%12||12);
 assert.equal(box.cross(now-1000,now,event.key),null);
 assert.equal(box.cross(now-1000,now+60000,-1),null);
}
const summer=box.clock(new Date("2026-07-01T01:00:00Z"));assert.equal(summer.hour,2);assert.equal(summer.hourAngle,60);
const t=box.clock(new Date("2026-12-29T03:30:30Z"));assert.equal(t.hourAngle,105.25);assert.equal(t.minuteAngle,183);
console.log("London clock: 2/3/4 hour strikes, duplicate prevention, stale events, DST and hand angles passed.");

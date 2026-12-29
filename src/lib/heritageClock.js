// The clock and hourly strikes use London local time, including DST.
// The timestamp key is epoch-based so the repeated hour in autumn still rings.
const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
});
export function londonClock(date = new Date()) {
  const parts = Object.fromEntries(formatter.formatToParts(date).map(p=>[p.type,p.value]));
  const hour=Number(parts.hour), minute=Number(parts.minute), second=Number(parts.second);
  const hour12=hour%12||12;
  return {hour, minute, second, hour12, label:`${parts.hour}:${parts.minute}`,
    hourAngle:(hour%12)*30+minute*.5+second/120,
    minuteAngle:minute*6+second*.1};
}
export function hourCrossed(previous, now, lastRung) {
  const key=Math.floor(now/3600000);
  const lastKey=Math.floor(previous/3600000);
  const sinceBoundary=now-key*3600000;
  // No chime on opening a page halfway through an hour, after resuming
  // a suspended computer much later, or twice on the same hour.
  if(key<=lastKey||key===lastRung||sinceBoundary>12000)return null;
  return {key,count:londonClock(new Date(now)).hour12};
}

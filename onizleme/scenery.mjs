import {studyArt} from './art.mjs';

const times=['Sabah','Gündüz','Akşam','Gece'];
const seasons=['İlkbahar','Yaz','Sonbahar','Kış'];
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export function dayPart(date) {
  const h=date.getHours();
  return h<6 || h>=21 ? 3 : h<11 ? 0 : h<17 ? 1 : 2;
}
export const season=date=>Math.floor(((date.getMonth()+10)%12)/3);
export const skyClass=(time,period)=>`landscape sky-${time} season-${period}`;
const star=`<path d="M0-6Q1-1 5 0 1 1 0 6-1 1-5 0-1-1 0-6Z"/>`;
const stars=(night)=>`<g fill="${night?'#fff2bb':'#fffae4'}" stroke="none">
  ${[[43,62],[92,18],[135,38],[159,12],[194,24],[250,11],[298,50],[280,29],[65,98],[27,30],[305,95]].map(([x,y],i)=>
    `<g transform="translate(${x} ${y}) scale(${.52+(i%3)*.26})"><g class="shimmer" style="animation-delay:-${i*.37}s">${star}</g></g>`).join('')}
</g>`;

// Coordinates share the original 312 × 218 scene. Keep the cabin attached to the cable.
const stops={
  a1:     {from:[24,0],to:[-46,0],shop:[275,203,.93]},
  a2:     {from:[24,0],to:[-40,0],shop:[265,176,.85]},
  b1:     {from:[-33,11],to:[66,-22],shop:[136,202,.87]},
  b2:     {from:[-30,24],to:[28,-6],shop:[246,161,.7]},
  testdaf:{from:[-23,22],to:[27,-8],shop:[101,201,.82]}
};
function christmas([x,y,scale]){
  return `<g transform="translate(${x} ${y}) scale(${scale})" stroke-width="2.3">
    <path d="M-28 0v-34h56V0Z" fill="#d06c4f"/><path fill="#ffebb3" d="M-23-32h46v21h-46Z"/>
    <path fill="#fc816d" d="M-35-33 0-60l35 27v4h-70Z"/>
    <path stroke="white" stroke-width="5" d="M-35-35 0-61l35 26"/>
    <path d="M-30-30Q0-15 30-30" fill="none" stroke="#276766" stroke-width="5"/>
    ${repeat(7,i=>`<circle class="bulb" cx="${i*9-27}" cy="${-22-(i-3)**2*.62}" r="2.7" stroke-width="1" fill="${['#ffec72','#ff9a9a','#fffff0'][i%3]}" style="animation-delay:-${i*.48}s"/>`)}
    <path d="M-15-11v-5h6v5m8 0v-8l7 2v6m5 0v-5h7v5" fill="#c54b46" stroke-width="1.5"/>
    <path d="M-31-11h62v5h-62Z" fill="#ffcb83"/>
    <path fill="#ffd052" d="m0-71 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" stroke-width="1.8"/>
  </g>`;
}
function weather(period,level){
  const flowers=level==='a2'?[[55,165],[74,160],[89,165],[264,160],[282,166],[301,158]]:
    level==='b2'?[[43,175],[62,166],[83,175],[231,148],[275,150],[301,146]]:
    [[48,192],[67,184],[83,195],[256,194],[274,186],[298,189]];
  if(period===3) return `<g fill="#ffffff" stroke="none">${repeat(25,i=>{
    const y=13+(i*71)%197;
    return `<g transform="translate(${28+i*97%280} ${y})"><circle class="flurry" style="--start:${-y-5}px;--end:${222-y}px;animation-duration:${6+i%6}s;animation-delay:-${.38+i*1.73}s" r="${1.15+i%4*.43}"/></g>`;
  })}</g>`;
  if(period===2) return `<g stroke="none">${repeat(7,i=>{
    const y=14+i*27;
    return `<g transform="translate(${55+i*77%235} ${y})"><g class="falling" style="--start:${-y-9}px;--end:${227-y}px;animation-delay:-${1.27*i}s"><path fill="${['#f38660','#ffc451','#d56853'][i%3]}" d="M-7-4Q7-8 7 5-6 8-7-4Z"/><path stroke="#994638" stroke-width="1.3" d="m-7-4 9 6"/></g></g>`;
  })}</g>`;
  if(period===0) return `<g stroke="none">${flowers.map(([x,y],i)=>
    `<g transform="translate(${x} ${y})"><g class="blossom" style="animation-delay:${.15*i}s"><path d="M0 9V1" stroke="#26856d" stroke-width="2"/>
    ${repeat(5,k=>`<circle transform="rotate(${72*k})" cy="-4" r="3.8" fill="${i%2?'#fff6f1':'#ff97b3'}"/>`)}<circle r="3.1" fill="#ffc32d"/></g></g>`).join('')}</g>`;
  return `<g transform="translate(54 64)" fill="#fff8a2" stroke="none"><g class="summer-glow">${star}</g></g>`;
}
const station=`<g transform="translate(36 204)" stroke-width="2.3">
  <path d="M0 0v-50m-5 50H6" stroke-width="3.5"/><circle cy="-53" r="12" fill="#ffdf58"/>
  <circle cy="-53" r="9.6" stroke="#348266" fill="none" stroke-width="1.6"/>
  <path d="M-4-58v10m8-10v10m-8-5h8" stroke="#256550" fill="none" stroke-width="2.6"/>
</g>`;
export function landscape(level,today=0,goal=10,date=new Date(),sample){
  const time=sample?.time??dayPart(date), period=sample?.period??season(date);
  const market=sample?period===3:date.getMonth()===11;
  const {from,to,shop}=stops[level]||stops.a1;
  const ratio=Math.max(0,Math.min(1,today/Math.max(1,goal)));
  const [dx,dy]=from.map((x,i)=>+(x+(to[i]-x)*ratio).toFixed(3));
  const parts={dx,dy,sky:time>=2?stars(time===3):'',
    market:(market?christmas(shop):'')+(level==='a1'?station:''),
    front:weather(period,level)+(ratio===1?`<g class="arrival" fill="#ffdf5b" stroke="#7f4e4c" stroke-width=".9">${[[70,71],[179,55],[264,80],[130,30]].map(([x,y])=>`<g transform="translate(${x} ${y}) scale(1.4)">${star}</g>`).join('')}</g>`:'')};
  return {classes:skyClass(time,period),svg:studyArt(level,parts)};
}

export function scenePicker(course,today,goal,time,period){
  const image=landscape(course.id,today,goal,new Date(),{time,period});
  const options=(items,value,key,title)=>`<div class="scenery-options" role="group" aria-label="${title}">${items.map((s,i)=>`<button data-a="${key}" data-id="${i}" aria-pressed="${value===i}">${s}</button>`).join('')}</div>`;
  return `<div class="scene-preview ${image.classes}" data-time="${time}" data-period="${period}">${image.svg}</div>
    ${options(times,time,'time-sample','Günün saati')}
    ${options(seasons,period,'season-sample','Mevsim')}
    <p class="hint">Ana sayfadaki manzara cihazının saatine ve mevsime göre değişir.${period===3?' Aralık ayında Noel pazarı kurulur.':''}</p>`;
}

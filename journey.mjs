import {esc} from './german.mjs';
import {keyFor,wasSeen} from './model.mjs';

// These illustrations are solely rewards for completing a unit.
const postcards=[
  {from:'Berlin',landmark:'Brandenburger Tor',tr:'Brandenburg Kapısı',paper:'#e6ddff'},
  {from:'Hamburg',landmark:'Hamburger Hafen',tr:'Hamburg Limanı',paper:'#cbeeff'},
  {from:'Köln',landmark:'Kölner Dom',tr:'Köln Katedrali',paper:'#ffdfc6'},
  {from:'Frankfurt',landmark:'Frankfurter Skyline',tr:'Frankfurt silüeti',paper:'#ffd8e5'},
  {from:'München',landmark:'Frauenkirche',tr:'Münih Katedrali',paper:'#d7f3ed'}
];
export const learned=(words,stats)=>words.reduce((n,w)=>n+Number(!!stats.learned?.[keyFor(w,'de')]),0);
export const visited=(words,stats)=>words.filter(w=>wasSeen(w,stats)).length;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const frame=(view,body,cls='')=>`<svg viewBox="${view}" class="${cls}" aria-hidden="true" stroke="#413559" stroke-width="2.3" fill="none" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const pine=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke-width="1.7">
  <path d="M0 0v-6"/><path d="m0-23-6 11h3l-6 8H9l-6-8h3Z" fill="#51bf9e"/></g>`;
const train=`<g stroke-width="1.9">
  <path fill="#ffbc48" d="M-19-3v-16q0-5 5-5H5q8 0 13 13l2 5q1 3-4 3Z"/>
  <path d="M-14-18h6v7h-6Zm10 0h6v7h-6Zm11 0h6l4 7H7Z" fill="#8077c5"/>
  <path d="M-17-7h34" stroke="#fff6cc" stroke-width="2.7"/>
  <path d="M-21-3h42M-10-25l5-4h7l-4 4"/>
  <circle cx="-12" cy="-2" r="2.5" fill="#6a5b95"/><circle cx="10" cy="-2" r="2.5" fill="#6a5b95"/></g>`;
const trainBadge=frame('-23 -33 46 37',train,'train-badge');
export function dailyRail(today,goal,from=today){
  const pct=n=>Math.min(100,100*n/Math.max(1,goal));
  return `<div class="daily-rail" aria-label="Günlük hedef" role="progressbar" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(today,goal)}" style="--distance:${pct(today)}%;--start-at:${pct(from)}%">
    <i></i><div><span>${trainBadge}</span></div></div>`;
}

export const milestones=[10,50,100];
export function replayButtons(seen){
  const earned=milestones.filter(n=>n<=seen);
  if(!earned.length)return '';
  return `<div class="replays" role="group" aria-label="Kelime kutlamaları">
    ${earned.map(n=>`<button data-a="replay" data-id="${n}" aria-label="${n} kelime kutlamasını tekrar izle">${badge(n)}<span>${n} kelime</span></button>`).join('')}
  </div>`;
}

const spire=x=>`<g transform="translate(${x} 100)">
  <path fill="#988bcf" d="M-13 48V-20l4-14 3 12 6-48 6 48 3-12 4 14v68Z"/>
  <path fill="#ffe098" d="M-6 18v-27l6-10 6 10v27ZM0-14v32"/>
  <path d="M-13 26h26M-15-20h30M0-70v-9m-3 3h6"/></g>`;
const dome=x=>`<g transform="translate(${x} 66)">
  <path d="M-14 82V0h28v82Z" fill="#ffd3a7"/>
  <path fill="#5bb7a8" d="M-16 0q0-15 9-20 6-3 7-13 1 10 7 13 9 5 9 20Z"/>
  <path d="M0-33v-9m-3 3h6M-15 5h30M-14 34h28M-6 17v8M0 17v8m6-8v8"/>
  <circle cy="49" r="8" fill="#fff4df"/><path d="M0 44v5l4 2"/></g>`;
const landmarks=[
  `<path d="M111 144V79h138v65" fill="#b69798"/>
   ${repeat(6,i=>`<g transform="translate(${117+i*25} 82)"><path d="M-5 0H6v62H-5Z" fill="#ffdf98"/><path d="M-8 6H9V0H-8ZM-8 54H9v8H-8Z" fill="#fff2ca"/></g>`)}
   <path d="M98 69h164v13H98Zm10-13h144v13H108Zm22-11h100v11H130Z" fill="#f9c57c"/>
   <path d="M98 70h164M116 62h128M176 43V21l5 5 5-5v22m-6-8-14-8 5 12h20l5-12-14 8" fill="#5bbfb1"/>
   ${repeat(4,i=>`<path transform="translate(${157+i*15} 45)" fill="#71c6ae" d="M-3 0v-14l4-4 4 7-3 3L1 0Z"/>`)}
   <path d="M92 145h176v6H92Z" fill="#fee5a5"/>`,
  `<path d="M90 136V63q30 35 62 2 14 20 47-23v94Z" fill="#acd7ee"/>
   <path d="M90 102h109v34H90Z" fill="#e4856f"/>
   ${repeat(7,i=>`<path d="M${99+15*i} 87v9m0 14v15"/>`)}
   <path d="M222 134V70L278 53v6l-22 8v33M222 72l-14 62m14-62 22 62m-41-50 19-14" stroke-width="3"/>
   <g class="port-ship"><path d="M126 147v-26h86v26M142 121v-17h38v17" fill="#fff7dd"/>
   <path d="M112 139h119l-14 20h-88Z" fill="#ff7f68"/>
   ${repeat(6,i=>`<circle cx="${136+i*13}" cy="130" r="3" fill="#7667c5"/>`)}
   <path d="M186 121v-17h10v17" fill="#ff6f66"/></g>`,
  `<path fill="#b3a8ec" d="M145 149V103l35-40 35 40v46Z"/>
   <circle cx="180" cy="105" r="13" fill="#f9ca8b"/>
   <path d="M180 92v26m-13-13h26m-22-9 18 18m0-18-18 18M169 148v-16l11-11 11 11v16" fill="#7a67b0"/>
   ${spire(145)}${spire(215)}`,
  `${[[103,83,'#ffbb91'],[132,55,'#b5acff'],[168,35,'#85c8d8'],[205,75,'#ffc682'],[234,58,'#a59bda']].map(([x,y,fill],i)=>`<g transform="translate(${x} ${y})">
    <path d="M0 0h27v${149-y}H0Z" fill="${fill}"/><path d="M5 0v-7h17v7M13-7v-18"/>
    ${repeat(Math.floor((141-y)/15),k=>`<path d="M6 ${9+k*15}h15" stroke="#fff8d8" stroke-width="5" class="office-light" style="animation-delay:-${i*.4+k*.5}s"/>`)}
    </g>`).join('')}`,
  `<path d="M127 149V98l53-40 53 40v51Z" fill="#ffc689"/>
    <path d="m120 92 60-42 60 42-5 7-55-35-55 35Z" fill="#ec756b"/>
    <path d="M159 99v32m42-32v32m-21-41v14m-10 45v-23q10-19 20 0v23" fill="#8062a4"/>
    ${dome(128)}${dome(232)}`
];
function skyline(index){
  const harbor=index===1;
  return frame('0 0 360 178',`
    <rect width="360" height="178" fill="${postcards[index].paper}" stroke="none"/>
    <circle cx="238" cy="76" r="57" fill="#ffce66" stroke="none"/>
    <g class="breeze" fill="#fffaf0" stroke="none"><path d="M10 64q1-13 16-11 3-23 26-18 13 2 15 17 18-3 19 12Zm242-25q3-9 14-8 6-20 24-9 4 2 6 9 13-1 15 8Z"/></g>
    <path class="fly" d="M85 29q8 0 11 6 2-9 9-10m-33 17q4 0 7 4 2-5 7-6"/>
    <path d="M0 131V82h18v15h12V72h22v23h11v-9h18v18h22V81h15v38h156V87h15V71h13v18h11V60h13v27h34v64H0Z" stroke="none" fill="#a299d7" opacity=".64"/>
    ${[4,37,70,259,292,325].map((x,i)=>`<g transform="translate(${x} ${104+i%3*7})">
      <path d="M0 55V0h31v55Z" fill="${['#ff9c81','#b4a6ef','#ffda8e'][i%3]}"/>
      <path d="M-2 0 15-18 33 0Z" fill="${i%2?'#ea7768':'#8574bb'}"/>
      <path d="M8 7v9m14-9v9M8 23v9m14-9v9" stroke-width="4"/></g>`).join('')}
    <path d="M-5 150q36-30 84-5 67-15 99-1 64-17 97-1 55-21 90-5v50H-5Z" fill="${harbor?'#74cfe7':'#78d2a6'}"/>
    ${pine(53,150,1.9)}${pine(79,152,1.35)}${pine(299,149,1.8)}${pine(313,156,1.1)}
    ${landmarks[index]}
    <path d="M-5 158H365v23H-5Z" fill="${harbor?'#75cfe7':'#b9a9eb'}"/>
    <path d="M28 169h57m18 0h12m96 0h62m17-5h33" stroke="#fff9ea" stroke-width="3"/>
  `,'postcard-view');
}
export function unitCard(topic){
  const index=topic.index%postcards.length;
  const city=postcards[index];
  return `<figure class="postcard">
    ${skyline(index)}
    <figcaption><strong lang="de">Grüße aus ${city.from}!</strong>
      <span><span lang="de">${city.landmark}</span> · ${city.tr}</span>
      <small>${esc(topic.title)} · Tamamlandı</small></figcaption>
    </figure>`;
}

function badge(n){
  const mark=n===10?'<path fill="#ffd05e" d="m18 3 4.5 9 10 1.5-7.2 7 1.7 10-9-4.8-9 4.8 1.7-10-7.2-7L13.5 12Z"/>':
    n===50?'<path d="M17 24q-4 4 1 9"/><path fill="#fc8b80" d="M17 25C0 14 10 3 17 3S34 14 17 25Z"/><path stroke="white" d="M12 12q0-3 3-4"/>':
    '<g stroke-width="3"><path d="M18 3v7m0 15v7M3 18h7m15 0h7" stroke="#6451cc"/><path d="m7 7 5 5m12 12 5 5M7 29l5-5m12-12 5-5" stroke="#ee735a"/><circle cx="18" cy="18" r="3.4" fill="#ffc554"/></g>';
  return frame('0 0 36 36',mark,'award-mark');
}
export function reward(course,before,after,event){
  if(!event.word)return null;
  const w=course.byId.get(event.word);
  const topic=course.byTopic.get(w.category);
  const today=stats=>stats.history[event.date]?.unique||0;
  const target=today(before)<after.goal && today(after)>=after.goal;
  const newLevel=!wasSeen(w,before) && wasSeen(w,after)?visited(course.words,after):0;
  const stage=milestones.includes(newLevel)?newLevel:0;
  let complete;
  if(!before.learned?.[keyFor(w,'de')] && after.learned?.[keyFor(w,'de')]){
    if(learned(topic.words,after)===topic.words.length)complete=topic;
  }
  return target||stage||complete?{target,stage,complete}:null;
}
const hues=['#ff8d81','#e7bc39','#977cf4','#48bca6'];
function fireworks(){
  return frame('-55 -55 110 110',repeat(14,i=>`<g transform="rotate(${i*360/14})"><path d="M0-16V-41" class="rocket-ray" stroke-width="4" stroke="${hues[i%4]}"/></g>`),'firework');
}
export function celebrate({stage,complete,target}){
  const level=stage||10;
  const title=[stage?stage+' kelime çalıştın!':'',target?'Günlük hedef tamam!':'',complete?'Üniteyi tamamladın!':''].filter(Boolean);
  return `<div role="status" class="achievement ${complete?'earned-card':''}">
    <div class="prize">${badge(level)}<div>${title.map(t=>`<strong>${t}</strong>`).join('')}</div></div>
    ${complete?unitCard(complete):''}
    <div class="confetti" aria-hidden="true">${repeat(level===100?4:10,i=>
      `<span class="effect-${level}" style="--pos:${level===100?[13,80,34,66][i]:6+i*9.6}%;--lag:${(i%4)*.17}s;--rise:${i%2?18:5}%;--twist:${i%2?30:-27}deg">${level===100?fireworks():badge(level)}</span>`)}</div>
  </div>`;
}
// Show once, after a successful write. Undo and navigation remove it immediately.
let expiry;
export function clearReward(){
  clearTimeout(expiry);
  document.getElementById('schatz-reward')?.remove();
}
export function showReward(milestone){
  clearReward();
  if(!milestone)return;
  const host=document.createElement('div');
  host.id='schatz-reward';
  host.innerHTML=celebrate(milestone);
  document.body.append(host);
  expiry=setTimeout(clearReward,milestone.complete?5000:2900);
}


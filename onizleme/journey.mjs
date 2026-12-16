import {esc} from './german.mjs';
import {icon} from './icons.mjs';
import {keyFor,wasSeen} from './model.mjs';

// The journey is calculated from the current level. Nothing extra to sync or undo.
export const cities=[
  {name:'Berlin',from:'Berlin',at:0,x:245,y:100,lx:259,ly:107,landmark:'Brandenburger Tor',tr:'Brandenburg Kapısı',paper:'#e6ddff'},
  {name:'Hamburg',from:'Hamburg',at:10,x:152,y:63,lx:46,ly:63,landmark:'Hamburger Hafen',tr:'Hamburg Limanı',paper:'#cbeeff'},
  {name:'Köln',from:'Köln',at:50,x:92,y:161,lx:40,ly:164,landmark:'Kölner Dom',tr:'Köln Katedrali',paper:'#ffdfc6'},
  {name:'Frankfurt',from:'Frankfurt',at:100,x:134,y:202,lx:149,ly:204,landmark:'Frankfurter Skyline',tr:'Frankfurt silüeti',paper:'#ffd8e5'},
  {name:'Münih',from:'München',at:200,x:216,y:261,lx:234,ly:275,landmark:'Frauenkirche',tr:'Münih Katedrali',paper:'#d7f3ed'}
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

export function position(total){
  const index=cities.filter(c=>total>=c.at).length-1;
  const here=cities[index],next=cities[index+1];
  const end=next||here;
  const ratio=next?(total-here.at)/(next.at-here.at):0;
  const x=here.x+(end.x-here.x)*ratio,y=here.y+(end.y-here.y)*ratio;
  return {index,here,next,x,y};
}
const waves=`<path d="M0 0q5 5 10 0t10 0t10 0m-24 7q5 5 10 0t10 0" stroke="#76bcda" stroke-width="2.5"/>`;
const outline='M128 16l21 3 3 8 12-1-3 10 7 8 18-1 11-10 18 1 9-9 11 6 2 9 14 3 7 12-3 12 13 14-3 13 8 9-4 13 7 11-6 8 3 12-12-4-6 8-18 4-11 11-12-3-8 9 13 11 3 11 15 9 1 9 15 10-7 13-12 1-5 10-9 3 6 15-5 6-8-6-12 6-12-3-6 8-10-4-9 6-6-4-8 8-12-9-13-2-9-7-15 1-6-5-11 3-5-9 3-13-4-7 11-16-17-2-7-10 2-7-8-9 5-10-9-13 5-12-2-11 8-5 1-11 10-4-3-11 11-5-2-8 6-17-3-9 9-2 2-8 14 1 4 7 11-3 8 6 5-8-9-10 2-7-6-6 5-5Z';
export function routeMap(total){
  const {x,y,here,index,next}=position(total);
  const points=items=>items.map(c=>c.x+','+c.y).join(' ');
  const start=total===0?{x:x+52,y}:total===here.at||!next?cities[index-1]:here;
  const tx=start.x-x,ty=start.y-y;
  const angle=tx>0?-1:1;
  return frame('0 0 360 310',`
    <rect width="360" height="310" fill="#dbf0fc" stroke="none"/>
    <g transform="translate(28 25)">${waves}</g><g transform="translate(282 49)">${waves}</g>
    <path d="${outline}" transform="translate(0 5)" fill="#99c8c9" stroke="none"/>
    <path d="${outline}" fill="#fff4cf" stroke="#635978" stroke-width="2.4"/>
    <path d="M138 265q24-28 2-33t-20-22q-7-20-25-32t-5-43M236 146q-26-19-30-33t-20-8q-8 2-11-13t-30-27" stroke="#89cfe1" stroke-width="4"/>
    ${pine(184,146,.84)}${pine(197,149,1.07)}${pine(183,165,.64)}${pine(230,64,.72)}${pine(219,67,.5)}
    ${pine(125,249,.7)}${pine(137,243,.83)}${pine(145,251,.55)}
    <path d="m151 273 16-24 8 10 10-18 16 29Z" fill="#b5a6ee" stroke-width="1.7"/>
    <path d="m161 258 6-9 6 9-6-2Zm16-2 8-15 8 15-8-4Z" fill="white" stroke-width="1.5"/>
    <polyline points="${points(cities)}" stroke="#bba7cc" stroke-width="5" stroke-dasharray="3 8"/>
    <polyline points="${points(cities.slice(0,index+1))} ${x},${y}" stroke="#6951d7" stroke-width="5"/>
    ${cities.map((c,i)=>`<circle cx="${c.x}" cy="${c.y}" r="6.5" fill="${i<=index?'#6043da':'#fff'}" stroke="#534567"/>
    <text x="${c.lx}" y="${c.ly}" fill="#3c315b" stroke="#f7fbff" stroke-width="3.8" paint-order="stroke" font-size="15.5" font-weight="700" font-family="DM,sans-serif">${c.name}</text>`).join('')}
    <g transform="translate(${x} ${y-7})"><g class="train-trip" style="--tx:${tx}px;--ty:${ty}px"><g transform="scale(${angle} 1)">${train}</g></g></g>
    <g transform="translate(308 220)"><circle r="18" fill="#ffffffa6" stroke="#92bcdb"/><path fill="#fa7f75" d="M0-15 5 0H-5Z"/><path d="M0 15 5 0H-5Z" fill="#ada2f2"/></g>
  `,'route-map');
}

export function ticket(course,stats){
  const {here,next}=position(learned(course.words,stats));
  return `<a class="ticket panel" href="#progress/${course.id}/route">${trainBadge}<span><strong>Almanya yolculuğu</strong><small>${here.name}${next?' → '+next.name:' · Rota tamamlandı'}</small></span>${icon('right',20)}</a>`;
}
export function journey(course,total,seen){
  const {next,index}=position(total);
  return `<section class="journey panel" id="route">
    <div class="title-row"><h2>Almanya yolculuğu</h2><strong>${index+1} / 5 şehir</strong></div>
    <div class="route-layout">
      ${routeMap(total)}
      <div><p>${next?`<strong>${next.name}</strong> için ${next.at-total} kelime daha öğren.`:'Beş şehrin de kartpostalı senin!'}</p>
        <p class="hint">${course.label} · ${total} kelime öğrendin. Bir kelimeyi başka bir gün doğru hatırladığında tren ilerler.</p>
        <div class="stations">${cities.map((c,i)=>`<button data-a="postcard" data-id="${i}" ${total<c.at?'disabled':''}>
          <span>${c.name}</span><small>${total>=c.at?'Kartpostalı aç':c.at+' kelime'}</small>
          ${total>=c.at?icon('next',17):frame('0 0 24 24','<path d="M7 10V7a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M12 14v3"/>','locked')}</button>`).join('')}</div>
      </div>
    </div>
    <div class="souvenirs">${[10,50,100].map(n=>`<button data-a="replay" data-id="${n}" ${seen<n?'disabled':''} aria-label="${n} kelime kutlaması">${badge(n)}<span>${n} kelime</span></button>`).join('')}</div>
    <p class="hint">Günlük turlarda gördüğün farklı kelime sayısı ${seen}. Açılan kutlamalara dokunup tekrar izleyebilirsin.</p>
  </section>`;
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
    <rect width="360" height="178" fill="${cities[index].paper}" stroke="none"/>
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
export function postcard(index,topic){
  const city=cities[index];
  return `<figure class="postcard">
    ${skyline(index)}
    <figcaption><strong lang="de">Grüße aus ${city.from}!</strong>
      <span><span lang="de">${city.landmark}</span> · ${city.tr}</span>
      ${topic?`<small>${esc(topic.title)} · Tamamlandı</small>`:''}</figcaption>
    </figure>`;
}
export const unitCard=topic=>postcard(topic.index%cities.length,topic);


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
  const stage=[10,50,100].includes(newLevel)?newLevel:0;
  let complete,city;
  if(!before.learned?.[keyFor(w,'de')] && after.learned?.[keyFor(w,'de')]){
    if(learned(topic.words,after)===topic.words.length)complete=topic;
    const total=learned(course.words,after);
    city=cities.find(c=>c.at===total);
  }
  return target||stage||complete||city?{target,stage,complete,city}:null;
}
const hues=['#ff8d81','#e7bc39','#977cf4','#48bca6'];
function fireworks(){
  return frame('-55 -55 110 110',repeat(14,i=>`<g transform="rotate(${i*360/14})"><path d="M0-16V-41" class="rocket-ray" stroke-width="4" stroke="${hues[i%4]}"/></g>`),'firework');
}
export function celebrate({stage,complete,target,city}){
  const level=stage||10;
  const title=[stage?stage+' kelime çalıştın!':'',target?'Günlük hedef tamam!':'',city?city.name+' açıldı!':'',complete?'Üniteyi tamamladın!':''].filter(Boolean);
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


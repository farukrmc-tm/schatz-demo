import {illustration} from './illustrations.mjs';

const shine=`<path d="M0-5Q1-1 4 0 1 1 0 5-1 1-4 0-1-1 0-5Z" fill="#fff6c0" stroke="none"/>`;
const building=(x,y,width,color)=>`<g transform="translate(${x} ${y})">
  <path d="M0 0h${width}v${54-y}H0Z" fill="${color}"/>
  ${Array.from({length:Math.floor((54-y)/10)},(_,r)=>[4,width-8].map((dx,c)=>
    `<rect x="${dx}" y="${4+r*10}" width="4" height="5" rx=".8" fill="#fff0aa" stroke-width="1.2" class="office-light" style="animation-delay:-${r+c*1.5+x*.09}s"/>`).join('')).join('')}</g>`;
const wheel=Array.from({length:8},(_,i)=>{
  const a=Math.PI*i/4,x=(20*Math.sin(a)).toFixed(2),y=(-20*Math.cos(a)).toFixed(2);
  return `<path d="M0 0L${x} ${y}" stroke-width="1.35"/><g transform="translate(${x} ${y})"><g class="gondola">
    <rect x="-4" y="-2" width="8" height="7.5" rx="2.6" fill="${['#ff7d70','#ffce4e','#68dabb','#ada0ff'][i%4]}" stroke-width="1.8"/></g></g>`;
}).join('');
const shops=(x,y,color)=>`<g transform="translate(${x} ${y})"><rect width="26" height="24" fill="#fff3d1"/><path fill="#b1dffc" d="M4 9h9v10H4Zm13 0h6v15h-6Z"/>
  <path d="M-1 1 2-6h22l3 7v3q-3 5-7 0-3 5-7 0-3 5-7 0-3 5-7 0Z" fill="${color}"/>
  <path d="m7-4-1 6m7-6v6m6-6 1 6" stroke="#fff8eb" stroke-width="3"/></g>`;

const mini={
  u1:['#534780',`<circle cx="47" cy="17" r="8.5" fill="#ffe693" stroke="none"/><circle cx="51" cy="14" r="7" fill="#534780" stroke="none"/>
    <g transform="translate(11 13)">${shine}</g><g transform="translate(53 33)">${shine}</g>
    <g class="comet"><path d="M21 28 41 9m-11 17L43 13" stroke="#ffe59d" stroke-width="2.5"/><path d="m21 21 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#ffce5d" stroke="#fff3bb" stroke-width="1.8"/></g>
    <path d="M0 57 18 43l10 6 13-13 26 21v9H-1Z" fill="#9c96ea"/><path d="M-3 60q19-15 37-4 14-9 33-5v16H-3Z" fill="#75cfbb"/>`],
  u2:['#dbf4ff',`<path d="M0 47Q16 35 35 45 50 34 66 41V66H0Z" fill="#92dcb6"/>
    <path d="M39 24V14h7v16" fill="#ff9379"/><g fill="white" stroke="none"><circle class="puff" cx="43" cy="10" r="3.5"/><circle class="puff delay" cx="43" cy="10" r="2.5"/></g>
    <path d="M11 33 32 15l21 18v20H11Z" fill="#ffe29d"/><path d="M5 32 32 10l27 22-5 5-22-18-22 18Z" fill="#ff806b"/>
    <path d="M19 53V39h10v14m7-18h10v10H36Z" fill="#a598ec"/><path d="M6 53h52M41 35v10m-5-5h10"/>`],
  u3:['#ffead1',`<path d="M43 29c18-7 17 13 1 12" stroke-width="6"/><path d="M43 29c18-7 17 13 1 12" stroke="#fff9f0" stroke-width="2.3"/>
    <path d="M7 47h49q-2 6-9 6H16q-7 0-9-6Z" fill="#ffae62"/>
    <path d="M11 25h36v6q0 17-18 17T11 31Z" fill="#ff9381"/>
    <ellipse cx="29" cy="25" rx="18" ry="5" fill="#fff9e5"/><ellipse cx="29" cy="26" rx="13" ry="2.7" fill="#965753" stroke="none"/>
    <path d="M29 42q-10-6-5-9 3-1 5 2 2-3 5-2 5 3-5 9" fill="#fff3dc" stroke="none"/>
    <path class="steam" d="M22 16q-5-4 0-9"/><path class="steam delay" d="M31 16q5-4 0-10"/><path class="steam" d="M38 16q-3-3 0-6"/>`],
  u4:['#ffe5eb',`<path d="M18 56 32 25l14 31M9 56h46" stroke-width="3"/>
    <g transform="translate(32 28)"><g class="wheel"><circle r="20" fill="#fff7df"/>${wheel}<circle r="4" fill="#ffbd45"/></g></g>`],
  u5:['#e1dcff',`<path d="M6 18q14-5 26 2 12-7 26-2v33q-14-4-26 3-12-7-26-3Z" fill="#937fe3"/>
    <path d="M9 14q12-4 23 3 11-7 23-3v31q-14-3-23 4-9-7-23-4ZM32 17v32" fill="#fffaf1"/>
    <path d="m15 23 10 1m-10 6 10 1m-10 6 7 1m17-14 10-1m-10 8 10-1m-10 8 6-1" stroke="#9884df"/>
    <g transform="translate(32 0)"><path class="turn-page" fill="#fff4cf" d="M0 17q10-9 20-8v31q-10 0-20 9Z"/></g>`],
  u6:['#dddafa',`<circle fill="#ffe088" cx="46" cy="19" r="11" stroke="none"/><path d="M29 12V5"/>
    ${building(18,12,22,'#a195eb')}${building(5,29,19,'#fa9a88')}${building(37,23,21,'#7ccfc4')}<path d="M3 54h58"/>`],
  u7:['#ffdfec',`<path d="M8 46h7M5 40h9M8 34h5" stroke="#db7796"/>
    <g class="love-letter"><g transform="rotate(-12 33 32)"><rect x="15" y="21" width="40" height="28" rx="4" fill="#fff7dc"/><path d="M17 47 34 32l19 15M17 23l18 14 18-14"/>
    <path fill="#ff6d88" d="M35 42Q22 34 28 29q4-3 7 1 3-4 7-1 6 5-7 13Z" stroke-width="1.7"/></g></g>
    <path d="M21 20q-10-5-6-9 3-2 6 1 3-3 5-1 4 4-5 9" fill="#ff869b" stroke-width="1.6"/>`],
  u8:['#fff0cb',`<path d="M0 54h64" stroke-width="3"/><g class="shop-row">${shops(3,27,'#fc7b71')}${shops(35,22,'#67c9b7')}</g>
    <g class="market-bag"><path d="M27 41v-5a4 4 0 0 1 8 0v5" fill="none"/><path d="M24 40h14l2 15H22Z" fill="#ffba45"/></g>`],
  u9:['#d8efff',`<circle cx="42" cy="17" r="10" fill="#ffcc61" stroke="none"/>
    <path d="M5 40V25h8v-5h9v14h13v-7h13v7h13v9H5" fill="#a4a1e9" stroke="none"/>
    <path d="M0 42h64v22H0" fill="#71c6e8"/><g class="sail"><path d="M30 38V7l-17 25h17m5-19v19h14Z" fill="#fff9e7"/><path d="M9 37h45l-8 11H18Z" fill="#f7796a"/><path d="M17 42h26" stroke="#ffefc1"/></g><path d="M6 49q6-4 13 0t13 0 13 0 13 0M17 55h9m6 0h11" stroke="#fff"/>`],
  u10:['#d9f6e8',`<path fill="#88db93" d="M0 56q12-10 30-4 17-7 34 1v11H0Z"/>
    <g transform="translate(28 55)"><g class="sprout"><path fill="#69cda7" d="M-10-12q-12-3-9-15 1-7 7-8 0-12 11-12 9 0 12 12 10 4 8 14-2 11-16 11Z"/><path d="M0 0v-31m-9 6 9 10 8-12"/></g></g>
    <g class="butterfly"><path fill="#ffba58" stroke-width="1.6" d="M49 20q-9-2-7-8 4-4 7 4 4-9 8-4 2 6-8 8Z"/></g>
    <path stroke="#fff8cb" d="M5 54h3m26 3h4m10-5h2" stroke-width="3"/>`]
};
export function unitPicture(topic,level) {
  const entry=level==='b1' && Object.hasOwn(mini,topic.id) && mini[topic.id];
  return entry||illustration(topic,level);
}
export function unitArt(topic,level) {
  const entry=unitPicture(topic,level);
  return `<svg class="topic-art miniature" style="--paper:${entry[0]}" viewBox="0 0 64 64" fill="none" stroke="#44355e" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${entry[1]}</svg>`;
}

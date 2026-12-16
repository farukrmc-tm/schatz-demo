// Local vector artwork. The palette switches with the rest of the app.
// All pictures are decorative, the adjacent labels carry the accessible names.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
  <path fill="var(--canopy)" d="M-16-29q0-27 16-28 14 0 17 29 2 19-16 19-18 0-17-20Z"/>
  <path d="M0 0v-39m0 21-8-9m8 2 7-9" fill="none"/>
</g>`;
const house=(x,y,w,wall,roof)=>`<g transform="translate(${x} ${y})">
  <path d="M0 0h${w}v106H0Z" fill="${wall}"/>
  <path d="M-2 1 6-16h${w-12}L${w+2} 1Z" fill="${roof}"/>
  <path d="M5 1v-8l6-6 6 6v8m${w-34} 0v-8l6-6 6 6v8" fill="#fff2da"/>
  <path d="M11-5v4m${w-22}-4v4M0 28h${w}M0 54h${w}"/>
  ${repeat(3,r=>repeat(3,c=>`<rect x="${6+c*(w-18)/2}" y="${9+26*r}" width="6" height="11" rx="1" stroke-width="1.3" fill="var(--glass)"/>`))}
</g>`;

export const berlin=`<svg class="berlin" aria-hidden="true" viewBox="0 0 312 218" fill="none" preserveAspectRatio="xMaxYMax meet">
  <circle cx="230" cy="91" r="66" fill="var(--sun)"/>
  <path fill="var(--skyline)" d="M27 195v-39h19v-29h9v-10h7v10h6v17h9v-24h11V89h8v-9h6v9h12v38h33v-24h18V91h14v28h30v-19h11v28h36V87h13v65h26v44Z"/>
  <g fill="var(--cloud)">
    <path d="M28 95q1-11 14-10c2-24 36-21 38-4q18-5 20 14Zm119-32q0-10 12-9 3-13 18-10 8 2 11 10 13-3 15 9Z"/>
    <path d="M243 68q3-12 16-12c2-21 35-21 38 0q15 0 17 12Z"/>
  </g>
  <g stroke="var(--drawing)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <path stroke="var(--birds)" d="M68 46q7-1 11 5 3-8 10-10m-2 20q5-1 8 3 3-6 7-6"/>
    <g transform="translate(128 0)">
      <path d="M-7 157-3 72h6l7 85Z" fill="#f7f3ff"/>
      <path d="M0 10v39" stroke-width="4.6"/>
      <path d="M0 10v39" stroke="#ff726a" stroke-width="3"/>
      <path d="M0 15v4m0 8v5m0 7v6" stroke="white" stroke-width="3"/>
      <path d="M-7 54v-6H7v6" fill="#a8a2ed"/>
      <circle cy="67" r="16" fill="#eeeaff"/>
      <path d="M-14 73q14 5 29-1a16 16 0 0 1-29 1Z" stroke="none" fill="#a69bea"/>
      <rect x="-17" y="63" width="34" height="7" rx="3.5" fill="#7773c8"/>
      <path d="M-9 58h5" stroke="white"/>
    </g>
    ${house(91,132,47,'#ffdaa6','#e98271')}
    ${house(146,110,56,'#ffad9a','#c15e64')}
    ${house(202,125,52,'#ffe699','#8460ad')}
    ${house(254,101,62,'#c1b9ff','#7365bf')}
    <path fill="var(--hedge)" d="M29 206c0-14 8-21 21-21q-1-19 20-18 4-21 32-17l115 26q14-21 36-13 8-28 31-14 21-11 32 1v54"/>
    ${tree(85,189,1.16)}${tree(56,202,.73)}${tree(289,199,1.37)}
    <path d="M10 205h317v18H32Z" stroke="none" fill="var(--road)"/>
    <path d="M11 204h320M0 204h4m36 10h41m36 0h115m35-6h22" stroke-width="2"/>
    <g transform="translate(94 150)"><g class="tram">
      <path d="m64-17 17-13 17 13-17 13Zm3-13h27"/>
      <rect x="18" y="-6" width="112" height="9" rx="3" fill="#f6f2ff"/>
      <path d="M9 1h133q8 1 8 9v37H1V12Q1 3 9 1Z" fill="#ffbf37"/>
      <path d="M1 37h149v9H1z" stroke="none" fill="#ff9952"/>
      <path d="M1 28h24V9H3Z" fill="#6357a0"/>
      <path d="M3 28 16 9h6L9 28" stroke="none" fill="#9b98e0"/>
      <path d="M31 46V9h17v37m66 0V9h17v37" fill="#fff3c9"/>
      <path d="M39 46V9m83 37V9"/>
      ${repeat(3,i=>`<rect x="${54+i*19}" y="9" width="14" height="19" rx="1.8" fill="#64589b"/>`)}
      <path d="M60 19l4-5m17 5 3-4m14 4 4-5" stroke="#b6aeff"/>
      <path d="M137 9h13v19h-13Z" fill="#64589b"/>
      <path d="M-1 44h153v4H-1Z" fill="#fef4e1"/>
      <path d="M2 34h7m128 0h8" stroke="white" stroke-width="4"/>
      ${repeat(4,i=>`<circle cx="${[14,58,105,139][i]}" cy="51" r="3" fill="var(--drawing)"/>`)}
    </g></g>
  </g>
</svg>`;

const pictures={
  cards:`<rect x="10" y="5" width="27" height="34" rx="4" fill="var(--tone)" transform="rotate(16 24 22)"/>
    <g transform="rotate(-11 21 26)"><rect x="6" y="10" width="27" height="32" rx="4" fill="white"/>
    <path d="m14 32 6-15 6 15m-9.8-5h7.5" stroke-width="3"/><path d="M12 36h15" stroke="#ffb921" stroke-width="3"/></g>`,
  test:`<g transform="rotate(8 24 24)"><rect x="8" y="7" width="32" height="37" rx="5" fill="var(--tone)"/>
    <rect x="12" y="11" width="24" height="29" rx="2" fill="white" stroke="none"/>
    <rect x="17" y="4" width="14" height="8" rx="3" fill="#ffdc72"/>
    <path d="m17 22 4 4 8-9" stroke-width="3.2"/><path d="M17 32h14"/></g>`,
  match:`<rect x="4" y="6" width="15" height="16" rx="4" fill="var(--tone)"/>
    <rect x="29" y="26" width="15" height="16" rx="4" fill="white"/>
    <path d="M26 14h14m-5-5 5 5-5 5M22 34H8m5-5-5 5 5 5" stroke-width="3"/>`,
  race:`<circle cx="25" cy="26" r="17" fill="white"/><path d="M25 5v4m-5-6h10M11 12 8 9m31 3 3-3"/>
    <path d="M27 13 14 28h9l-2 11 14-16h-9Z" fill="var(--tone)"/>`,
  chat:`<path d="M39 32v10l-9-6h-6a11 11 0 0 1 0-22h8q12 0 12 11 0 5-5 7Z" fill="var(--tone)"/>
    <path fill="white" d="M8 25v10l10-7h6a11 11 0 0 0 0-22h-9Q4 6 4 17q0 5 4 8Z"/><path d="M11 17h.1m7.5 0h.1m7.5 0h.1" stroke-width="3.8"/>`,
  clock:`<circle cx="24" cy="25" r="16" fill="white"/>
    <path d="M9 12 6 9q3-6 8-6l3 4m22 5 3-3q-3-6-8-6l-3 4" fill="var(--tone)"/>
    <path d="M12 37l-4 5m28-5 4 5M24 15v11l7 3" stroke-width="3"/>`,
  city:`<path d="M5 40V19l10-7 8 6V6h15v34Z" fill="var(--tone)"/>
    <path d="M3 41h42M11 23h5m-5 6h5M29 13h3m-3 7h3m-3 7h3M23 18v22M12 40v-5h4v5" />
    <path d="M19 40V29l11-8 12 8v11" fill="white"/><path d="M28 41v-9h5v9"/>`,
  basket:`<path d="M11 17 21 6m16 11L27 6" stroke-width="3"/><path d="M6 21h36l-5 17q-1 3-4 3H15q-3 0-4-3Z" fill="var(--tone)"/>
    <rect x="3" y="16" width="42" height="7" rx="3" fill="white"/><path d="m16 28 1 7m7-7v7m8-7-1 7"/>`,
  house:`<path d="M9 21v20h30V21" fill="white"/><path d="M4 21 24 5l20 16-4 4-16-12L8 25Z" fill="var(--tone)"/>
    <path d="M19 41V28h10v13" fill="var(--tone)"/>`,
  cup:`<path d="M35 20h4q10 5-2 12h-6M15 11q-5-3 0-7m9 7q-5-3 0-7"/>
    <path d="M6 17h28v9q0 12-14 12T6 26Z" fill="white"/><path d="M8 23h24v4q-1 9-12 9T8 27Z" fill="var(--tone)" stroke="none"/><path d="M4 41h36"/>`,
  screen:`<rect x="4" y="8" width="40" height="28" rx="4" fill="var(--tone)"/>
    <path d="M17 42h14m-7-6v6M20 15v14l11-7Z" fill="white"/>`,
  bag:`<path d="M17 13V9q0-3 3-3h8q3 0 3 3v4"/>
    <rect x="4" y="13" width="40" height="28" rx="5" fill="var(--tone)"/><path d="M12 13v28m24-28v28"/>
    <rect x="17" y="21" width="12" height="8" rx="2" fill="white" transform="rotate(-10 23 25)"/>`,
  health:`<rect x="6" y="6" width="36" height="36" rx="10" fill="var(--tone)"/>
    <path d="M20 13h8v7h7v8h-7v7h-8v-7h-7v-8h7Z" fill="white"/>`,
  books:`<g transform="rotate(-8 24 24)"><path d="M10 8h24v31H10a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5Z" fill="var(--tone)"/>
    <path d="M34 31H10a4 4 0 1 0 0 8h24Z" fill="white"/><path d="M12 16h14m-14 6h9M38 10h3v23l-1.5 5-1.5-5Z"/></g>`,
  train:`<rect x="8" y="4" width="32" height="34" rx="8" fill="var(--tone)"/>
    <rect x="13" y="10" width="22" height="13" rx="2" fill="white"/><path d="M15 38l-5 6m23-6 5 6M15 30h2m14 0h2M24 11v12"/>`,
  lab:`<path d="M18 6v14L6 37q-3 5 2 5h32q5 0 2-5L30 20V6Z" fill="white"/>
    <path d="M14 28h20l7 11H7Z" fill="var(--tone)" stroke="none"/><path d="M14 5h20m-12 8h-4m4 6h-4"/>`,
  ball:`<circle cx="24" cy="24" r="19" fill="var(--tone)"/><path d="M11 11l26 26M11 37l26-26M23 5q-1 19 20 20M5 23q19 0 20 20"/>`,
  shirt:`<path d="M17 6q7 9 14 0l13 9-6 9-4-3v20H14V21l-4 3-6-9Z" fill="var(--tone)"/><path d="M14 21v-6m20 6v-6M20 7q4 3 8 0" />`,
  sofa:`<rect x="8" y="9" width="32" height="23" rx="6" fill="white"/><path d="M8 36v5m32-5v5M24 10v13"/>
    <path d="M4 33V22a4 4 0 0 1 8 0v4h24v-4a4 4 0 0 1 8 0v11q0 4-4 4H8q-4 0-4-4Z" fill="var(--tone)"/>`,
  world:`<circle cx="24" cy="24" r="18" fill="white"/><ellipse cx="24" cy="24" rx="8" ry="18" fill="var(--tone)"/><path d="M6 24h36M9 15h30M9 33h30"/>`
};
const motifs={
  people:'chat',time:'clock',globe:'city',leaf:'basket',home:'house',heart:'cup',
  chat:'screen',graduate:'books',wallet:'basket',compass:'bag',radio:'screen',brain:'books',
  activity:'ball',briefcase:'bag',school:'books',star:'cup',flask:'lab',chip:'screen',
  chart:'screen',spark:'books',sun:'cup',bolt:'race',scale:'books'
};
const tones={
  cards:'violet',test:'blue',match:'mint',race:'honey',
  chat:'violet',clock:'blue',city:'mint',basket:'honey',house:'rose',cup:'honey',
  shirt:'rose',sofa:'honey',screen:'blue',bag:'violet',health:'rose',books:'mint',train:'blue',lab:'blue',ball:'rose',world:'mint'
};
function picture(name,type) {
  return `<svg aria-hidden="true" class="${type} ${tones[name]}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${pictures[name]}</svg>`;
}
export const modeTone=name=>tones[name];
export const modeArt=name=>picture(name,'mode-art');
// A few units share legacy glyphs despite having different subjects.
const unitMotifs={
  a1:{u9:'sofa',u11:'shirt'},
  testdaf:{'5.1':'world','5.2':'lab','2.2':'health','3.3':'bag','3.2':'bag','4.2':'chat'}
};
export function topicArt(topic,level) {
  const key=topic.icon;
  const name=unitMotifs[level]?.[topic.id]||motifs[key]||(Object.hasOwn(pictures,key)?key:'books');
  return picture(name,'topic-art');
}

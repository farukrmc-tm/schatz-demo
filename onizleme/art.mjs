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

const berlinScene=({sky,market,front,dx})=>`<svg class="berlin" aria-hidden="true" viewBox="0 0 312 218" fill="none" preserveAspectRatio="xMaxYMax meet">
  ${sky}
  <circle class="orb" cx="230" cy="91" r="66" fill="var(--sun)"/>
  <path fill="var(--skyline)" d="M27 195v-39h19v-29h9v-10h7v10h6v17h9v-24h11V89h8v-9h6v9h12v38h33v-24h18V91h14v28h30v-19h11v28h36V87h13v65h26v44Z"/>
  <g class="breeze" fill="var(--cloud)">
    <path d="M28 95q1-11 14-10c2-24 36-21 38-4q18-5 20 14Zm119-32q0-10 12-9 3-13 18-10 8 2 11 10 13-3 15 9Z"/>
    <path d="M243 68q3-12 16-12c2-21 35-21 38 0q15 0 17 12Z"/>
  </g>
  <g stroke="var(--drawing)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <path class="fly" stroke="var(--birds)" d="M68 46q7-1 11 5 3-8 10-10m-2 20q5-1 8 3 3-6 7-6"/>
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
    ${market}
    <g transform="translate(${94+dx} 150)"><g class="tram">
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
  ${front}
</svg>`;

// The same frame and palette as the Berlin tram, with one arrival per level.
const scene=({sky,front},body)=>`<svg class="berlin" aria-hidden="true" viewBox="0 0 312 218" fill="none" preserveAspectRatio="xMaxYMax meet">
  <g stroke="var(--drawing)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    ${sky}
    ${body}
  </g>
  ${front}
</svg>`;
const cloud=(x,y,s=1)=>`<g class="breeze"><path transform="translate(${x} ${y}) scale(${s})" d="M0 0q1-11 14-10c2-24 36-21 38-4q18-5 20 14Z" fill="var(--cloud)" stroke="none"/></g>`;
const gulls=(x,y)=>`<g class="fly"><path transform="translate(${x} ${y})" stroke="var(--birds)" d="M0 0q7-1 11 5 3-8 10-10m-2 20q5-1 8 3 3-6 7-6"/></g>`;
const sun=(x,y,r)=>`<circle class="orb" cx="${x}" cy="${y}" r="${r}" stroke="none" fill="var(--sun)"/>`;
const water=`<path d="M16 177H319v44H58Z" fill="#78cee7" stroke="none"/>
  <path d="M16 177h305m-312 0h1" stroke-width="2"/>
  <path d="M60 187h28m168 1h19m-192 16h40m16 7h76m18-6h37m12-12h25" stroke="#e5faff" stroke-width="3"/>
  <path d="M50 195h10m7 0h9m119 10h27m31 7h34m12-9h17" stroke-width="2"/>`;

// A2 · Hamburg
const harbour=parts=>scene(parts,`
  ${sun(216,87,64)}
  <path stroke="none" fill="var(--skyline)" d="M44 177v-30h16v-22h20v12h12V98h10V80h8v18h9v33h14v-19h18v16h58V92h14v33h50v-24h24v21h19v55Z"/>
  ${cloud(35,91,.85)}${cloud(163,56,.77)}${cloud(262,80)}
  ${gulls(67,35)}
  <g transform="translate(126 0)">
    <path d="M-24 166-13 74h26l11 92Z" fill="#fff8e6"/>
    <path d="M-16 99h32l3 23h-38ZM-22 144h44l2 22h-48Z" fill="#ff7468"/>
    <path d="M0 90v-5" stroke-width="4"/>
    <path d="M-12 71V49h24v22" fill="#ffe587"/>
    <path d="M-5 55v7" stroke="white" stroke-width="3.5"/>
    <path d="M0 28v7m-16 14 16-14 16 14Z" fill="#fa7366"/>
    <path d="M-19 68V58h38v10" fill="none"/>
    <path d="M-19 68h38v7h-38Z" fill="#9687dd"/>
    <path d="M-11 68V58M0 68V58m11 10V58"/>
  </g>
  ${house(184,124,48,'#ffd590','#ba6365')}
  ${house(232,102,51,'#ffad9a','#bb5d62')}
  ${house(283,121,50,'#c2b7ff','#7667bd')}
  <path d="M40 178q2-13 17-12 3-17 24-11 10-21 31-8 8-8 20 0l89 14q12-14 27-5 9-20 31-12 10-15 38-5v39" fill="var(--hedge)"/>
  ${tree(87,173,.88)}${tree(288,174,.98)}
  ${parts.market}
  ${water}
  <g transform="translate(${170+parts.dx} ${193+parts.dy})"><g class="ferry">
    <path d="M19-43v-28h17v28" fill="#ff7565"/>
    <path d="M17-73h21v7H17Z" fill="#7767bd"/>
    <path d="M-14-62v-25m0 3 21 6-21 6" fill="#ffbf37"/>
    <path d="M-45-36l5-25h41l8 25" fill="#fff6df"/>
    <path d="M-44-61H5" stroke-width="4"/>
    <path d="M-35-55h12v12h-15Zm19 0h12l2 12h-14Z" fill="#7064ae"/>
    <rect x="-60" y="-38" width="119" height="23" rx="6" fill="#fff9e9"/>
    ${repeat(6,i=>`<rect x="${-51+18*i}" y="-32" width="12" height="11" rx="2" fill="#64589b" stroke-width="1.7"/>`)}
    <path d="M-78-22Q-35-15 68-18L57 1H-57Q-69-2-78-22Z" fill="#fa7465"/>
    <path d="M-70-10q48 4 132 1" stroke="#fff2cb" stroke-width="4"/>
    <circle cx="33" cy="-15" r="10" fill="#fff2da"/>
    <path d="M33-23v16m-8-8h16" stroke="#ff7664" stroke-width="5"/>
    <circle cx="33" cy="-15" r="4" fill="#62549a" stroke-width="1.7"/>
    <path d="M-72 1H59" stroke-width="3"/>
  </g></g>
  <path d="M106 198h28m8 0h11m62-1h18" stroke="#efffff" stroke-width="3"/>
`);

// B1 · Bavarian Alps
const fir=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0 0v-13" stroke-width="4"/>
  <path d="M0-65-15-37h8l-14 26h42L7-37h8Z" fill="var(--canopy)"/>
  <path d="m-11-23 5-9m5-17 2-4" stroke="#e4fff2" stroke-width="3"/>
</g>`;
const alps=parts=>scene(parts,`
  ${sun(132,99,59)}
  ${cloud(48,68,.77)}${cloud(196,80)}${cloud(278,48,.8)}
  <path d="M30 181 91 99l28 29 49-62 72 111Z" stroke="none" fill="var(--skyline)"/>
  <path d="m62 180 68-88 68 88" fill="#a097df"/>
  <path d="M101 130l29-38 29 38-21-9-9 10-9-9Z" fill="#fafaff"/>
  <path d="m168 177 90-128 70 111v38Z" fill="#9687d8"/>
  <path d="m220 103 38-54 38 61-22-13-6 10-15-17-11 15-9-9Z" fill="#fffaff"/>
  <path d="M32 192q35-54 89-37l76 24q59-53 120-47v91H65Z" fill="var(--hedge)"/>
  <path d="M60 171 64 85h6l4 86Z" fill="#f5f1ff"/>
  <path d="M55 88 316 1" stroke="var(--birds)" stroke-width="3"/>
  <path d="M55 87l22-7" stroke-width="8"/>
  <path d="M55 87l22-7" stroke="#b7adf6" stroke-width="3"/>
  ${fir(94,173,.89)}${fir(268,166,.81)}${fir(111,187,.67)}
  <path d="M61 211q40-30 97-22 94-24 160-17v49H72Z" fill="#e2eeff"/>
  <g transform="translate(226 190) scale(.9)">
    <path d="M-33 0v-33L0-56l33 23V0Z" fill="#ffdd98"/>
    <path d="M14-45v-13h11v21" fill="#f99a75"/>
    <path d="M-40-35 0-63l40 28-5 7L0-52l-35 24Z" fill="#fa7864"/>
    <path d="M-39-37 0-65l39 28" stroke="#fff" stroke-width="5"/>
    <circle cy="-34" r="5" fill="var(--glass)"/>
    <path d="M-6 0v-19H6V0m-30-19h10v12h-10Zm38 0h10v12H14Z" fill="var(--glass)"/>
  </g>
  ${fir(66,198,1.07)}${fir(44,206,.67)}${fir(281,205,1.38)}${fir(306,194,.89)}
  <path d="M10 207q47-12 98-6 33-13 80-6 44-12 83 5 26-8 51-3v25H32Z" fill="#fcfbff"/>
  <path d="M48 211h24m11-3h8m64 2h51m25-6h13m38 7h20" stroke="var(--road)"/>
  ${parts.market}
  <g transform="translate(${184+parts.dx} ${45+parts.dy})"><g class="cable-car">
    <g transform="rotate(-18.435)">
      <rect x="-16" y="-4" width="32" height="8" rx="4" fill="#fff4d2"/>
      <path d="M-10 0h1M9 0h1" stroke-width="3"/>
    </g>
    <g class="car-swing">
      <path d="M0 5v6q0 5-5 5h-4v10" stroke-width="5"/>
      <rect x="-27" y="22" width="54" height="9" rx="4" fill="#ffdc7f"/>
      <path d="M-29 28h58q8 0 9 10l3 22q0 24-16 24h-50q-16 0-16-24l3-22q1-10 9-10Z" fill="#ff7566"/>
      <path d="M-39 63h78l-2 7h-74Z" stroke="none" fill="#fff1cb"/>
      <path d="M-32 39q0-4 5-4h12v22h-20Zm23-4H9v22H-9Zm24 0h12q5 0 5 4l3 18H15Z" fill="#615491"/>
      <path d="m-28 48 5-7m21 7 5-7m18 7 5-7" stroke="#bfb8ff" stroke-width="3.4"/>
      <path d="M-7 76H7" stroke="#ffdec7" stroke-width="3"/>
    </g>
  </g></g>
`);

// B2 · Rhine valley
const turret=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-14 72V0h28v72" fill="#ffe4ac"/>
  <path d="M-18 0 0-43 18 0Z" fill="#8073cf"/>
  <path d="M-17 0h34v7h-34Z" fill="#fff2d7"/>
  <path d="M-3 22v-7a3 3 0 0 1 6 0v7Zm0 23v-7a3 3 0 0 1 6 0v7Z" fill="var(--glass)" stroke-width="1.5"/>
</g>`;
const rhine=parts=>scene(parts,`
  ${sun(230,91,65)}
  ${cloud(46,70,.68)}${cloud(175,76,.85)}${cloud(258,51,.94)}
  <path d="M22 178q48-81 136-40 99-61 162-25v69Z" fill="var(--skyline)" stroke="none"/>
  ${gulls(185,24)}
  <path d="M249 48V12l23 7-23 9" fill="#f88071"/>
  ${turret(249,77,1.04)}
  <path d="M214 167v-54h74v54" fill="#ffbf98"/>
  <path d="M211 115v-11h10v5h10v-5h10v5h10v-5h10v5h10v-5h10v5h10v6Z" fill="#fff0d3"/>
  <path d="M241 153v-20a9 9 0 0 1 18 0v20" fill="#995c74"/>
  ${turret(213,107,.88)}${turret(285,98,.9)}
  <path d="M62 179q40-41 91-25l29 7q30-30 67-20 26-12 68-10v50Z" fill="var(--hedge)"/>
  ${tree(189,163,.81)}${tree(305,151,1.03)}
  <path d="M85 176q9-14 20-12t25-8q21-12 45 6 20-7 42 1 47-23 98-9v28H80Z" fill="var(--canopy)"/>
  <path d="M67 183v-22h248v28Z" fill="#ffc18f"/>
  ${repeat(5,i=>`<path transform="translate(${74+i*50} 179)" d="M0 0a19 13 0 0 1 38 0" fill="var(--glass)"/>`)}
  <path d="M67 160h250v5H67Z" fill="#fff2da"/>
  ${water}
  <path d="M120 185h32m16 0h20m31 4h20m-114 8h68m66 1h12" stroke="#e3fcff" stroke-width="3"/>
  ${parts.market}
  <g transform="translate(${132+parts.dx} ${63+parts.dy})"><g class="balloon">
    <path d="m-14 49 6 21M14 49 8 70"/>
    <path d="M-11 66h22L9 80H-9Z" fill="#efa25c"/>
    <path d="M-11 69h22"/>
    <path d="M-12 53C-27 34-46 20-46-4a46 43 0 0 1 92 0C46 20 27 34 12 53Z" fill="#ff7665"/>
    <path d="M-7 53C-22 24-29 19-29-5c0-24 15-42 29-42S29-29 29-5c0 24-7 29-22 58Z" fill="#fff3d3"/>
    <path d="M0 52C-12 16-15-22 0-47 15-22 12 16 0 52Z" fill="#ffbf37"/>
    <path d="M-45 5q7 13 17 4 9 15 19 4 9 13 18 0 10 11 19-4 10 9 17-4" stroke="#fff3d3" stroke-width="3.6"/>
    <path d="M-14 49h28l-2 7h-24Z" fill="#ffc755"/>
  </g></g>
  <path d="M31 180q8-17 31-15 12-19 29 1 14-3 20 10 14 1 16 10H35Z" fill="var(--hedge)"/>
  ${tree(65,181,.91)}
  <path d="M26 186h103m-113 0h3"/>
`);

// TestDaF · University
const sparkle=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
  <path class="glint" d="M0-12Q1-1 9 0 1 1 0 12-1 1-9 0-1-1 0-12Z" fill="#ffc643" stroke-width="1.8"/>
</g>`;
const campus=parts=>scene(parts,`
  ${sun(236,98,64)}
  ${cloud(47,113,.87)}${cloud(171,61,.7)}${cloud(262,85)}
  <path d="M53 200v-37h14v-35h13v12h12v-16h54V96h19v28h107v-22h27v31h23v70Z" stroke="none" fill="var(--skyline)"/>
  <path d="M98 194v-66h220v66" fill="#ffad98"/>
  <path d="M93 130l12-17h209v17Z" fill="#c96971"/>
  <path d="M98 157h215M96 130h220v5H96Z" fill="#fff2d6"/>
  ${repeat(2,r=>repeat(10,i=>`<rect x="${109+i*21}" y="${140+r*25}" width="9" height="13" rx="1.6" fill="var(--glass)" stroke-width="1.8"/>`))}
  <g transform="translate(215 0)">
    <path d="M0 41V26" stroke-width="3"/>
    <circle cy="25" r="4" fill="#ffbd48"/>
    <path d="M-8 51V39a8 8 0 0 1 16 0v12Z" fill="#66ccb7"/>
    <path d="M-32 80a32 34 0 0 1 64 0Z" fill="#66ccb7"/>
    <path d="M-14 80c0-18 6-34 14-34s14 16 14 34"/>
    <path d="M-32 79h64v43h-64Z" fill="#ffdc9a"/>
    <path d="M-36 78h72v7h-72Z" fill="#fff3db"/>
    <path d="M-44 126h88v66h-88Z" fill="#ffc590"/>
    <path d="M-10 192v-23a10 10 0 0 1 20 0v23Z" fill="#635498"/>
    ${[-42,-24,14,32].map(x=>`<path d="M${x} 133h10v57h-10Z" fill="#fff7df"/>`).join('')}
    <path d="M-53 128 0 91l53 37Z" fill="#fff3d7"/>
    <path d="M-50 128H50v8H-50Z" fill="#ffd18a"/>
    <circle cy="113" r="10" fill="#fff"/>
    <path d="M0 107v6l5 2"/>
    <path d="M-50 195v-6H50v6" fill="#fff3d7"/>
    <path d="M-55 201v-6H55v6" fill="#ffda9b"/>
  </g>
  <path d="M31 207q1-21 23-21 8-25 28-15 12-10 27 4 29-15 40 6 14 1 16 19h98q10-21 27-17 12-8 27-3v32" fill="var(--hedge)"/>
  ${tree(76,199,.94)}${tree(133,196,1.33)}${tree(290,197,1.25)}
  <path d="M11 201h307v21H39Z" stroke="none" fill="var(--road)"/>
  <path d="M11 201h310M2 201h2m57 9h27m19 2h38m118-3h33" stroke-width="2"/>
  <path d="M145 218l24-17h92l24 17" fill="#fff1d7"/>
  ${parts.market}
  <g transform="translate(${122+parts.dx} ${57+parts.dy})"><g class="grad-cap">
    <g transform="rotate(-14)">
      <path d="M-29 1v28q29-12 58 0V1Z" fill="#61549d"/>
      <path d="M-51-3 0-23 51-3 0 16Z" fill="#8777e6"/>
      <path d="m-34-4 22-9" stroke="#c7bcff" stroke-width="3.5"/>
      <path d="M0-3 37 5v26" stroke-width="5"/>
      <path d="M0-3 37 5v26" stroke="#ffcc50"/>
      <ellipse cy="-3" rx="5" ry="3" fill="#ffcf50"/>
      <path d="M32 41q0-15 5-15t5 15Z" fill="#ffc64a"/>
    </g>
  </g></g>
  ${sparkle(74,37,.84)}${sparkle(116,14,.74)}${sparkle(90,95,.62)}
`);

const scenes={a1:berlinScene,a2:harbour,b1:alps,b2:rhine,testdaf:campus};
const still={sky:'',front:'',market:'',dx:0,dy:0};
export const studyArt=(level,parts=still)=>(scenes[level]||berlinScene)(parts);
export const berlin=studyArt('a1');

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
  return picture(name,'topic-art motif-'+name);
}

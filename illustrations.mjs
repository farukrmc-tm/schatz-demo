// Local 64 × 64 illustrations. Keep the animation on a child of the positioned group:
// SVG transforms then keep their own pivot even inside a scaled landscape.
const ink='#44355e',cream='#fff8e5',lilac='#ac9af9',coral='#ff867b',mango='#ffca55',
  marine='#74bff4',mint='#66d7b1',rose='#ff89ad',teal='#389e98',plum='#7361ac';
const sky='#d9f1ff',honey='#ffedc8',aqua='#d5f6ed',pink='#ffe1e9',iris='#e8e1ff';
const p=(d,fill='none',attr='')=>`<path d="${d}" fill="${fill}" ${attr}/>`;
const c=(x,y,r,fill,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}/>`;
const r=(x,y,w,h,fill,rx=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const g=(transform,body)=>`<g transform="${transform}">${body}</g>`;
const at=(x,y,body)=>g(`translate(${x} ${y})`,body);
const move=(name,body,delay=0)=>`<g class="ill-${name}"${delay?` style="animation-delay:-${delay}s"`:''}>${body}</g>`;
const revolve=(x,y,body,kind='rotate')=>at(x,y,move(kind,body));
const fine='stroke-width="1.65"',flat='stroke="none"';
const stroke=(d,color,w=2)=>p(d,'none',`stroke="${color}" stroke-width="${w}"`);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const gleam=(x,y,color=mango)=>at(x,y,move('gleam',p('M0-6Q1-1 5 0 1 1 0 6-1 1-5 0-1-1 0-6Z',color,flat),(x+y)%3));
const heart=(x,y,size,col=coral)=>g(`translate(${x} ${y}) scale(${size})`,p('M0 9C-18-2-6-13 0-6 6-13 18-2 0 9Z',col,'stroke-width="2"'));
const star=p('M0-10 3-4 10-3 5 2 6 9 0 6-6 9-5 2-10-3-3-4Z',mango);
const dots=(x,y)=>repeat(3,i=>move('dot',c(x+i*7,y,1.9,ink,flat),1.2-i*.16));
const windowPane=(x,y)=>r(x,y,9,11,'#c0e8ff',1)+p(`M${x+4.5} ${y}v11m-4.5-6h9`,'none',fine);
const ball=(x,y)=>revolve(x,y,c(0,0,11,mango)+p('M-11 0h22M0-11V11M-7-8q7 8 0 16M7-8q-7 8 0 16','none',fine));
const plant=(x,y)=>at(x,y,p('M0 0v-11m0 8q-11-1-9-11 9 0 9 11Zm0-4q-2-11 9-12 2 10-9 12Z',mint,fine)+p('M-8-2H8L6 10H-6Z',coral));
const wheels=(x,y,w)=>c(x,y,4,plum)+c(x+w,y,4,plum);
const fruit=(x,y,col)=>at(x,y,p('M0-4q-1-4 3-6')+p('M0-4C-10-9-9 5-3 7h6C9 5 10-9 0-4Z',col,'stroke-width="1.9"')+stroke('M-4-1v2',cream,1.6));
const bubbly=(x,y)=>repeat(3,i=>move('rise',c(x+(i%2)*7,y-i*3,2+i*.35,cream,fine),i*1.05));
const screen=(x,y,w,h)=>r(x,y,w,h,plum,4)+r(x+4,y+4,w-8,h-8,'#b4edff',1.5);
const page=(x,y,w,h,col)=>r(x,y,w,h,col,3)+stroke(`M${x+5} ${y+6}h${w-10}m0 6h-${w-10}`,plum);
const tick=(x,y)=>at(x,y,move('beat',c(0,0,9,mint)+stroke('M-4 0l3 3 6-7',cream,3)));
const dial=(x,y,R,col)=>at(x,y,c(0,0,R,col)+c(0,0,R-4,cream,'stroke-width="1.7"')+
  repeat(4,i=>g(`rotate(${i*90})`,p(`M0 ${6-R}v1`)))+move('minute',p(`M0 0v-${R-9}`))+p(`M0 0l${R*.35} ${R*.18}`)+c(0,0,1.9,ink,flat));
const globe=c(32,32,20,marine)+
  p('M15 22q5-9 17-10l2 6-8 4v5l-5 4-7-2Zm9 12 8-3 9 6-6 7-3 7-5-2-1-9Zm26-10-8 3-3-6 5-5q4 3 6 8Z',mint,fine)+
  stroke('M18 27q2-7 8-9',cream,2.6);
const profile=(x,y,col,hair)=>at(x,y,p('M-11 16v-3a11 10 0 0 1 22 0v3Z',col)+c(0,-2,8,'#ffcc9b')+
  p('M-8-3q0-8 8-8t8 8Q2-3 0-7q-3 4-8 4Z',hair,fine));
const train=p('M2 48h60M9 54h9m28 0h8')+move('cruise',
  wheels(17,43,27)+p('M9 39V20q0-4 4-4h17q11 0 17 8l9 12q3 7-5 7H13q-4 0-4-4Z',cream)+
  p('M32 21h10l9 11H35Z',marine)+r(15,22,11,9,lilac)+stroke('M11 37H53',coral,4));
const bookStack=r(9,41,42,11,coral,3)+r(14,30,41,11,mango,3)+r(8,19,39,11,mint,3)+
  stroke('M16 24h28m-25 11h23m-23 11h29',cream,3);
const note=at(0,0,p('M0 0v-17l16-4v17M0-12l16-4')+c(-4,0,4,lilac)+c(12,-4,4,coral));
const leaves=p('M31 42C14 42 8 29 10 18c15 0 26 10 21 24ZM33 34C27 16 43 9 55 8c1 10-3 26-22 26Z',mint)+p('M31 55v-19l15-17M31 42 18 27');
const bubble=(x,y,col)=>at(x,y,p('M1 10Q1 0 12 0h12q11 0 11 11T24 22h-8l-9 7v-8Q1 19 1 10Z',col));
const backdrop=(x,y)=>c(x,y,10,mango,flat)+p('M0 60V40H8V29h9v10h11v-6h8v10h8V27h11v14h9v22Z','#c0b7ef',flat);
const A1={
  u1:[sky,move('bob',g('translate(-2 3) scale(.96)',globe))+move('talk',bubble(21,5,cream)+dots(32,16))+gleam(9,14)+gleam(52,49)],
  u2:[honey,p('M22 45 16 55m26-10 6 10M32 17V9m-4 0h8')+
    revolve(32,32,p('M-27-13q0-12 12-12l6 7-11 10Zm54 0q0-12-12-12l-6 7 11 10Z',coral),'ring')+dial(32,33,20,lilac)],
  u3:[aqua,backdrop(46,17)+p('M0 50h64v14H0Z','#c9b8f5')+p('M5 57h13m7 0h12m8 0h15')+
    move('cruise',wheels(17,45,28)+r(8,18,48,25,mango,6)+p('M9 24h46v12H9ZM21 24v12m11-12v12m11-12v12',marine)+stroke('M11 40h5m32 0h5',cream,3))],
  u4:[honey,move('hop',fruit(21,23,coral),.6)+move('hop',fruit(43,23,mint),1.2)+p('M8 29h48l-6 22q-1 4-5 4H19q-4 0-5-4Z',mango)+
    r(5,27,54,7,coral,3)+p('M19 29 32 11l13 18M23 40l1 8m8-8v8m9-8-1 8')+c(32,11,3,cream)],
  u5:[pink,p('M0 48q12-7 28-2 19-8 36-2v20H0Z',mint,flat)+r(12,29,40,25,cream,1)+
    p('M5 30 32 8 59 30l-4 5-23-19-23 19Z',coral)+r(27,37,10,17,lilac)+p('M6 54h52')+
    revolve(32,28,heart(0,0,.69,rose),'beat')+windowPane(15,37)+windowPane(40,37)],
  u6:[iris,p('M6 53h52')+profile(19,37,mango,'#92604b')+profile(44,37,mint,plum)+
    move('talk',g('translate(17 4) scale(.86)',bubble(0,0,cream)+dots(11,11)))],
  u7:[sky,screen(10,13,44,32)+p('M10 45h44l6 7q0 3-5 3H9q-5 0-5-3Z',lilac)+
    stroke('M17 25h7m-7 6h17m-17 6h12',plum)+move('talk',g('translate(29 6) scale(.85)',bubble(0,0,cream)+dots(11,11)))],
  u8:[pink,revolve(30,30,heart(0,0,2.27,coral),'beat')+stroke('M9 28h13l4-9 6 18 4-9h12',cream,3)+move('bounce',ball(44,44))],
  u9:[honey,p('M16 50v6m32-6v6')+r(12,21,40,24,coral,7)+p('M32 24v11')+r(12,35,40,13,'#ffb982',5)+
    p('M6 36a5 5 0 1 1 10 0v7h32v-7a5 5 0 1 1 10 0v10q0 5-5 5H11q-5 0-5-5Z',coral)+
    revolve(42,0,p('M0 0v8')+p('M-9 18-4 7h8l5 11Z',mango)+stroke('M-3 20h6','#ffea8b',2),'hang')],
  u10:[aqua,r(11,14,42,40,cream,5)+p('M11 25v-7q0-5 5-5h32q5 0 5 5v7Z',lilac)+p('M21 9v8M43 9v8')+
    repeat(6,i=>r(18+i%3*10,31+Math.floor(i/3)*10,5,5,i===0?mango:coral,1))+tick(47,46)],
  u11:[pink,revolve(32,5,p('M-4 6Q-4 1 0 1c6 0 6 7 0 9v2M-18 19 0 12l18 7')+
    p('M-9 12q9 10 18 0l14 7-6 11-5-3v22h-24V27l-5 3-6-11Z',lilac)+heart(5,25,.55,cream),'hang')+gleam(9,43)+gleam(54,13)],
  u12:[sky,c(17,16,10,mango,flat)+p('M2 55q27-10 60-3v12H0Z',mint,flat)+
    move('roll',wheels(18,51,24)+p('M23 23V13h14v10')+r(9,22,42,28,coral,5)+p('M18 23v26m24-26v26')+g('rotate(-15 30 35)',r(24,31,12,8,cream)))+
    move('float',p('M32 17 57 6l-6 20-6-8-5 4v-5Z',cream,fine)+p('M40 17 57 6 45 18','none',fine))]
};

const bikeWheel=(x,y)=>at(x,y,c(0,0,10,cream)+move('rotate',stroke('M-10 0h20M0-10v20M-7-7 7 7M-7 7 7-7','#b9abef',1.6)+p('M0-10h2')));
const bicycle=bikeWheel(15,43)+bikeWheel(49,43)+
  stroke('M15 43 24 27h19L31 43H15m16 0L21 21m28 22-8-24',ink,5)+
  stroke('M15 43 24 27h19L31 43H15m16 0L21 21m28 22-8-24',coral,1.8)+
  p('M16 20h9m14-2h9q5 0 3 4')+c(31,43,3,mango);
const A2={
  u1:[honey,p('M6 52h52M15 52l-3 6m37-6 3 6')+r(9,25,46,27,'#f8b784',5)+
    r(12,29,40,9,cream,2)+p('M9 39h46v13H9Z',coral)+r(20,13,24,17,mint,4)+
    p('M5 52h54')+move('float',heart(42,17,1,rose))],
  u2:[sky,p('M25 18v-4a7 7 0 0 1 14 0v4')+r(8,31,48,19,mango,5)+r(14,14,36,41,marine,10)+
    p('M14 26q18 8 36 0')+r(20,34,24,16,mango,4)+p('M21 39h22')+
    revolve(40,39,p('M0 0v6')+c(0,6,1.6,coral),'hang')+at(32,22,g('scale(.54)',star))+gleam(53,13)],
  u3:[iris,r(10,21,44,33,plum,4)+r(10,21,44,9,cream,1)+p('M14 30l7-9m6 9 7-9m6 9 7-9')+
    revolve(10,21,r(0,-9,44,9,coral,1)+stroke('M9-7 5-2m17-5-4 5m17-5-4 5',cream,3),'clap')+
    p('M28 35v13l12-7Z',cream,flat)+gleam(55,11)],
  u4:[pink,p('M5 50q25 7 34 0t-1-9q-6 4 4 11m-13-17q-5 8 1 17')+
    move('float',p('M28 33q-15-5-15-15a15 14 0 0 1 30 0q0 10-15 15l4 4h-8Z',coral)+
      stroke('M19 17q0-5 5-7',cream,3)+p('M23 22q5 6 10 0'))+
    move('bob',p('M45 43q-12-7-12-16a12 11 0 0 1 24 0q0 9-12 16Z',mango)+heart(45,28,.63,rose))],
  u5:[sky,p('M6 51h52M11 50V25h42v25Z',cream)+p('M6 25 32 10l26 15H6Z',coral)+
    p('M32 11V3l11 2-11 4Z',lilac)+windowPane(16,31)+windowPane(39,31)+r(28,34,8,16,mango,1)+tick(48,46)],
  u6:[sky,backdrop(47,14)+train],
  u7:[aqua,p('M4 54h56')+bicycle+move('cruise',stroke('M6 14h11m-8-5h14',teal,2.2))],
  u8:[iris,r(10,9,36,46,lilac,4)+page(14,9,34,43,cream)+p('M10 18h8m-8 9h8m-8 9h8m-8 9h8')+
    stroke('M22 29h16m-16 7h10',plum)+move('write',g('rotate(32 45 33)',r(40,13,10,28,mango)+
      p('M40 41h10l-5 9Z',cream)+r(40,9,10,7,coral)))],
  u9:[sky,c(43,15,10,mango,flat)+p('M-3 52 20 15l12 16 9-10 25 33v12H-3Z','#a99cea')+
    p('M12 28 20 15l10 14-7-2-3 4-4-5Z',cream,fine)+p('M0 52q21-14 37-3 13-9 29-6v22H0Z',mint)+
    move('float',p('M26 16q5 0 7 3 2-5 7-5m5 10q3 0 5 3 2-5 6-5'))+p('M19 52h7m6 4h6',cream)],
  u10:[honey,p('M5 53h54')+revolve(42,48,p('M0 0q12 4 12-14t-7-11','none','stroke-width="8"')+
    stroke('M0 0q12 4 12-14t-7-11',mango,3.6),'tail')+p('M15 52q-4-13 6-21h15q10 8 8 21Z',mango)+
    p('M12 24 13 9l10 7q6-2 11 0l9-7 1 15q2 13-16 13T12 24Z','#ffbc67')+
    p('M24 37v10m9-10v10M12 52q0-6 9-4m12 4q0-6 9-4M26 29l2 2 2-2')+
    move('blink',c(21,25,1.9,ink,flat)+c(35,25,1.9,ink,flat))+p('M6 29h8m28 0h8','none',fine)+gleam(51,10,coral)],
  u11:[sky,at(32,32,move('flip',p('M-16-21h32v7q0 8-13 14 13 6 13 14v7h-32v-7q0-8 13-14-13-6-13-14Z',cream)+
    move('sand',p('M-12-13h24q-2 6-12 10-10-4-12-10Z',mango,flat))+stroke('M0-3v16',mango,2)+
    p('M-13 18q13-18 26 0Z',mango,flat)+r(-20,-24,40,6,lilac)+r(-20,18,40,6,lilac)))+gleam(7,26)+gleam(56,37)],
  u12:[pink,p('M31 9a23 22 0 1 0 0 46q8-1 4-9c-4-9 3-11 11-10C65 38 56 9 31 9Z',cream)+
    c(18,23,4,coral)+c(32,17,4,mango)+c(45,24,4,mint)+c(15,36,4,marine)+c(25,45,3.5,pink)+
    revolve(45,42,g('rotate(24)',p('M-3 0q0-28 3-28T3 0Z',mango)+p('M-3-1h6q7 7-3 15-10-8-3-15Z',lilac)),'brush')]
};

const lens=(x,y)=>at(x,y,c(0,0,15,'#c8f0ff')+stroke('M-9-1Q-9-7-3-9',cream,3)+
  g('rotate(-45)',r(-3,15,6,15,mango)));
const cap=p('M15 26v12q15 14 32 0V26Z',lilac)+p('M4 23 32 10l28 13-28 13Z',plum)+
  p('M31 23l22 6v6','none','stroke="#ffcc60"')+revolve(53,33,stroke('M0 0v10',mango,3)+p('M-4 15 0 7l4 8Z',mango,fine),'hang');
const caseArt=p('M22 19v-6q0-4 5-4h10q5 0 5 4v6')+r(8,18,48,35,'#c48563',5)+
  p('M8 23q0-5 5-5h38q5 0 5 5v9l-24 5-24-5Z','#f8ad75')+r(27,32,10,9,mango);
const cup=p('M18 21H8q0 15 13 15m25-15h10q0 15-13 15M32 41v10')+
  p('M16 14h32v8q0 19-16 21-16-2-16-21Z',mango)+r(14,10,36,6,'#ffe28e',2)+
  p('M25 50h14l4 5H21Z',lilac)+at(32,27,g('scale(.75)',star));
const dish=p('M5 36h54Q57 50 37 53H27Q7 50 5 36Z',marine)+p('M18 53h28')+stroke('M15 41h33',cream);
const coin=(x,y,col=mango)=>at(x,y,c(0,0,10,col)+c(0,0,6,'none',fine)+stroke('M-2-3h2v6m-2 0h4',ink,1.5));
const pole=(x,y)=>at(x,y,p('M-4 0 0-36 4 0Z',cream)+revolve(0,-34,repeat(3,i=>g(`rotate(${i*120})`,p('M0 0-4-11 0-19 2-10Z',cream,fine)))+c(0,0,3,mango),'rotor'));
const flower=(x,y,color)=>at(x,y,repeat(5,i=>g(`rotate(${i*72})`,c(0,-5,4,color,fine)))+c(0,0,3,mango,fine));
const TestDaF={
  '1.1':[aqua,r(7,10,50,37,mango,3)+r(11,14,42,29,teal,1)+p('M20 47l-6 10m30-10 6 10')+
    stroke('M17 33l6-13 6 13m-9-4h6m7-3h10m-5-5v10',cream,2.5)+move('write',g('rotate(-15 42 35)',r(34,34,14,5,cream)))],
  '1.2':[iris,move('bob',cap)+g('rotate(8 26 49)',r(12,44,30,10,cream,4)+r(24,43,6,12,coral))+gleam(10,12)+gleam(47,8)],
  '1.3':[sky,p('M8 55h47M9 41h24M19 42v11m18-32a16 16 0 0 1-3 32','none','stroke-width="4"')+
    revolve(36,24,g('rotate(29)',r(-7,-15,14,25,lilac)+r(-9,-19,18,6,plum)+r(-4,10,8,6,mango)),'study')+
    c(36,24,5,coral)+r(13,48,37,7,marine)+stroke('M15 38h9',coral,3)+gleam(14,19)],
  '2.1':[honey,p('M20 32Q7 35 7 19q13 0 13 13M43 33q-4-18 13-21 4 15-13 21Z',mint)+
    move('hop',fruit(31,23,coral))+fruit(18,33,mango)+fruit(43,32,'#a2df76')+dish],
  '2.2':[pink,c(32,32,25,cream,flat)+revolve(32,31,g('scale(1.94)',heart(0,0,1,coral)),'beat')+
    p('M4 32h15l6-10 7 19 5-14 5 5h18','none','stroke-width="4.7"')+stroke('M4 32h15l6-10 7 19 5-14 5 5h18',cream,2.2)],
  '2.3':[aqua,r(23,10,18,15,cream,4)+r(8,18,48,34,coral,6)+
    revolve(32,35,p('M-4-11h8v7h7v8H4v7h-8V4h-7v-8h7Z',cream),'beat')+gleam(52,10)+gleam(9,11)],
  '2.4':[iris,move('bob',cup)+gleam(7,10,coral)+gleam(54,13,mango)+gleam(12,44,marine)],
  '2.5':[sky,p('M13 54v-8C-5 9 38-2 46 24l7 10-6 2v8q0 4-6 4h-7v6Z','#ffc6ab')+
    move('bob',p('M21 30a11 11 0 1 1 13 0l-2 5h-9Z',mango)+p('M24 39h7M28 34v-9l-4-4m4 4 4-4'))+gleam(51,16)+gleam(10,10,coral)],
  '3.1':[pink,move('bob',g('translate(1 5) scale(.81)',bubble(4,5,lilac)+dots(15,16)))+
    move('talk',g('translate(62 25) scale(-1 1)',bubble(1,0,cream)+heart(19,11,.86,rose)))+gleam(49,12,coral)],
  '3.2':[honey,revolve(32,12,at(-32,-12,caseArt),'swing')+tick(48,44)],
  '3.3':[aqua,r(11,22,43,27,lilac,4)+move('drop',coin(30,18))+p('M11 29h41v23H15q-6 0-6-5V27q0-5 5-5',lilac)+
    r(38,35,19,11,mango,3)+c(44,40,1.8,ink,flat)+gleam(49,14,coral)],
  '3.4':[sky,dial(32,34,22,marine)+p('M32 11V6m-5 0h10M48 17l4-4m-2-2 4 4')+gleam(10,12)],
  '3.5':[honey,move('bob',c(32,32,14,mango)+p('M25 31v1m14-1v1m-11 5q4 4 8 0'))+
    revolve(32,32,repeat(10,i=>g(`rotate(${i*36})`,stroke('M0-21v-5','#e68b43',3))),'slow')],
  '4.1':[iris,profile(16,33,coral,plum)+profile(48,33,mint,'#a46945')+move('bob',profile(32,39,mango,ink))+gleam(32,13)],
  '4.2':[sky,g('translate(-1 -7) scale(.87)',globe)+move('talk',bubble(21,28,cream)+dots(32,39))+gleam(51,16)],
  '4.3':[aqua,c(47,16,10,mango,flat)+p('M0 51q17-11 35-2 16-6 29-2v17H0Z',mint,flat)+pole(27,56)+
    p('M50 25 39 41h7l-2 11 12-16h-7Z',mango,fine)],
  '4.4':[sky,backdrop(16,15)+p('M0 54h64')+move('cruise',wheels(18,49,28)+p('M9 48q-2 0-2-6v-5q0-4 8-6l7-12h18q5 0 12 13 6 1 6 7v9Z',coral)+
    p('M16 31h35l-8-12H23ZM32 19v12',marine)+stroke('M52 38h4',cream,3))],
  '4.5':[honey,g('rotate(-10 32 31)',p('M6 18l16-6 20 6 16-6v35l-16 6-20-6-16 6ZM22 12v35m20-29v35',cream)+
    stroke('M10 41q17-19 40-8',teal,2.6))+move('bob',p('M36 39q-13-14-13-21a13 13 0 0 1 26 0q0 7-13 21Z',coral)+c(36,18,5,cream))],
  '4.6':[aqua,repeat(3,i=>at(10+i*16,52,move('bar',r(0,-(13+i*9),11,13+i*9,[lilac,marine,mint][i],2),2-i*.45)))+
    p('M5 53h54')+move('bob',p('M9 27 22 15l8 4L48 6M39 6h9v9','none','stroke-width="3"'))],
  '4.7':[iris,repeat(4,i=>g(`rotate(${90*i} 32 32)`,repeat(4,j=>p(`M${20+j*8} 7v10`))))+r(14,14,36,36,plum,5)+
    r(20,20,24,24,mint,3)+move('beat',p('M34 22 24 34h7l-2 8 11-13h-7Z',mango,fine))],
  '4.8':[pink,p('M16 25 47 7')+c(47,7,2.5,coral)+r(6,21,52,32,coral,5)+c(22,37,11,cream)+
    revolve(22,37,c(0,0,6,lilac),'beat')+r(38,27,14,7,cream)+move('tune',p('M44 28v5'))+p('M39 40h12m-12 6h12')+
    move('echo',p('M11 15q4 0 4 4m-4-10q10 0 10 10'))],
  '4.9':[iris,p('M32 14v37m-7 0h14')+r(19,50,26,6,mango)+
    revolve(32,17,p('M-19 0h38')+[-19,19].map(x=>at(x,0,p('M-9 19 0 0l9 19')+
      p('M-10 19h20q-1 8-10 8t-10-8Z',mango))).join(''),'weigh')+c(32,17,4,coral)],
  '4.10':['#574b87',r(21,26,22,26,cream,2)+p('M21 29q3 8 8 3v5q6 4 6-5l8-2v-3H21Z','#ffbf82',fine)+
    r(13,51,38,5,lilac)+p('M32 26v-6')+revolve(32,23,p('M0 0q-11-2-1-17 12 14 1 17Z',mango,'stroke="#ffe8a1"'),'flame')+
    gleam(15,15)+gleam(47,20,cream)+gleam(9,34,cream)],
  '5.1':[sky,globe+revolve(32,32,p('M-26-6a26 26 0 0 1 45-12l-7-1m7 1-1-7M26 6A26 26 0 0 1-19 18l7 1m-7-1 1 7','none','stroke="#348979" stroke-width="3"'),'slow')],
  '5.2':[aqua,g('translate(0 1) scale(.91)',leaves)+move('scan',g('translate(11 5) scale(.84)',lens(32,35)+
    p('M24 42q-3-16 15-16 1 17-15 16Zm0 0 9-10',mint,fine)))],
  '5.3':[iris,p('M25 11h14v16l14 22q3 6-5 6H16q-8 0-5-6l14-22Z',cream)+
    p('M21 35q6-4 12 0t10 0l9 15q2 5-5 5H16q-7 0-4-5Z',mint)+r(21,8,22,6,lilac)+bubbly(28,47)+gleam(47,20)]
};


// B2 is illustrated in the same 64-unit space as the other courses. The
// larger landscapes use these subjects with their local animation pivots.
const arch=(x,y)=>at(x,y,r(-2.5,0,5,18,cream,1)+p('M-4 0h8M-4 18h8'));
const orbit=angle=>g(`rotate(${angle})`,'<ellipse rx="25" ry="10" stroke-width="1.85"/>');
const castleSide=x=>at(x,0,p('M-8 55V31l-2-3v-9h5v5h4v-5h4v5h4v-5h4v9l-2 3v24Z',lilac)+
  p('M-8 31H9M0 38v6')+stroke('M-6 50h3',cream,1.9));
const B2={
  u1:[sky,p('M8 53V26L26 12l18 14v27Z',cream)+p('M4 26 26 7l22 19-4 4-18-15L8 30Z',coral)+
    p('M16 53V36a6 6 0 0 1 12 0v17',teal)+p('M5 53h53')+
    move('bob',p('M41 37v-5h9v5')+r(32,36,26,18,mango,3)+p('M38 37v16m14-16v16')+
      g('rotate(-12 45 45)',r(42,43,6,5,cream,1)))+gleam(51,13)],
  u2:[iris,move('talk',g('translate(63 25) scale(-1.13 1.13)',bubble(0,0,mint)+p('M11 9v1m14-1v1m-12 4q5 6 10 0')))+
    move('bob',g('translate(4 8) scale(1.12)',bubble(0,0,cream)+dots(11,11)))+gleam(12,51)],
  u3:[honey,g('rotate(-7 31 32)',r(10,10,37,46,lilac,4)+r(14,8,37,46,cream,4)+
    c(26,20,4,coral)+p('M19 31q1-7 7-7t7 7Z',marine)+stroke('M37 18h8m-8 6h6M21 37h22M21 44h11',plum,2.5))+
    tick(48,46)+gleam(5,12,coral)],
  u4:[aqua,profile(15,37,lilac,plum)+profile(49,37,mango,'#935c49')+profile(32,40,coral,ink)+
    revolve(32,16,heart(0,0,1.07,rose),'beat')+gleam(12,14)+gleam(51,18)],
  u5:[iris,revolve(32,32,orbit(0)+orbit(60)+orbit(120)+c(25,0,4,coral)+c(-12.5,-21.65,4,mint)+c(-12.5,21.65,4,marine),'slow')+
    c(32,32,6,mango)+gleam(9,11,coral)+gleam(54,53)],
  u6:[sky,screen(9,12,46,35)+p('M9 46h46l6 6q0 3-5 3H8q-5 0-5-3Z',lilac)+p('M27 50h10')+
    move('bob',p('M26 29v-5a6 6 0 0 1 12 0v5',cream)+r(22,27,20,13,mango,3)+p('M32 32v3'))+
    gleam(54,10,coral)],
  u7:[honey,r(10,25,44,24,'#ffa984',1)+repeat(4,i=>arch(15+11.3*i,28))+
    r(8,24,48,5,cream,1)+p('M5 24 32 7l27 17Z',coral)+r(8,47,48,5,cream,1)+r(5,52,54,4,mango,1)+
    revolve(32,18,c(0,0,3.6,mango),'beat')+gleam(9,11,teal)+gleam(53,9)],
  u8:[sky,p('M32 25V5')+at(32,6,move('swing',p('M0 0h16l-4 4 4 5H0Z',coral)))+
    r(20,22,24,33,cream,1)+p('M24 55V43a8 8 0 0 1 16 0v12Z',plum)+p('M28 28v1m8-1v1')+
    castleSide(14)+castleSide(50)+p('M3 55h58')],
  u9:[pink,p('M10 38v-6a22 22 0 0 1 44 0v6h-6v-6a16 16 0 0 0-32 0v6Z',lilac)+
    r(6,31,12,20,marine,5)+r(46,31,12,20,marine,5)+
    revolve(32,38,heart(0,0,1.04,coral),'beat')+move('float',g('translate(46 18) scale(.67)',note))],
  u10:[aqua,r(19,41,26,14,marine,5)+p('M16 55h32M32 11v7')+move('beat',c(32,9,4,coral))+
    r(6,26,52,12,lilac,4)+r(10,16,44,29,cream,8)+r(15,22,34,17,ink,6)+
    move('blink',stroke('M23 28v4m18-4v4',mint,3.6))+stroke('M29 33q3 4 6 0',cream,1.8)+
    c(32,50,2.2,mango,flat)+gleam(54,11)]
};

const library={a1:A1,a2:A2,b2:B2,testdaf:TestDaF};
const personalThemes=[
  [/evcil|hayvan|tier/,A2.u10],[/seyahat|tatil|reise|urlaub|turizm/,TestDaF['4.5']],
  [/sağlık|gesund/,TestDaF['2.3']],[/vücu|körper/,TestDaF['2.2']],[/spor|sport/,TestDaF['2.4']],
  [/ulaşım|verkehr|tren|bahn/,A2.u6],[/aile|familie|wohnen|^ev\b/,A1.u5],[/zaman|zeit/,A1.u2],
  [/şehir|stadt/,A1.u3],[/dünya|çevre|welt|umwelt|doğa/,TestDaF['5.1']],[/medya|medien/,TestDaF['4.8']],
  [/iş |meslek|beruf|arbeit/,TestDaF['3.2']],[/alışveriş|yemek|beslenme|essen|einkauf/,A1.u4],
  [/teknoloji|technik/,TestDaF['4.7']],[/iletişim|dil|sprache/,TestDaF['4.2']],
  [/okul|eğitim|schule|bildung/,TestDaF['1.1']],[/üniversite|studium/,TestDaF['1.2']],
  [/sanat|kunst/,A2.u12],[/bilim|wissenschaft/,TestDaF['1.3']],[/kimya|chemie/,TestDaF['5.3']]
];
export function illustration(topic,level) {
  const units=library[level];
  if(units && Object.hasOwn(units,topic.id))return units[topic.id];
  const title=(topic.title||'').toLocaleLowerCase('tr');
  return personalThemes.find(([match])=>match.test(title))?.[1]||A2.u8;
}
export const props={A1,A2,B2,TestDaF,bookStack,plant,note,globe,cap,caseArt,train,leaves,flower,ball,bicycle,pole,
  fruit,tick,gleam,star,heart,coin,profile,dial,bubble,dots,at,g,p,r,c,move,stroke,repeat,windowPane,cream,mango,coral,lilac,rose,marine,mint,plum,ink,teal,flat,fine};

import {props,illustration} from './illustrations.mjs';
import {unitPicture} from './miniatures.mjs';

// A common 960 × 176 stage. All essential foreground elements sit in the last
// 350 units, so the scene can extend under the cards on a narrow screen.
const {A1,A2,B2,TestDaF,bookStack,plant,note,globe,cap,caseArt,train,flower,ball,bicycle,pole,
  fruit,gleam,star,heart,coin,dial,bubble,dots,at,g,p,r,c,move,stroke,repeat,windowPane,
  cream,mango,coral,lilac,rose,marine,mint,plum,ink,teal,flat,fine}=props;
const place=(x,y,s,body,angle=0)=>g(`translate(${x} ${y}) scale(${s}) rotate(${angle})`,body);
const object=(x,y,s,body,angle=0)=>place(x,y,s,at(-32,-32,body),angle);
const day=i=>A1['u'+i][1], life=i=>A2['u'+i][1], exam=id=>TestDaF[id][1];
const plus=i=>unitPicture({id:'u'+i},'b1')[1];
const shadow=(x,y,w)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="5" fill="#504677" opacity=".16" stroke="none"/>`;
const line=(x,y,w)=>p(`M${x} ${y}h${w}`);
const trail=(d,col='#9880cc')=>p(d,'none',`stroke="${col}" stroke-width="2.4" stroke-dasharray="5 8"`);
const birds=move('float',p('M0 0q8-1 13 6q3-9 12-11m2 18q6-2 10 4 4-7 9-7'));
const plane=move('float',p('M0 17 58 0 36 35 25 24 12 32l2-12Z',cream)+p('M12 32 14 20 58 0 25 24Z',lilac)+p('M20 23l5 1'));
const cloud=p('M0 21q2-10 15-10c2-18 30-21 35-2q17-7 22 12Z','var(--mist)',flat);
const tree=(x,y,s=1,col=mint)=>place(x,y,s,p('M-18-39q0-33 18-33t18 33q0 21-18 21t-18-21Z',col)+p('M0 0v-50m0 22-10-9m10 2 9-11'));
const pine=(x,y,s)=>place(x,y,s,p('M0 0v-19')+p('M-21-12-9-33h-7L-6-51h-5L0-75l12 24H6l11 18h-7l12 21Z',mint));
const windows=(cols,rows)=>repeat(rows,j=>repeat(cols,i=>r(7+14*i,8+j*16,6,9,'#fff1ba',.8)));
const house=(x,y,s,wall,roof)=>place(x,y,s,r(-29,-54,58,54,wall,1)+p('M-33-52-22-71h44l11 19Z',roof)+
  p('M-21-53v-10l6-6 6 6v10m18 0v-10l6-6 6 6v10',cream)+p('M-15-60v4m30-4v4')+
  windowPane(-20,-43)+windowPane(-5,-43)+windowPane(10,-43)+windowPane(-20,-22)+windowPane(10,-22)+r(-6,-21,12,21,plum,1));
const tower=(x,y,s,col)=>place(x,y,s,r(-28,-86,56,86,col,1)+r(-20,-94,40,8,cream,1)+p('M-4-94v-12')+at(-28,-86,windows(4,5)));
const cluster=house(648,152,.84,'#ffc3a3',coral)+house(706,152,1.16,cream,lilac)+house(761,152,.81,'#ffdfa3',teal);
const kiosk=(x,col,stock)=>at(x,152,r(-47,-69,94,69,cream)+r(-40,-54,80,37,'#ace2f8')+
  p('M-53-66-43-89h86l10 23Z',col)+repeat(4,i=>p(`M${-40+i*24}-68l${4-i*3}-19h11l${i*3-4} 19Z`,cream,flat))+
  repeat(9,i=>p(`M${-54+12*i}-66h12v4q-6 11-12 0Z`,i%2?cream:col,fine))+stock+
  r(-46,-19,92,19,col,2)+r(-51,-24,102,7,cream));
const bench=at(0,0,p('M-30 0v-32M30 0v-32')+r(-38,-32,76,14,'#ed9a6e',3)+r(-40,-13,80,8,'#f8bb78',2));
const streetLamp=at(0,0,p('M0 0v-62')+p('M-6 0v-8H6v8Zm0-61-4-21h20L6-61Z',cream)+p('M-12-82 0-94l12 12ZM0-94v-4',plum)+c(0,-72,4,mango,flat));
const academy=at(771,152,r(-75,-72,150,72,'#edab82')+r(-38,-88,76,88,cream)+p('M-86-70-75-90H75l11 20Z',coral)+
  repeat(3,j=>[-66,-52,43,57].map(x=>windowPane(x,-60+19*j)).join(''))+
  p('M-43-69 0-106l43 37Z',mango)+p('M-40-69h80v6h-80Z',cream)+
  [-33,-19,11,25].map(x=>r(x,-62,8,56,'#f9ce92',1)).join('')+
  r(-10,-40,20,35,plum,8)+r(-45,-6,90,6,cream,1)+dial(0,-82,10,cream)+p('M0-107v-23l23 6-23 7Z',coral));
const clockTower=at(786,152,r(-23,-82,46,82,'#ffc08f')+r(-27,-85,54,8,cream)+
  p('M-27-85 0-125l27 40Z',teal)+p('M0-125v-9')+dial(0,-56,16,cream)+r(-8,-26,16,26,plum,7));
const painting=r(-37,-50,74,55,cream)+p('M-31-5-9-36 1-18l12-16L31-9v8h-62Z',lilac)+c(17,-37,7,mango,flat)+
  p('M-22 5-32 33m52-28 12 28M0-50v-8')+r(-41,3,82,6,'#f6a275');
const film=r(-42,-33,84,53,plum,5)+r(-35,-25,70,37,'#c8b6fc')+c(15,-14,7,mango,flat)+
  p('M-34 7-13-16 1 0l9-7 22 18h-66Z',mint,fine)+p('M0 20v10m-24 0h48');
const satellite=at(0,0,p('M-26 25-10-8 19 24ZM-19-26l38 38C-27 33-39-5-19-26Z',cream)+p('M0-7 16-22')+
  c(16,-22,4,coral)+move('echo',p('M16-35q12 0 14 13m-14-22q21 1 24 22')));
const palm=at(0,0,p('M-7 0q20-45 12-89h6q10 52-4 89Z','#ffba80')+
  p('M8-83q-26-9-39 10-1-28 28-24-13-15-30-13 26-18 42 11 13-24 36-10-18 3-24 14 30-6 31 18-19-11-30-6 22 12 10 35-6-21-23-27-18 12-21 28-13-21 20-36Z',mint));
const beacon=at(0,0,p('M-20 0-13-77h26L20 0Z',cream)+p('M-15-59h30l1 18h-32Zm-3 37h36l2 21h-40Z',coral)+
  r(-13,-94,26,18,mango)+p('M-18-94 0-110l18 16Z',coral)+r(-20,-80,40,6,plum)+p('M0-110v-6m0 22v13'));
const pot=(x,s=1.8)=>place(x,152-10*s,s,plant(0,0));
const papers=at(0,0,r(-36,-40,72,80,cream,4)+stroke('M-25-25h29m-29 13h50m-50 13h50m-50 13h37',plum,3)+r(-17,-47,34,12,mango,4));
const mug=at(0,0,p('M17-27q26-5 13 12-3 5-13 4')+p('M-20-34h40v17q0 17-20 17t-20-17Z',coral)+heart(0,-16,.93,cream)+
  move('rise',p('M-7-42q-6-6 0-13'))+move('rise',p('M4-42q-6-6 0-13'),1.6));
const pens=at(0,0,g('rotate(-15)',r(-5,-76,9,62,mango)+p('M-5-76l5-10 4 10Z',cream))+
  g('rotate(8)',r(-7,-67,9,55,lilac))+g('rotate(18)',r(-1,-72,9,55,coral))+
  p('M-22-45h44L16 0h-32Z',mint)+line(-20,-34,40)+line(-18,-9,36));
const books=(x,s=1.6)=>object(x,152-20*s,s,bookStack);
const world=(x,s=1)=>place(x,152,s,p('M0-28V0m-21 0h42M-37-95A51 51 0 0 0 36-24')+
  object(0,-60,2.1,globe));
const shirtRack=at(0,0,p('M0 0v-89h128V0M-7 0H7m114 0h14')+
  repeat(3,i=>at(25+i*39,-94,place(0,-2,1.05,at(-32,0,day(11).replaceAll(lilac,[lilac,coral,mint][i]))))));
const pizza=p('M0 0 7-36q20 0 31 17Z',mango)+p('M6-36q20-1 32 17l-4 6Q22-29 5-29Z',coral)+c(13,-17,3,coral)+c(22,-14,3,coral);
const flask=exam('5.3');
const tubes=at(0,0,repeat(3,i=>at(-22+i*22,0,p('M-7-73H7V-16a7 7 0 0 1-14 0Z',cream)+
  p(`M-7-${34+i*7}h14V-16a7 7 0 0 1-14 0Z`,[rose,mango,marine][i])+line(-9,-73,18)))+
  p('M-36-44V0M36-44V0')+r(-41,-49,82,7,'#f7b37a')+r(-41,-7,82,7,'#f7b37a'));
const staff=at(0,0,c(0,-1,39,cream)+c(0,-1,32,mint)+p('M-20-2h12l6-11 7 23 7-14h10','none','stroke-width="4"'));
const bag=at(0,0,p('M-20-50v-9a20 20 0 1 1 40 0v9')+p('M-30-54h60l6 54h-72Z',mango)+heart(0,-29,1.3,cream));
const sprig=(x,y,col=coral)=>at(x,y,p('M0 0v-21m0 14-8-7m8 3 9-7')+flower(0,-24,col));


// Set backdrops are composed separately from the badges, with a different
// combination of landmarks and smaller objects for each built-in topic.
const light=(x,s=1)=>place(x,152,s,streetLamp);
const park=tree(634,152,1.3)+tree(677,152,.72,'#b2de86')+at(730,152,bench)+light(894);
const port=at(890,152,beacon)+at(667,51,birds);
const flight=trail('M355 116C477 189 497 36 564 88s-78 58-5 3q26-20 82-31')+place(647,44,.92,plane,-4);
const solar=place(714,152,1.9,pole(0,0))+place(638,152,1.16,pole(0,0));
const districts=tower(683,152,.93,lilac)+tower(735,152,1.25,marine)+tower(782,152,.75,coral);
const groceries=kiosk(795,coral,repeat(4,i=>at(-30+i*20,-34,fruit(0,0,[coral,mango,mint,coral][i]))));
const posts=p('M0-78V0')+p('M-30-76h60l10 10-10 10h-60Z',coral)+p('M30-53h-60l-10 10 10 10h60Z',mango)+line(-20,-66,38)+line(-12,-43,28);
const tableCafe=kiosk(740,teal,at(-10,-25,place(0,0,.66,mug))+place(12,-24,.67,pizza));
const beach=at(876,152,palm)+at(663,35,birds);
const nearby=tree(641,152,1.22)+house(706,152,1,cream,coral)+tree(895,152,1.42);
const shrub=tree(898,152,.86,'#b7dc84')+tree(862,152,1.3);
const crystals=place(881,152,1.1,tubes)+pot(645,1.6);
const deskLight=at(0,0,p('M-15-4 9-51-20-84','none','stroke-width="6"')+c(9,-51,6,mango)+c(-20,-84,5,lilac)+
  p('M-19-81q-23-10-39 16l38 22q14-22 1-38Z',mango)+r(-36,-8,47,8,lilac));
const A1sets={
  u1:['sky',()=>flight+world(781,1.07)+books(875,1.17)+place(841,40,1.45,bubble(0,0,cream)+dots(11,11),6)+
    place(678,152,.84,posts)+gleam(730,33)+gleam(921,89,coral)],
  u2:['city',()=>cluster+clockTower+light(891)+object(846,123,1.16,caseArt)+tree(618,152,.68)+at(666,41,birds)],
  u3:['city',()=>districts+tree(628,152,1)+light(898)+at(632,26,birds)+
    at(780,151,move('cruise',r(-63,-65,135,53,mango,11)+c(-36,-9,10,plum)+c(46,-9,10,plum)+
      repeat(5,i=>r(-57+i*26,-58,20,25,marine,3))+p('M-36-56v20m78-20v20')+stroke('M-60-25H69',coral,4)+stroke('M60-18h8',cream,4)))],
  u4:['town',()=>tree(631,152,1.2)+kiosk(684,teal,at(-14,-24,place(0,0,.75,pizza)))+groceries+object(859,121,1.31,day(4))+sprig(910,152,mango)],
  u5:['town',()=>tree(677,152,1.6)+house(779,152,1.4,cream,coral)+shrub+at(650,152,bench)+sprig(728,152)+sprig(820,152,mango)+move('bob',heart(827,49,1.6,rose))],
  u6:['town',()=>light(641)+tableCafe+tree(904,152,1.45)+at(847,152,bench)+place(805,61,1.42,bubble(0,0,cream)+dots(11,11),-9)+sprig(669,152)],
  u7:['studio',()=>pot(658,2.18)+object(778,95,2.33,day(7))+at(894,152,mug)+gleam(679,51)+gleam(905,82,rose)],
  u8:['park',()=>tree(631,152,1.3)+object(738,100,1.92,exam('2.4'))+place(831,127,2.3,move('bounce',ball(0,0)))+sprig(903,152)+at(862,50,birds)],
  u9:['room',()=>pot(659,2.54)+object(771,89,2.52,day(9))+at(916,151,deskLight)+books(862,1.1)],
  u10:['study',()=>books(670,1.73)+at(894,152,pens)+object(790,100,2.08,day(10))+place(652,54,.84,plane,-9)],
  u11:['room',()=>pot(636,2.35)+at(692,152,shirtRack)+place(866,152,1.1,bag)+gleam(895,38,rose)],
  u12:['sea',()=>beach+place(640,152,.92,posts)+object(760,112,1.72,exam('4.5'),7)+place(729,22,.95,plane,-7)]
};
const A2sets={
  u1:['room',()=>at(657,152,pens)+books(753,1.94)+place(753,79,1,dial(0,0,29,coral))+at(839,152,mug)+pot(899,2.62)],
  u2:['academy',()=>academy+tree(640,152,1.46)+object(854,111,1.67,life(2))+tree(924,152,.89)],
  u3:['arts',()=>place(755,98,1.63,film)+object(852,109,1.78,life(3),-9)+
    at(647,151,p('M-23-51h46L15 0h-30Z',coral)+stroke('M-13-46l5 40m8-40v40m13-40L8-6',cream,6)+repeat(5,i=>c(i*10-20,-52-(i%2)*6,7,'#ffdf91',fine)))],
  u4:['town',()=>park+object(798,92,2.08,life(4))+sprig(859,152)+gleam(712,55,rose)],
  u5:['city',()=>academy+light(881)+tree(634,152,1.2)+place(693,112,.93,papers,-9)+at(820,34,birds)],
  u6:['city',()=>cluster+p('M906 152V31h-43v15')+dial(863,60,20,cream)+
    object(792,118,2.12,train)+object(668,126,1.21,caseArt)],
  u7:['town',()=>tree(641,152,1.22)+place(698,152,.85,posts)+shrub+object(791,100,2.36,bicycle)+at(724,38,birds)],
  u8:['study',()=>at(916,152,deskLight)+books(682,1.9)+object(788,101,2.1,life(8),-8)+at(874,152,mug)],
  u9:['park',()=>pine(649,152,1.3)+pine(690,152,.91)+at(750,45,birds)+
    at(798,152,p('M-80 0-17-85H20L87 0Z',mango)+p('M-26 0 20-85 87 0Z',coral)+p('M5 0 24-54 57 0Z',plum)+p('M13-95 22-84l7-11'))+sprig(696,152,mango)+pine(910,152,1.5)],
  u10:['room',()=>pot(651,2.06)+object(748,99,2.3,life(10))+at(847,152,p('M-29 0h58l-6-24h-46Z',marine)+r(-25,-30,50,8,cream))+move('bob',heart(829,72,1.5,coral))+sprig(903,152)],
  u11:['city',()=>house(728,152,1,cream,coral)+clockTower+house(850,152,.86,'#fac087',lilac)+tree(666,152,1.18)+light(902)+at(823,35,birds)],
  u12:['arts',()=>at(769,103,place(0,0,1.47,painting))+object(853,115,1.57,life(12))+at(651,152,pens)+move('bob',place(680,58,1.28,note,-11))]
};
const B1sets={
  u1:['night',()=>pine(650,152,1.27)+pine(690,152,.82)+house(804,152,.88,cream,coral)+pine(888,152,1.39)+
    at(753,66,`<g class="comet">${stroke('M0 0 84-52m-44 40 59-37','#ffe8a4',4)+place(0,0,1.92,star)}</g>`)],
  u2:['town',()=>nearby+r(811,31,10,23,coral)+house(795,152,1.53,'#ffe486',lilac)+move('rise',c(816,26,5,cream,flat))+sprig(848,152)+at(620,152,bench)],
  u3:['studio',()=>pot(645,2.4)+object(764,93,2.68,plus(3))+object(864,118,1.6,exam('2.1'))+gleam(694,49)],
  u4:['town',()=>kiosk(670,coral,at(-6,-26,place(0,0,.7,mug)))+object(799,86,2.73,plus(4))+tree(893,152,1.33)+light(606)],
  u5:['study',()=>at(649,152,pens)+move('bob',object(766,48,1.29,cap))+object(767,114,1.68,plus(5))+pot(893,2.7)+gleam(845,44)],
  u6:['city',()=>districts+tower(854,152,.76,mango)+light(621)+tree(901,152,1.1)+at(828,30,birds)+object(795,121,1.41,caseArt)],
  u7:['town',()=>park+object(808,79,1.68,plus(7),-5)+sprig(836,152)+sprig(815,152,mango)+move('bob',heart(884,43,1.06,rose))],
  u8:['city',()=>tree(606,152,.99)+kiosk(683,lilac,at(0,-25,place(0,0,.35,bag)))+groceries+place(876,152,.94,bag)+gleam(679,32)],
  u9:['sea',()=>port+at(631,152,palm)+move('float',at(763,145,p('M0-6v-100L-49-22H0M9-92v70h47Z',cream)+p('M-68-12H66L44 7h-96Z',coral)+p('M0-105h27l-27 12Z',mango)))],
  u10:['park',()=>solar+tree(839,152,1.67)+tree(891,152,1.08,'#bddf80')+sprig(784,152)+sprig(756,152,mango)+at(881,46,birds)]
};

const b2Subject=(i,x,y,s,angle=0)=>object(x,y,s,B2['u'+i][1],angle);
const B2sets={
  u1:['town',()=>tree(628,152,1.2)+place(692,152,.83,posts)+b2Subject(1,789,103,2.3)+tree(901,152,1.38)+sprig(865,152)+at(674,32,birds)],
  u2:['studio',()=>pot(647,2.25)+books(726,1.02)+b2Subject(2,787,79,2.32)+at(887,152,mug)+gleam(866,49,coral)],
  u3:['study',()=>at(651,152,pens)+b2Subject(3,747,96,2.16,3)+object(862,117,1.73,caseArt)+gleam(886,47,rose)],
  u4:['park',()=>tree(640,152,1.61)+tree(683,152,.88,'#b8de88')+b2Subject(4,776,98,2.26)+sprig(856,152,mango)+light(902,1.1)+at(837,39,birds)],
  u5:['lab',()=>place(662,152,.9,tubes)+b2Subject(5,783,86,2.21)+object(889,116,1.56,flask)],
  u6:['room',()=>books(657,1.44)+b2Subject(6,777,97,2.36)+place(893,152,.92,bag)+gleam(705,56,coral)],
  u7:['city',()=>light(618)+place(677,113,.96,painting)+b2Subject(7,796,97,2.27)+tree(897,152,1.32)+sprig(868,152)],
  u8:['night',()=>pine(638,152,1.38)+pine(685,152,.82)+b2Subject(8,786,97,2.32)+pine(895,152,1.69)+gleam(709,44,cream)],
  u9:['arts',()=>pot(645,2.26)+move('float',place(697,67,1.35,note,-16))+b2Subject(9,775,100,2.67)+books(887,1.37)+move('bob',heart(889,60,1.25,coral))],
  u10:['sky',()=>tower(649,152,.96,marine)+tower(696,152,.66,lilac)+b2Subject(10,788,99,2.28)+place(898,125,1.06,satellite)+gleam(688,37,coral)]
};

const TestSets={
  '1.1':['study',()=>books(675,1.62)+object(779,97,2.22,exam('1.1'))+at(885,152,pens)+gleam(658,58)],
  '1.2':['academy',()=>academy+tree(885,152,1.32)+light(645)+object(681,120,1.43,cap,-12)+at(820,27,birds)],
  '1.3':['lab',()=>crystals+object(766,98,2.31,exam('1.3'))+gleam(820,34)],
  '2.1':['studio',()=>pot(658,2.4)+object(774,98,2.49,exam('2.1'))+place(888,131,2.9,fruit(0,0,coral))+gleam(850,65)],
  '2.2':['lab',()=>place(659,110,.93,papers,-8)+object(772,93,2.25,exam('2.2'))+pot(893,2.64)],
  '2.3':['lab',()=>place(689,107,1.05,staff)+object(798,103,2.05,exam('2.3'))+pot(907,2.3)],
  '2.4':['park',()=>tree(657,152,1.25)+object(749,101,2.34,exam('2.4'))+object(846,121,1.28,bicycle)+at(830,38,birds)],
  '2.5':['study',()=>pot(648,2.52)+object(771,99,2.37,exam('2.5'))+books(875,1.43)+gleam(713,28)],
  '3.1':['town',()=>park+move('bob',place(736,55,1.61,bubble(0,0,lilac)+dots(11,11)))+move('talk',place(846,73,1.4,g('scale(-1 1)',bubble(1,0,cream)+heart(19,11,.78,rose))))+sprig(825,152)],
  '3.2':['studio',()=>at(656,152,mug)+place(744,96,1.19,papers,-9)+object(818,115,1.74,caseArt)+pot(907,2.13)],
  '3.3':['study',()=>object(729,105,2.17,exam('3.3'))+pot(902,2.74)+repeat(3,i=>at(831,142-i*12,r(-23,-5,46,12,mango,5)))+move('bob',place(831,87,2.18,coin(0,0)))],
  '3.4':['study',()=>books(678,1.67)+object(789,96,2.29,life(11))+at(881,152,mug)+gleam(695,44)],
  '3.5':['sea',()=>beach+place(743,147,1.1,bench)+place(632,153,.77,palm)+move('bob',place(790,68,1.36,note,-12))],
  '4.1':['city',()=>districts+object(813,103,2.14,exam('4.1'))+tree(900,152,1.37)+light(617)],
  '4.2':['sky',()=>world(741,1.04)+books(846,1.62)+move('bob',place(816,37,1.73,bubble(0,0,cream)+dots(11,11)))+place(636,70,.84,plane,-7)],
  '4.3':['park',()=>solar+tree(887,152,1.45)+tree(924,152,.82)+at(810,152,p('M-10 0v-18H0V0Z',plum)+p('M-38-18-27-57h61L24-18Z',marine)+p('M-32-38h61M-8-57l-9 39m30-39L3-18'))],
  '4.4':['city',()=>districts+object(801,120,1.99,train)+tree(641,152,.87)+light(897)],
  '4.5':['sea',()=>port+place(662,152,.96,posts)+object(781,99,2.06,exam('4.5'))+place(722,21,.66,plane)],
  '4.6':['city',()=>tower(682,152,1.1,marine)+tower(890,152,.82,lilac)+object(786,100,2.27,exam('4.6'))+place(695,122,2.78,coin(0,0))],
  '4.7':['lab',()=>place(651,111,1.4,satellite)+object(791,102,2.22,day(7))+pot(895,1.8)+gleam(874,53)],
  '4.8':['arts',()=>place(716,101,1.54,satellite)+object(824,104,2.12,exam('4.8'))+move('bob',place(636,79,1.16,note,-14))],
  '4.9':['academy',()=>house(680,152,1.1,cream,coral)+house(886,152,.82,cream,lilac)+object(786,97,2.3,exam('4.9'))+tree(616,152,.91)],
  '4.10':['night',()=>pine(657,152,1.11)+books(724,1.31)+object(811,96,2.29,exam('4.10'))+pine(904,152,1.54)+gleam(701,68,cream)],
  '5.1':['park',()=>tree(644,152,1.46)+tree(694,152,.88)+object(774,87,2.25,exam('5.1'))+place(890,152,1.76,pole(0,0))+sprig(858,152)],
  '5.2':['lab',()=>pot(661,2.86)+object(784,93,2.51,exam('5.2'))+place(893,152,.91,tubes)],
  '5.3':['lab',()=>at(681,152,tubes)+object(790,96,2.42,flask)+object(888,118,1.42,exam('1.3'))]
};
const themes={a1:A1sets,a2:A2sets,b1:B1sets,b2:B2sets,testdaf:TestSets};
const swatches={
  sky:['#bfe0ff','#c8bcf4','#fdf1cd'],city:['#c8c1fe','#b8b7ed','#ffddaf'],
  town:['#bdebe6','#a9d2d4','#fff1bf'],park:['#c0e7ff','#9dc5dc','#c1f0da'],
  sea:['#c4e5ff','#a9bedf','#ffe7a6'],academy:['#bcdfff','#afaadd','#ffe6be'],
  night:['#8576d1','#7872bb','#ae8dc9'],study:['#d5c2ff','#b9aae7','#ffe8c4'],
  room:['#ffc9bb','#e8a6a4','#ffedc7'],studio:['#98dfdb','#99c6d0','#ffe4b9'],
  lab:['#b9d8fe','#a3b5ed','#caecfe'],arts:['#ffc4dc','#d7a3cf','#ffecb8']
};
const silhouette=p('M0 155V96h25V69h21V56h11v13h16v43h12V87h28V47h9v-8h11v8h10v50h18V70h33v54h21V87h17v-7h12v7h11v16h48V63h38v75h19v-22h26V79h21v-9h13v9h9v28h20V53h12v-9h14v9h11v62h28V87h25V60h13v-8h10v8h12v46h19V84h31v42h27V92h38v30h19V57h33v57h51V73h44v40h62V83h34v23h21V56h23v-7h7v7h21v99Z','var(--distance)',flat);
const hills=p('M0 126Q88 65 194 118T365 110Q441 63 514 115T692 111Q754 69 868 116Q912 97 960 88V176H0Z','var(--distance)',flat);
const ridge=p('M0 146 111 48l49 47 45-25 120 84 127-101 53 38 52-17 122 76 160-98 121 95v23H0Z','var(--distance)',flat)+
  p('M75 80 111 48l33 32-17-6-11 10-16-13Zm343 0 34-27 33 24-24-5-9 9-11-9Z','var(--mist)',flat);
const mist=place(50,34,.9,cloud)+place(256,64,1.36,cloud)+place(491,28,.76,cloud)+place(873,30,1.17,cloud);
const sparkling=repeat(13,i=>place(25+(i*173)%900,22+(i*23)%68,.7+i%4*.28,gleam(0,0,i%2?cream:mango)));
const ribbons=trail('M-9 52 Q110 118 220 68T430 74T617 63','var(--distance)')+repeat(10,i=>c(24+i*62,74+19*Math.sin(i*1.18),4+i%2*2,i%2?cream:'var(--distance)',flat));
const sheets=repeat(4,i=>place(60+151*i,112+i%2*6,1.16,[papers,bookStack,pens,note][i],i%2?19:-13));
const chemistry=repeat(4,i=>place(81+i*153,101-i%2*37,.82,
  repeat(3,n=>g(`rotate(${n*60})`,'<ellipse rx="50" ry="19"/>'))+c(0,0,6,ink)));
const indoor=new Set(['study','studio','room','arts','lab']);
function background(kind) {
  if(indoor.has(kind)){
    const details=kind==='lab'?chemistry:kind==='arts'?repeat(6,i=>place(54+93*i,114-36*(i%2),1.45,i%2?note:star,i%2?15:-22)):sheets;
    return ribbons+`<g opacity=".14" stroke="var(--shade)">${details}</g>`+sparkling+
      p('M0 152h960v24H0Z','var(--shelf)',flat)+stroke('M0 152h960','var(--distance)');
  }
  const range=kind==='park'||kind==='night';
  const low=kind==='sea'||kind==='sky';
  const scenery=(range?ridge:silhouette)+(kind==='sea'?'':hills);
  const light=kind==='night'?c(571,64,36,'#fff7be',flat)+sparkling:
    c(kind==='sky'?834:558,87,52,'var(--disc)',flat)+mist;
  const edge=kind==='sea'?p('M0 137q204-24 442 1t296 3q98-8 222-2v37H0Z','var(--water)',flat)+
    stroke('M12 144h106m-79 10h46m71-12h128m-45 13h93m75-3h49m40 9h118m139 1h87','var(--mist)',3):
    p('M0 155q86-36 202-6t228-2 172 0Q760 169 960 121v55H0Z','var(--bank)',flat);
  const west=low?place(92,121,1.03,birds)+place(304,42,.85,birds):range?
    pine(68,152,1.12)+pine(116,152,.68)+pine(273,152,.82)+pine(313,152,.56):
    tree(88,152,.82)+house(143,152,.89,'#ffe1a5',coral)+house(198,152,1.1,cream,lilac)+tree(242,152,1);
  return light+`<g opacity=".53">${scenery}</g>`+edge+`<g opacity=".55">${west}</g>`;
}
function choose(topic,level) {
  const catalog=themes[level];
  if(catalog && Object.hasOwn(catalog,topic.id))return catalog[topic.id];
  // Imported courses can use any title, even when the original level has no units.
  const picture=illustration(topic,level);
  for(const [key,library] of Object.entries({a1:A1,a2:A2,testdaf:TestDaF})){
    const id=Object.keys(library).find(k=>library[k]===picture);
    if(id)return themes[key][id];
  }
  return A2sets.u8;
}
export function panorama(topic,level) {
  const [kind,build]=choose(topic,level);
  const [sky,shade,horizon]=swatches[kind];
  return `<div class="unit-land ${kind}" aria-hidden="true" style="--air:${sky};--shade:${shade};--horizon:${horizon}">
    <svg viewBox="0 0 960 176" focusable="false" fill="none" stroke="${ink}" stroke-width="2.55" stroke-linecap="round" stroke-linejoin="round">
      ${background(kind)}
      ${shadow(775,154,155)}
      <g class="unit-foreground">${build()}</g>
      ${line(604,152,324)+line(583,152,10)+line(647,161,60)+line(861,164,28)}
    </svg>
  </div>`;
}

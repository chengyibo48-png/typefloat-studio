import {flex} from './motion-tone.js'
import {surface} from './surface93.js'
// Each entry describes a small acoustic space, colour, distance to the
// reflecting surfaces and the proportion of reflected energy.
const spaces=[
 [1840,18,.14],[2160,39,.24],[2310,14,.13],[1920,48,.31],
 [2580,9,.08],[2210,17,.13],[2030,37,.23],[1590,22,.18],
 [1920,45,.24],[2650,31,.2],[1630,24,.24],[2290,54,.26]
]
const modes={shot:0,land:1,pause:2,fill:3,story:4,egg:5,trail:6,link:7}
const energies=[.00046,.00037,.000087,.00078,.00088,.00023,.00014,.00032]
const bamboo=[1,1.62,2.81,3.86],wood=[1,1.47,2.29,3.34],hollow=[1,1.84,2.72],metal=[1,2.43,3.83]
function render(ctx,e,event,take){
 const group=modes[event],seal=group===1,comma=group===2,load=group===3,story=group===4
 const {r,span:S,brush:B,rub:R,shell:H,pearl:P,stroke,finish}=surface(ctx,e,take,group)
 const [colour,room,wet]=spaces[e],n=S(.84,1.18),p=S(.89,1.1),d=S(.8,1.15)
 const second=(take&1)!==0
 function cloth(at,level,length=180){
   R(second?'silk':'hem',at,.93*n,level*.66,length,S(0,.16),S(6,18))
   B(at+5,length,S(20,46),S(940,1650),.74,level*.86,.78)
 }
 function paper(at,level,length=149){
   R(second?'leaf':'page',at,S(.77,1.14),level*.62,length,S(0,.18),6)
   B(at+2,length*.74,S(7,17),S(1160,2280),.97,level*.72,.84)
   B(at+S(28,51),length*.62,18,S(660,1050),.62,level*.47,.94)
 }
 function fizz(at,level,duration,base){
   B(at,duration,23,base*.91,.78,level*.72,.85)
   for(let j=0;j<6;j++){
     const t=r(),f=base*S(.74,2.3)
     B(at+t*duration*.87,S(8,39),S(1,5),f,S(3,13),level*S(.12,.46)*(1-t*.6))
   }
 }
 function chuff(at,level,len,base){
   B(at,len,S(14,39),base,.62,level,.91)
   B(at+S(15,33),len*.92,S(20,45),base*2.6,1.02,level*.48,.76)
 }
 // Tiny time shifts belong to the material behind the first contact.
 // The leading edge stays locked to the event from the renderer.
 if(group===0){
   switch(e){
   case 0: // Airmail. Paper curling away from a yielding rubber die.
     R(second?'slip':'page',0,1.14*p,1.21,149,S(0,.11))
     B(0,94*n,7,S(365,529),1.6,.42)
     B(12,138*n,24,S(1080,1510),.8,.59,.83)
     if(take%3===0)H(3,S(400,595),15,.4,wood,3)
     break
   case 1: // Small rounded wheel joint and steam trailing in its wake.
     R(second?'foot':'pad',0,.8*p,.66,136,S(0,.08),6)
     B(1,114*d,12,S(158,242),2.5,.72,.63)
     chuff(S(9,29),S(.48,.74),246*n,653*p)
     if(take%3!==1)H(S(24,50),S(283,422),22,.53,metal,5)
     break
   case 2: // Soda. Small asymmetric, short pops in a halo of fine fizz.
     fizz(0,.6,156*n,S(1140,1690))
     R(second?'wet':'drop',2,S(.74,1.31),.71,75,S(.02,.2),4)
     P(S(3,12),S(448,857),S(34,67),.98,S(.12,.51))
     if(r()<.39)P(S(37,89),S(675,1180),S(19,35),.29,.13)
     break
   case 3: // Soft-tissue bell. The pressure and the escaping air are separate.
     B(0,188*n,19,S(208,346),3.07,.47,.7)
     B(8,175*d,40,S(411,614),1.76,.39,.83)
     R('wet',3,.62*p,.57,162,S(.02,.09),14)
     P(S(14,48),S(309,577),S(58,95),.81,S(.16,.46))
     if(take%3!==1)P(S(65,106),S(497,741),S(37,74),.47,S(.16,.35))
     fizz(S(39,72),.44,172,S(706,1164))
     break
   case 4: // Press. A felted platen and occasional little ends of newsprint.
     H(0,353*p,14,.6,wood,3.8);R(second?'book':'felt',0,1.15*p,.8,83,0,4)
     B(S(3,12),77*n,11,S(697,1240),1.29,.78,.53)
     if(take%3!==2)paper(S(13,30),.88,134)
     break
   case 5: // Short pencil strokes, alternate dragging the nib and lifting it.
     B(0,147*d,S(10,30),S(659,927),2.13,.72,.87)
     B(S(1,9),S(78,144),18,S(1397,2221),1.1,.51,.93)
     R(second?'slip':'page',1,.82*p,.87,152,S(.07,.24),9)
     if(take%4===0)B(63,60,6,406*p,2.9,.54,.61)
     break
   case 6: // Two overlapping curtains, quiet pressure in the lens hood.
     R(second?'hem':'felt',0,.92*n,.66,119,0,6)
     B(0,104*n,8,S(356,610),2.2,.55)
     B(S(10,33),169*d,37,S(1100,1770),.71,.47,.62)
     if(second)H(S(21,40),S(480,540),14,.34,metal,4)
     B(21,208*d,42,S(175,234),2.84,.39)
     break
   case 7: // Soft leather bellows stretching against fabric.
     cloth(0,1.04,218*d);B(0,141*n,16,S(184,297),1.34,.69,.84)
     R(second?'pad':'foot',S(5,21),.76*p,.53,142,S(0,.13),9)
     if(!second)B(49,104,18,532*p,3.41,.35,.92)
     break
   case 8: // A floating silk flap with a faint glint from the embroidered rim.
     cloth(1,.82,206*n)
     B(0,164*d,18,S(432,646),1.73,.68,.67)
     B(S(18,68),106*d,19,S(1487,2171),1.18,.41,.71)
     if(take%3!==1)H(S(8,36),S(807,1070),71,.32,metal,10)
     break
   case 9: // Each bore has its own pitch range. A paper fan opens behind it.
     H(0,second?S(421,483):S(527,593),S(14,27),.67,bamboo,3.5)
     R(second?'block':'wood',3,S(.81,1.05),.52,99,0,4)
     B(2,119*n,11,S(386,837),2.32,.61,.62)
     cloth(S(18,35),.32,128*d)
     break
   case 10: // Valve radio. Short cone excursion into a warm wooden case.
     B(0,164*d,18,S(146,218),2.88,.41,.66)
     H(1,S(176,232),52*n,.41,wood,11)
     R(second?'block':'pad',S(1,13),.66*p,.56,117,.03,6)
     B(S(9,24),142*n,29,S(514,886),1.34,.52,.68)
     break
   case 11: // Tape brushing velvet. Diffuse lower reflection, no motor beep.
     B(0,134*n,10,S(322,517),3.12,.57,.61)
     R(second?'felt':'hem',1,S(.79,1.17),.82,136,S(.02,.14),7)
     B(9,180*d,28,S(179,261),2.13,.49)
     B(S(11,44),168*n,41,S(946,1470),.73,.36,.7)
     if(!second)B(74,139*d,19,457*p,3.24,.27,.58)
     break
   }
   // Resonance from the moving part can carry over the next contact.
   // Use irregular damping and paired resonances, never a retriggered beep.
   const a=S(7,33),b=S(41,86)
   switch(e){
     case 0:H(a,S(481,638),26,.34,wood,8);B(b,179,29,811*n,4.7,.32);break
     case 1:B(a,184,23,238*n,2.81,.43,.71);H(b,533*p,43,.4,metal,8);break
     case 2:B(a,162,36,648*n,2.51,.31,.82);break
     case 3:B(b,253,46,344*p,4.1,.42,.64);break
     case 4:H(a,S(277,387),19,.55,hollow,5);R('leaf',b,.77,.28,113,.11,9);break
     case 5:B(a,209,32,547*n,3.3,.64,.88);break
     case 6:H(a,S(737,857),52,.52,metal,9);B(b,253,39,804*p,4.6,.31);break
     case 7:B(a,217,33,307*p,2.17,.49,.91);H(a,192*n,28,.33,hollow,9);break
     case 8:H(a,S(615,702),106,.75,[1,2.07,3.31],17);B(b,241,52,833*p,4,.32);break
     case 9:B(a,167,18,second?375*n:602*n,5.6,.55);B(b,182,44,844*n,1.5,.26);break
     case 10:H(a,S(264,348),93,.67,[1,1.54,2.06,3.24],13);B(b,226,52,846*p,4.4,.42,.86);break
     case 11:B(b,236,28,552*p,8.9,.56,.66);H(a,S(338,495),83,.63,[1,1.93,2.94],15);break
   }
 }else if(group===7){
   // Linked strokes get material movement without a second trigger impact.
   // Their peaks sit between attacks. Use different gestures, not quieter
   // copies of an attack or a loop stretched to the word's length.
   switch(e){
     case 0: // Tracing the leading corner of a thin airmail envelope.
       R(second?'leaf':'fan',0,.91*p,1.1,204,S(.04,.31),S(12,37))
       R('slip',S(37,75),.94*n,.48,136,.09,36)
       B(12,238,53,871*p,2.4,.42,.82)
       break
     case 1: // Air spilling around a turning wheel.
       R('foot',1,.61*p,.68,209,.17,36)
       B(4,304,77,237*p,4.36,.64,.7)
       chuff(54,.46,235*n,1168*n)
       if(second)H(84,613*p,65,.23,metal,25)
       break
     case 2: // Scattered, very small soda bubbles.
       fizz(0,.61,228,1560*p)
       R(second?'wet':'drop',14,1.22*n,.62,118,.1,20)
       for(let k=0;k<(second?2:3);k++)P(27+k*56+S(0,27),S(778,1360),S(19,33),S(.27,.56),.11)
       break
     case 3: // Displaced water, then a single trapped bubble.
       R('drop',8,.53*n,.76,214,.05,25)
       B(0,347,58,282*p,4.5,.71,.75)
       P(S(52,96),S(249,418),S(71,113),.61,.24)
       fizz(128,.19,176,849*n)
       break
     case 4: // Newsprint carried by the platen.
       R(second?'page':'fan',0,.97*p,.72,169,S(.06,.26),S(12,26))
       R('leaf',S(28,65),.84*n,.54,146,S(.05,.23),19)
       B(1,179,24,483*n,2.5,.63,.77)
       break
     case 5: // A pencil arcing across rough paper.
       R('slip',1,.64*n,.75,185,.19,30)
       B(0,188,55,1472*p,3.4,.76,.98)
       B(S(24,65),145,62,781*n,5,.52,.95)
       break
     case 6: // A damped iris, followed by the glass.
       R('hem',2,1.2*p,.65,158,.08,28)
       H(4,S(663,953),89,.43,metal,S(21,41))
       B(13,246,72,586*n,3.4,.5,.72)
       break
     case 7: // The pleated leather contracts.
       R(second?'silk':'pad',1,.77*p,.78,204,S(.08,.25),S(14,36))
       R('hem',63,.84*n,.65,163,.09,40)
       B(0,243,38,197*n,3,.48,.48)
       break
     case 8: // Loose silk with a small enamel ornament swinging behind.
       R(second?'silk':'hem',0,1.32*n,.79,217,.13,36)
       H(S(13,55),S(701,924),126,.51,[1,2.13,2.87],35)
       B(54,280,57,1496*n,1.94,.28,.7)
       break
     case 9: // Air over the two bamboo chambers.
       R('fan',15,.82*p,.55,171,.12,34)
       B(0,234,45,(second?427:558)*p,9,.78,.98)
       B(49,177,48,1108*p,4.8,.36,.77)
       break
     case 10: // Slow wooden cabinet resonance.
       R('pad',4,.81*p,.56,183,S(.04,.21),S(12,23))
       H(11,S(205,302),92,.57,wood,19)
       B(9,297,50,506*n,3.5,.71,.84);B(53,189,38,1140*p,2.8,.38,.81)
       break
     case 11: // Two turns of tape pass a felt guide under uneven tension.
       R('felt',0,.84*n,.64,238,.14,19)
       R('slip',44,.53*n,.7,191,.11,31)
       B(0,316,43,412*n,5.3,.73,.87)
       B(56,217,43,1338*p,3.9,.48,.94)
       break
   }
 }else if(group===6){
   // A low shared tail links adjacent letters. Only a few start each second.
   // Texture continues between contacts without a looping sound or a pitched bed.
   switch(e){
     case 0:B(0,488,91,707*p,2.3,.7,.84);B(44,363,122,1287,1.1,.46,.82);H(53,570*p,83,.33,hollow,29);break
     case 1:B(0,589,96,218*p,1.93,.73,.96);chuff(73,.62,446,711);H(39,687*p,107,.24,metal,27);break
     case 2:fizz(0,.81,430,1355);P(93,S(628,986),42,.34,.16);P(211,S(774,1281),38,.26,.18);B(49,337,49,685,2,.33);break
     case 3:B(0,619,93,229*p,4.7,.63,.63);B(20,537,152,474*n,4.3,.49,.64);P(140,533*p,92,.49,.33);fizz(204,.33,303,767);break
     case 4:B(0,360,53,723*p,1.92,.64,.84);paper(59,.43,224);B(75,295,110,1313,1.63,.44,.84);break
     case 5:B(0,398,114,1008*p,2.4,.7,.97);B(21,431,152,559*p,1.44,.51,.91);R('page',123,.6,.31,213,.07,28);break
     case 6:B(0,589,101,494*p,4.8,.57,.54);H(8,803*n,133,.56,metal,24);B(119,361,118,1187,3.04,.38);break
     case 7:B(0,463,127,310*p,1.86,.86,.73);cloth(58,.58,275);B(131,337,94,509*n,2.32,.46,.71);break
     case 8:cloth(4,.48,421);H(17,692*p,119,.66,[1,2.01,3.07],22);H(103,1348*p,91,.21,metal,38);B(27,557,148,841*n,2.72,.57);break
     case 9:B(0,518,129,604*p,5.6,.73,.59);B(7,426,73,1140*n,2.15,.33,.82);H(64,424*n,72,.37,bamboo,21);break
     case 10:B(0,526,83,248*p,3.4,.62,.71);B(59,406,134,348*n,2.44,.62,.86);H(18,313*p,113,.47,wood,29);B(63,278,56,1067*p,2.65,.41,.89);break
     case 11:B(0,646,133,314*p,5.9,.76,.98);B(134,436,117,589*n,4.93,.43,.81);B(13,549,144,908,1.4,.31,.88);break
   }
 }else if(comma){
   // Punctuation gives the main contact a rest.
   if(e<2){chuff(0,.68,248,e?486:890);R('slip',12,p,.47,116,.07,9)}
   else if(e<4){fizz(0,.79,142,e===2?1090:585);P(22,S(356,609),42,.36,.14)}
   else if(e<6)paper(0,.72,166)
   else if(e<8){cloth(1,.58);B(0,145,13,291*p,1.27,.53)}
   else if(e<10){cloth(0,.81,192);B(8,139,28,659*p,1.37,.55)}
   else{B(0,203,24,228*p,1.88,.84);chuff(2,.51,144,605)}
   if(e===2||e===3)P(72,(e===2?701:352)*p,64,.34,.23)
   else if(e===8||e===6)H(18,(e===6?812:671)*p,86,.5,metal,16)
   else if(e===9)H(38,516*p,39,.48,bamboo,7)
   else B(38,231,53,(e===1||e>=10?264:493)*p,3.82,.59,.68)
 }else if(seal){
   // Close the whole phrase once. Let the last tiny reflection outlive the gesture.
   switch(e){
   case 0:paper(0,.72,190);R('book',52,.81,.89);H(53,291*p,19,.55,wood);R('leaf',96,.78,.4);break
   case 1:chuff(0,.74,367,533);R('foot',35,.75,.74);H(82,298*p,22,.37,metal);H(157,185,21,.29,wood);break
   case 2:fizz(1,.72,319,1245);P(6,S(418,609),61,.62,.24);P(99,S(824,1031),44,.39,.26);R('wet',134,.87,.34);break
   case 3:B(0,334,46,194*p,2.27,.8,.54);fizz(36,.44,310,684);P(31,323*p,109,.88,.47);P(163,487*p,81,.56,.4);break
   case 4:R('book',0,.96,.8);H(0,285,16,.55,wood);paper(36,.73,203);R('page',124,.75,.36);break
   case 5:paper(0,.47,233);B(18,206,47,1086,1.51,.7,.92);B(76,93,14,578,2.01,.4);R('felt',211,1.19,.48);break
   case 6:R('hem',0,.78,.76);H(0,584,18,.43,metal);R('pad',53,.82,.55);chuff(7,.5,329,627);break
   case 7:chuff(1,.64,336,385);R('silk',31,.78,.87);H(169,183,20,.37,hollow);R('foot',167,.8,.51);break
   case 8:cloth(0,.83,307);cloth(113,.58,253);H(54,963*p,71,.19,metal,12);H(111,1491*p,52,.097,hollow,11);break
   case 9:H(3,415*p,24,.49,bamboo);R('wood',6,.78,.56);cloth(26,.65,288);H(125,533*p,24,.41,bamboo);break
   case 10:H(7,146,44,.46,wood,11);R('pad',14,.87,.73);B(0,351,49,236,1.95,.78,.64);B(59,259,42,691,1,.43);break
   case 11:R('slip',7,.58,.42);B(0,258,36,258,2.37,.69);B(112,285,46,467,2.5,.48,.58);R('hem',183,.67,.49);break
   }
 }else{
   // Loading draws the material in. A rear mechanism travels farther than
   // a brief tap on the chamber and gets its own second action.
   const far=story?1.38:load?1:.48
   switch(e){
   case 0:
     paper(0,.78,192);R('slip',81*far,.79,.74);chuff(72,.51,235*far,791)
     if(story){for(const t of [141,223,294,351,404,449,491])B(t,86,10,S(418,612),1.7,.44,.41);paper(482,.66,218)}
     else R('book',255*far,.92,.68);break
   case 1:
     chuff(0,.72,296*far,521)
     for(const t of story?[7,98,329,412,602,679]:[8,91,265,337]){
       R(r()>.5?'block':'foot',t*(!load&&!story?.48:1),S(.68,.94),.64,116,0,6)
       H(t*(!load&&!story?.48:1)+9,S(201,337),20,.29,wood)
     }
     chuff(292*far,.49,248,929);break
   case 2:
     fizz(0,.85,367*far,1410)
     for(const t of story?[0,79,163,391,443,533]:[11,89,215,274])P(t*(load||story?1:.47),S(389,820),S(38,68),S(.48,.87),S(.12,.49))
     R('wet',161*far,1.07,.42);break
   case 3:
     B(0,418*far,62,219*p,2.35,.86,.86);B(68,318*far,91,412,1.4,.46,.74)
     fizz(49,.58,347*far,731);P(52,S(284,393),108,.83,.39);P(173*far,398*p,79,.42,.23)
     if(story){fizz(485,.64,234,516);P(561,303*p,139,.53,.28)}
     break
   case 4:
     R('leaf',0,.76,.77);paper(55,.65,230*far);R('fan',106*far,.72,.36,150,.14,14)
     for(const t of story?[7,151,252,313,469]:[5,173,244]){H(t*far,354*p,13,.49,wood);R('felt',t*far,.91,.52)}
     break
   case 5:
     R('page',0,.72,.72);B(7,206*far,33,784*p,1.1,.54,.9)
     B(102*far,222*far,59,1493*p,1.26,.55,.97)
     R('slip',203*far,.85,.68);if(story)paper(434,.69,243)
     break
   case 6:
     R('hem',0,.85,.83);B(14,227*far,36,441*p,1.81,.6,.74)
     for(const t of story?[10,63,142,311]:[8,161]){H(t*far,534*p,18,.38,metal);R('felt',t*far,.89,.53)}
     cloth(136*far,.58,186*far);break
   case 7:
     R('pad',1,.72,.75);cloth(23,.78,222*far);chuff(67,.61,327*far,341)
     H(283*far,196*p,28,.4,wood,9);R('silk',213*far,.69,.68);if(story)R('foot',610,.74,.72)
     break
   case 8:
     cloth(0,.85,226*far);cloth(99*far,.68,247*far)
     for(const t of story?[9,142,394,465]:[27,212])H(t*far,S(825,1422),57,.21,metal,11)
     if(story)cloth(489,.78,253);break
   case 9:
     cloth(1,.73,263*far);paper(103*far,.57,177*far)
     for(const t of story?[3,177,248,442]:[8,129,244]){H(t*far,S(410,562),21,.54,bamboo);R('wood',t*far,.98,.39)}
     break
   case 10:
     chuff(0,.59,307*far,479);H(13,187*p,39,.42,wood,6);R('pad',6,.87,.67)
     B(184*far,267,57,341,1.26,.69,.83);R('block',261*far,.77,.63)
     if(story){chuff(433,.45,273,914);H(553,165,35,.42,wood)}
     break
   case 11:
     R('felt',1,.87,.74);B(0,347*far,51,342*p,1.77,.71,.82);R('slip',47,.67,.49)
     B(136*far,254*far,57,954*p,1.44,.52,.98);R('pad',299*far,1.18,.71)
     if(story){B(406,221,52,569,2.1,.51,.62);R('hem',551,.81,.61)}
     break
   }
 }
 if(seal||story||load){
   const t=seal?64:load?113:216
   switch(e){
     case 0:B(t,246,48,585,1.86,.55);H(t+55,431*p,34,.34,wood,9);break
     case 1:H(t+84,512*p,94,.26,metal,9);B(t+77,293,39,352,1.49,.43);break
     case 2:P(t+114,S(556,847),55,.29,.32);fizz(t,.39,287,997);break
     case 3:P(t+63,311*p,127,.38,.24);B(t+72,309,75,234,2.44,.52);break
     case 4:H(t,304,22,.53,wood,6);B(t+76,164,51,682,2.45,.52);break
     case 5:B(t+54,228,36,617,2.56,.58,.9);H(t+94,443*p,24,.31,hollow,7);break
     case 6:H(t+14,731*p,119,.34,metal,19);B(t+42,244,66,991,5.2,.36);break
     case 7:H(t+55,264*p,46,.27,wood,10);B(t+41,219,61,288,1.48,.42);break
     case 8:H(t,641*p,97,.48,[1,2.03,3.12],14);B(t+68,281,55,1203,4.4,.28);break
     case 9:H(t+55,535*p,41,.51,bamboo,8);B(t+31,211,23,475,5.46,.41);break
     case 10:H(t,226*p,82,.54,wood,13);B(t+25,280,38,343,3.44,.46);break
     case 11:B(t+92,327,43,528,6,.56);B(t+30,224,67,228,2.83,.47);break
   }
 }
 flex(e,group,take,stroke,S)
 return finish(energies[group],colour*S(.86,1.12)*(group===7?1.08:group===0?.98:1),room*S(.9,1.12),wet*.66)
}
export function gestures(ctx){
 const pool=new Map()
 return (edition,event,variation)=>{
   const take=variation%(event==='shot'?12:event==='link'?8:event==='pause'?5:3)
   const key=edition*128+modes[event]*16+take
   if(!pool.has(key)){
     if(pool.size>=84)pool.delete(pool.keys().next().value)
     pool.set(key,render(ctx,edition,event,take))
   }
   return pool.get(key)
 }
}

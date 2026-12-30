// A painted diptych for each skin. Never draw a second sky on the near plane.
// CSS pixels throughout. Fine motifs keep a constant aspect ratio on portrait screens.
export function sceneryB(g,p,w,h,night,layer){
 if(!(w>0&&h>0))return
 const near=layer==='near',R=Math.min(w,h),S=Math.min(w/1050,h/740),tau=Math.PI*2
 const dark=night||p===6||p===7||p===11
 const ivory='#fff3d1',gold='#e9b359'
 let seed=317029+993*p+(near?321:0)
 function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 function ramp(v,...colors){colors.forEach((c,j)=>v.addColorStop(j/(colors.length-1),c));return v}
 const grad=(x,y,a,b,...c)=>ramp(g.createLinearGradient(x,y,a,b),...c)
 function brush(c,a){g.fillStyle=c;g.globalAlpha=a}
 function stamp(x,y,s,angle,fn){g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);fn();g.restore()}
 function tile(x,y,dx,dy,c,a){brush(c,a);g.fillRect(x,y,dx,dy)}
 function shape(fn,c,a,width=0){
   g.beginPath();fn();g.globalAlpha=a
   if(width){g.lineWidth=width;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function line(x,y,xx,yy,c,a,t=1){shape(()=>{g.moveTo(x,y);g.lineTo(xx,yy)},c,a,t)}
 function circle(x,y,r,c,a,t=0,beg=0,end=tau){shape(()=>g.arc(x,y,r,beg,end),c,a,t)}
 function halo(x,y,r,c,a){const f=ramp(g.createRadialGradient(x,y,0,x,y,r),c,c+'00');tile(x-r,y-r,2*r,2*r,f,a)}
 function spark(x,y,r,c,a){
   shape(()=>{g.moveTo(x,y-r);for(const [dx,dy] of [[.68,0],[0,1],[-.68,0],[0,-1]])g.quadraticCurveTo(x,y,x+r*dx,y+r*dy)},c,a)
 }
 function stars(c,n,cutoff){
   for(let j=0;j<n;j++){
     let x=random()*w,y=random()*h*cutoff,r=.35+random()**5*1.15
     circle(x,y,r,c,.11+random()*.52)
     if(r>1.43){halo(x,y,10,c,.19);spark(x,y,4.6,c,.61)}
   }
 }
 function ripples(y,x,c,n,a){
   const dy=h-y
   for(let j=0;j<n;j++){
     const t=random(),u=random()-.5
     tile(x+(u+.5*random()-.25)*R*(.13+.64*t),y+t*dy,R*(.003+random()*.044),.5+t*1.75,c,a*(.12+random()*.88)*(1-.65*t))
   }
 }
 function ridge(y,amp,base,top,bottom,opacity,detail=6){
   // Midpoint displacement makes small fragmented outcrops along the ridge.
   let q=base.map(v=>y+amp*v)
   for(let j=0;j<detail;j++){
     const next=[q[0]]
     for(let n=1;n<q.length;n++)next.push((q[n-1]+q[n])/2+amp*(random()-.5)*.48*.58**j,q[n])
     q=next
   }
   shape(()=>{g.moveTo(-3,h+2);q.forEach((v,k)=>g.lineTo(w*k/(q.length-1),v));g.lineTo(w+3,h+2)},grad(0,y-amp,0,y+amp,top,bottom),opacity)
   return t=>q[Math.round(t*(q.length-1))]
 }
 function branches(x,y,s,c,a){
   stamp(x,y,s,0,()=>{
     line(0,2,0,-41,c,a,1)
     for(let j=0;j<9;j++){
       const yy=-46+j*4.2,dx=1.8+j*.98
       shape(()=>{g.moveTo(-dx,yy+6);g.lineTo(-1,yy-2);g.lineTo(0,yy-6);g.lineTo(dx,yy+7);g.lineTo(0,yy+3)},c,a)
     }
   })
 }
 function optic(c,amber){
   const y=h*.837,mc=w*(w<h?.7:.796),my=h*.213,rad=.109*R
   if(!near){
     halo(mc,my,rad*3.68,c,.28)
     if(!amber){
       stars('#e8f5ff',172,.76)
       for(let j=0;j<38;j++){
         const u=random(),r=rad*(1.22+u*7.2)
         circle(mc,my,r,c,.056+random()*.12,.6,-3.1+random()*.7,-1.21+random()*2.3)
       }
     }else{
       halo(.94*w,my,R*.54,'#ff9b5c',.33)
       for(let j=0;j<16;j++){
         let y0=my+(random()-.24)*rad*2.2
         line(mc-(.5+random()*3)*rad,y0,mc+(random()*3+.1)*rad,y0,ivory,.11,random()*2+.45)
       }
     }
     const orb=amber?grad(0,my-rad,0,my+rad,'#fffdd6','#ffcb7a','#ed8054'):grad(mc-rad,my-rad,mc+rad,my+rad,'#ffffef','#a3c1d6','#5d809d')
     circle(mc,my,rad,orb,amber?.7:.55)
     g.save();g.clip()
     if(!amber){
       for(let j=0;j<72;j++){
         let x=mc+(random()-.5)*rad*2,yy=my+(random()-.5)*rad*2,r=rad*(.011+random()**4*.16)
         circle(x,yy,r,'#345772',.04+random()*.08)
         circle(x,yy,r,c,.17,.7,.35,2.5)
       }
     }else for(let i=0;i<9;i++)tile(mc-rad,my+(i*.095+.05)*rad,2*rad,.8+i*.53,'#9d4039',.48)
     g.restore()
     circle(mc,my,rad+3,c,.46,.9)
     circle(mc,my,rad*1.25,c,.22,.75)
     for(let i=0;i<64;i++)stamp(mc,my,rad,tau*i/64,()=>line(1.25,0,i%8?1.286:1.35,0,c,.34,.009))
     if(!amber){
       line(mc-1.46*rad,my,mc+1.46*rad,my,c,.26)
       line(mc,my-1.46*rad,mc,my+1.46*rad,c,.26)
     }
     const dawn=amber?'#f2a765':'#a1bed0',shade=amber?'#823d36':'#263f61'
     ridge(h*.755,h*.158,[-.7,-.4,-.29,.26,-.29,.03,-.46,-.32,-1],shade,dawn,.58)
     ridge(h*.803,h*.112,[-.9,-.32,-.42,-.13,.15,-.3,-.02,-.45,-.18],shade,dawn,.78)
     tile(0,y,w,h-y,grad(0,y,0,h,dawn,shade),.78)
     ripples(y,mc,c,112,.76)
     // A domed observatory stands on the shore, or a cable crosses the film.
     if(!amber)stamp(w*.881,y,.94*S,0,()=>{
       tile(-22,-31,61,31,'#21354b',.82);tile(-4,-46,43,20,'#1d3248',.91)
       circle(17,-45,22,'#1d3248',.95,0,Math.PI,tau)
       circle(17,-45,22,c,.72,1.1,3.16,4.95)
       line(7,-53,-20,-75,'#25405a',1,6);line(-17,-71,-23,-64,'#25405a',1,3)
       line(-4,-43,39,-43,c,.48,.9)
       for(let j=0;j<7;j++)tile(-17+j*7,-25,4,7,ivory,.72)
       halo(0,-23,22,gold,.26)
     })
     else{
       shape(()=>{g.moveTo(w*.56,.728*h);g.quadraticCurveTo(w*.84,h*.852,w,.555*h)},'#652c2d',.54,1.2)
       stamp(w*.905,h*.687,S,-.15,()=>{
         line(0,0,0,11,'#512739',.7,2);tile(-15,11,30,21,'#5e2535',.76)
         for(let i=0;i<4;i++)tile(-13+i*7,14,5,8,ivory,.69)
       })
     }
     return
   }
   for(let j=0;j<30;j++){
     let x=random()*w,yy=h*(.736+random()*.28),r=(.004+.045*random()**3)*R
     halo(x,yy,r*1.35,c,.12);circle(x,yy,r,c,.036+random()*.089)
   }
   if(amber){
     for(const a of [-1,1]){
       const x=a<0?0:w,b=Math.min(w*.033,h*.052)
       tile(x,0,-a*b,h,'#441e30',.38);line(x-a*b*1.22,0,x-a*b*1.22,h,c,.28,.9)
       for(let cy=0;cy<h;cy+=1.07*b)shape(()=>g.roundRect(x-a*b*.25,cy,-a*b*.48,b*.39,b*.08),ivory,.53)
     }
     tile(0,0,w*.116,h,grad(0,0,.116*w,0,'#ff8633','#ff863300'),.53)
   }else{
     for(let i=0;i<=100;i++){
       const x=w*(.266+i*.00468)
       line(x,.911*h,x,.911*h+(i%10?i%5?4:8:13)*S,c,.47,.89)
     }
   }
   for(let i of [1,-1])for(let j of [1,-1]){
     let x=w*(.5-.428*i),yy=h*(.5-.336*j)
     line(x,yy,x+i*R*.044,yy,c,.48,1.3);line(x,yy,x,yy+j*R*.044,c,.48,1.3)
   }
 }
 function leaf(x,y,len,angle,width,c,a,stroke){
   stamp(x,y,len,angle,()=>{
     shape(()=>{g.moveTo(0,0);g.bezierCurveTo(.3,-width,.66,-width*.54,1,.15);g.quadraticCurveTo(.41,width,.0,0)},c,a)
     if(stroke)shape(()=>{g.moveTo(0,0);g.quadraticCurveTo(.43,-width*.39,.91,.1)},stroke,a*.8,.009)
   })
 }
 function bamboo(x,y,scale,angle,ink,a,count){
   stamp(x,y,scale,angle,()=>{
     for(let i=0;i<count;i++){
       const z=i*119
       const tone=grad(-8,0,8,0,ink,ink+'8c',ink+'c7',ink)
       shape(()=>{g.moveTo(-8,z);g.quadraticCurveTo(-5,z+57,-9,z+114);g.lineTo(8,z+114);g.quadraticCurveTo(6,z+57,9,z)},tone,a)
       line(-10,z-1,10,z-1,ink,a*1.47,3);line(-8,z+2,8,z+2,ivory,a,.8)
       line(-4,z+9,-5,z+104,ivory,a*.65,.95)
       const sign=i%2?1:-1
       if(i%3===1)continue
       stamp(0,z,1,0,()=>{
         g.scale(sign,1)
         shape(()=>{g.moveTo(0,0);g.quadraticCurveTo(49,-57,145,-42)},ink,a*1.27,1.8)
         for(let j=0;j<8;j++){
           const x=31+14*j,yy=-.65*x+.0024*x*x
           leaf(x,yy,47+random()*48,j%2?-.8+random()*.4:random()+.15,.091,j%3?ink:'#9a863d',j%3?a*1.23:a*.86,ivory)
         }
       })
     }
   })
 }
 function scroll(){
   const ink=night?'#75aea1':'#265e51',deep=night?'#092c35':'#15584d',pale=night?'#a0d2c5':'#f1f4d8'
   if(!near){
     let x=w*.785,y=h*.22
     halo(x,y,.38*R,pale,.6)
     circle(x,y,R*.102,grad(0,y-.1*R,0,y+.1*R,'#fee8b9','#fffde4'),night?.28:.74)
     circle(x,y,R*.113,'#be9147',.6,.9)
     circle(x,y,R*.117,'#be9147',.4,.6,-2.8,-.45)
     for(let i=0;i<4;i++)stamp(w*(.568+i*.047),h*(.158-.024*Math.sin(i)),S*(.52+random()*.54),-.3+i*.11,()=>{
       shape(()=>{g.moveTo(-10,-5);g.quadraticCurveTo(-1,-3,0,3);g.quadraticCurveTo(3,-5,13,-6)},ink,.48,1.3)
     })
     ridge(h*.598,h*.227,[-.5,-.83,-.06,.25,-.13,.13,.33,-.26,-.86,-.23,-.97],ink,pale,.21)
     ridge(h*.68,h*.25,[-.78,-.37,.15,-.14,.45,.43,-.1,-.68,-.15,-.87],ink,pale,.28)
     for(let i=0;i<10;i++){
       let x=random()*w,y=h*(.54+random()*.26)
       tile(x-.36*w,y,.72*w,h*.006,grad(x-.36*w,0,x+.36*w,0,pale+'00',pale,pale+'00'),.44)
     }
     const edge=ridge(h*.812,h*.164,[-.7,-.49,-.18,.22,.41,.25,-.09,-.34,-.79,-1],deep,pale,.44)
     for(let j=0;j<87;j++){let u=random();if(u>.2&&u<.83)continue;branches(u*w,edge(u)+2,S*(.17+random()*.53),ink,.35)}
     const u=.852
     stamp(w*u,edge(u),S,0,()=>{
       // Empty tea pavilion and an antique gilt roof finial.
       for(const x of [-20,-13,13,20])line(x,2,x,-27,deep,.75,2)
       for(const y of [0,-5,-22])line(-28,y,28,y,deep,.75,2)
       shape(()=>{g.moveTo(-35,-30);g.quadraticCurveTo(-18,-23,0,-44);g.quadraticCurveTo(18,-23,35,-30);g.quadraticCurveTo(20,-19,-35,-27)},deep,.86)
       line(0,-39,0,-50,deep,.96,1.5);circle(0,-51,2,gold,.96)
       for(const x of [-12,12]){circle(x,-19,3.4,'#c96d31',.9);line(x,-17,x,-9,gold,.98)}
     })
     const l=h*.846
     tile(0,l,w,h-l,grad(0,l,0,h,pale,ink),.66)
     ripples(l,x,ivory,130,.84)
     bamboo(.075*w,-40,S*.93,.276,ink,.16,6)
     bamboo(.835*w,-80,S*.88,-.22,ink,.15,8)
   }else{
     bamboo(.925*w,-54,S*1.31,-.193,deep,.44,6)
     bamboo(-.085*w,.585*h,S*1.22,-.34,deep,.36,6)
     for(let i=0;i<11;i++)leaf(w*(.925+i*.009),h*.828,78*S+random()*74*S,2.65+i*.135,.111,ink,.37,ivory)
     for(let j=0;j<6;j++)shape(()=>{g.moveTo(-10,h*(.875+j*.013));g.bezierCurveTo(w*.26,h*(.71+j*.026),w*.62,h*(1.14-j*.011),w+16,h*(.786+j*.017))},j===1?'#bb8b32':ivory,j===1?.64:.43,j===1?1:.7)
   }
 }
 function bloom(x,y,r,a){
   stamp(x,y,r,random()*tau,()=>{
     for(let k=0;k<3;k++)for(let j=0;j<7-k;j++){
       const q=1-k*.234
       stamp(0,0,q,tau*(j+.39*k)/(7-k),()=>{
         const petal=()=>{g.moveTo(0,0);g.bezierCurveTo(-.83,-.42,-.49,-1.19,.06,-.94);g.bezierCurveTo(.57,-1.08,.71,-.26,0,0)}
         shape(petal,grad(0,0,0,-1,'#9f2246',j%2?'#e77473':'#ffabb0',ivory),a)
         shape(petal,ivory,a,.015)
       })
     }
     for(let i=0;i<9;i++)circle(.16*Math.cos(i*.698),.16*Math.sin(i*.698),.04,ivory,a)
     circle(0,0,.115,gold,a)
   })
 }
 function stage(){
   const rose=night?'#733d5e':'#c45156',blush=night?'#401f3e':'#ffdfbd'
   if(!near){
     const x=w*.529,y=h*.525
     circle(x,y,R*.482,grad(0,y-R*.485,0,y+R*.485,blush,'#fffae1'),night?.18:.41)
     for(let j=0;j<3;j++)circle(x,y,R*(.486+j*.008),ivory,.67,j===1?1.75:.76)
     for(let j=0;j<54;j++)stamp(x,y,R*.48,j*tau/54,()=>line(.98,0,1.44,0,ivory,.2,.0027))
     ridge(h*.828,h*.11,[-.8,-1,-.13,.42,.05,-.16,-.81],rose,blush,.36)
     ridge(h*.91,h*.12,[-1,-.05,-.62,.19,-.04,-.61,-1],rose,blush,.54)
     for(const side of [1,-1]){
       stamp(side>0?0:w,0,1,0,()=>{
         g.scale(side,1)
         const x=R*(side>0?.063:.139)
         line(x,0,x,R*.202,'#c29352',.58,1)
         stamp(x,R*.202,S,.778,()=>{
           for(let i=0;i<3;i++)shape(()=>g.rect(-15+i*4,-15+i*4,30-i*8,30-i*8),gold,.75,1.2)
         })
         for(let i=-4;i<=4;i++)line(x+i*S,R*.202+20*S,x+i*1.4*S,R*.202+(75-Math.abs(i)*4)*S,rose,.41,1.1)
         for(let j=0;j<4;j++)circle(0,-R*.236,R*(.41+j*.013),ivory,.61,1)
       })
     }
     return
   }
   const r=R*.041
   for(let v=0;v<6;v++)for(let x=-r;x<w+2*r;x+=2*r){
     const cx=x+(v%2)*r,y=h-r*(3.2-v*.789)
     circle(cx,y,r,grad(0,y-r,0,y,blush,rose),.68,0,Math.PI,tau)
     for(let j=1;j<=5;j++)circle(cx,y,r*j/5,ivory,.59,.96,Math.PI,tau)
   }
   for(const [u,v,s,angle] of [[.92,.823,1.05,-.4],[.033,.238,.78,.41]]){
     stamp(w*u,h*v,S*s,angle,()=>{
       shape(()=>{g.moveTo(-173,32);g.quadraticCurveTo(4,-27,164,3)},'#a26552',.43,4)
       for(let i=-2;i<=2;i++)leaf(i*47,4,82,i%2?-.65:2.5,.28,'#7c8260',.65,ivory)
       bloom(-55,26,31,.72);bloom(0,-7,56,.82);bloom(74,-31,33,.74);bloom(96,23,19,.71)
     })
   }
 }
 function radio(){
   const y=h*.853,sun=.338*w
   if(!near){
     if(!night){
       halo(sun,h*.44,R*.62,'#ffd489',.92)
       circle(sun,h*.44,R*.34,grad(0,h*.113,0,h*.78,'#ffde99','#fff8dc'),.58)
       for(let i=0;i<8;i++)circle(sun,h*.44,R*(.36+i*.062),ivory,.42,.86)
     }
     for(let k=0;k<23;k++){
       let x=random()*w,y=h*random()*.33
       tile(x-R*.19,y,R*.38,R*(random()*.007+.001),grad(x-R*.19,0,x+R*.19,0,ivory+'00',ivory,ivory+'00'),.36)
     }
     ridge(h*.731,h*.129,[-.65,.01,-.24,.49,-.17,-.44,-.18,-.87],'#ae6974','#ffcf97',.49)
     for(let i=0;i<3;i++){
       const c=night?'#172337':['#b75d59','#9a4452','#703850'][i]
       for(let x=-12;x<w;){
         const dx=(14+random()*38)*S
         const ht=(26+random()*120)*(1-i*.1)*(.68+.53*Math.abs(x/w-.37))*S
         const a=.25+i*.076
         tile(x,y-ht,dx,ht,c,a)
         if(random()>.59){tile(x+dx*.18,y-ht-7*S,dx*.55,7*S,c,a);line(x+dx*.29,y-ht,x+dx*.29,y-ht-19*S,c,a)}
         for(let q=5*S;q<dx-3*S;q+=8*S)for(let z=6*S;z<ht-5*S;z+=10*S)if(random()>.65)tile(x+q,y-z,3.5*S,4*S,ivory,.51)
         x+=dx+random()*9*S
       }
     }
     tile(0,y,w,h-y,grad(0,y,0,h,night?'#613f61':'#fcac76',night?'#192539':'#ffc587'),.93)
     ripples(y,sun,ivory,193,.74)
   }else{
     const c=night?'#aea1b9':'#703850'
     stamp(.9*w,y,S,0,()=>{
       const mast=210
       for(const sign of [-1,1]){
         line(39*sign,0,4*sign,-mast,c,.69,2)
         for(let j=0;j<10;j++)line(sign*(39-j*3.5),-21*j,-sign*(35.5-j*3.5),-21*(j+1),c,.59,1.35)
       }
       for(const j of [1,4,7,9])tile(3.5*j-44,-21*j-2,88-7*j,4,c,.69)
       line(0,-mast,0,-mast-42,c,.84,4)
       for(let j=0;j<5;j++)circle(0,-mast-42,12+j*13,c,.69-j*.11,1.3)
       halo(0,-mast-42,38,ivory,.89);circle(0,-mast-42,5,'#fffada',1)
     })
     line(0,y,w,y,c,.57,2)
     for(let j=0;j<15;j++){const x=(j+.24)*w/15;line(x,y,x,y-12*S,c,.73);circle(x,y-13*S,2.3*S,ivory,1)}
   }
 }
 function studio(){
   const y=h*.794,c='#fbb665'
   if(!near){
     const x=.778*w,cy=h*.254,r=.231*R
     halo(x,cy,r*1.7,'#e09b5e',.26);circle(x,cy,r,'#130d27',.64)
     for(let j=0;j<47;j++)circle(x,cy,r*(.366+.0133*j),j%9?c:ivory,j%9?.118:.43,.77)
     circle(x,cy,r*.35,c,.49);circle(x,cy,r*.29,c,.58,1.8);circle(x,cy,r*.039,'#201832',.92)
     for(const a of [.22,3.36])for(let j=0;j<14;j++)shape(()=>{g.arc(x,cy,.365*r,a+.029*j,a+.029*j+.024);g.arc(x,cy,r,a+.029*j+.024,a+.029*j,true)},ivory,.08*Math.sin(j/14*Math.PI))
     stars(c,97,.64)
     for(let j=0;j<9;j++){
       shape(()=>{for(let i=0;i<=145;i++){const t=i/145;g.lineTo(w*t,h*(.197+.008*j+.047*Math.sin(t*10+j*.16)+.042*Math.cos(t*16+j*.31)))}},j%4?c:ivory,.21,.95)
     }
     for(let j=0;j<76;j++){
       const x=(j+.1)*w/76,n=(5+10*random()+6*Math.sin(j*.39)**4)*(1-.55*Math.sin(j/76*Math.PI))
       for(let k=0;k<n;k++){
         const a=.25*(1-k/33)
         tile(x,y-(k+1)*h*.012,w*.009,h*.008,k>10?'#ec752d':c,a)
         tile(x,y+k*h*.009,w*.009,h*.007,c,a*.45)
       }
     }
   }else{
     tile(0,y,w,h-y,grad(0,y,0,h,'#ff9d4033','#0c072a'),.89)
     for(let j=-20;j<=20;j++)line(w*(.5+j*.076),h,w*(.5+j*.014),y,c,.34,.85)
     for(let j=0;j<14;j++){
       const yy=y+(h-y)*(j/14)**2
       line(0,yy,w,yy,c,.31,.96)
     }
     line(0,y,w,y,ivory,.64,2)
     for(const x of [.088,.786,.968]){halo(x*w,y,R*.097,c,.47);spark(x*w,y,R*.014,ivory,.93)}
   }
 }
 g.save()
 g.lineJoin='round';g.lineCap='round'
 if(p===6||p===7)optic(p===6?'#d1efff':'#ffd8a1',p===7)
 if(p===8)stage()
 if(p===9)scroll()
 if(p===10)radio()
 if(p===11)studio()
 if(!near){
   const c=dark?'#fff1c6':'#764329'
   for(let j=0;j<4650;j++)tile(random()*w,random()*h,.5+random()*1.3,.8,c,.016+.057*random())
 }else if(p===8||p===9){
   for(let i=0;i<168;i++){
     const x=random()*w,y=(random()>.5?1-random()*.212:random()*.152)*h
     tile(x,y,random()*3+.5,random()*2.3+.4,random()<.5?'#b38334':ivory,.53)
   }
 }
 g.restore()
}

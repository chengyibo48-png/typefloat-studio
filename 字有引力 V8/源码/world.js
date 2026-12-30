import {places} from './places'
import {hash} from './glass'
import {pi,tau,sat,mix} from './loader'
// A different little visual world for each edition. All lettering stays on the live toy and in the UI.
const sky=[
 ['7FC9EB','DAF5F9','FFEFCD'],['151E3D','2F4764','5D827F'],
 ['59D5D4','98F0EA','159EBB'],['251B51','46418E','11537E'],
 ['F8E7B8','FFFBED','F6D999'],['BCD4E4','E3F2F1','98BCCF'],
 ['232D46','415574','90A3A8'],['5C3443','B6543F','E7AC74'],
 ['F6D2BB','FFF3DB','F3B5AE'],['ADC3AE','F1F5DC','85B9AD'],
 ['9B5F80','FFAC7F','F6D283'],['211832','413172','285374']
]
// Reference-video inspired art direction. Each skin receives its own visual
// grammar so the backdrop supports the mechanism instead of becoming a
// repeated gradient.
function specimen(g,p,w,h,R,dark){
 const k=p%2
 function stroke(col,width,a,fn){g.save();g.strokeStyle=col;g.lineWidth=width;g.globalAlpha=a;g.beginPath();fn();g.stroke();g.restore()}
 function fill(col,a,fn){g.save();g.fillStyle=col;g.globalAlpha=a;g.beginPath();fn();g.fill();g.restore()}
 function dot(x,y,r,col,a){g.save();g.fillStyle=col;g.globalAlpha=a;g.beginPath();g.arc(x,y,r,0,tau);g.fill();g.restore()}
 function scan(col,step,a){g.save();g.strokeStyle=col;g.lineWidth=.7;g.globalAlpha=a;for(let y=step*.5;y<h;y+=step){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.restore()}
 if(p===0){
   stroke('#1d5873',.8,.18,()=>{for(let x=18;x<w;x+=36){g.moveTo(x,0);g.lineTo(x,h)}for(let y=18;y<h;y+=36){g.moveTo(0,y);g.lineTo(w,y)}})
   for(let j=0;j<4;j++)stroke('#fff6d2',1,.35,()=>g.ellipse(w*(.18+j*.22),h*.52,R*(.23+j*.07),R*(.09+j*.025),-.23,0,tau))
   stroke('#e67c65',1.2,.33,()=>{g.moveTo(w*.06,h*.16);g.lineTo(w*.13,h*.16);g.moveTo(w*.06,h*.16);g.lineTo(w*.06,h*.23)})
 }else if(p===1){
   for(let j=0;j<5;j++)stroke(j%2?'#91d8d4':'#f2b97e',1.1,.11+j*.018,()=>{g.moveTo(-R*.3,h*(.18+j*.17));g.bezierCurveTo(w*.25,h*(.02+j*.18),w*.68,h*(.46+j*.11),w+R*.2,h*(.25+j*.13))})
   fill('#d2f6e3',.07,()=>g.ellipse(w*.73,h*.3,R*.37,R*.16,-.3,0,tau))
 }else if(p===2){
   for(let j=0;j<8;j++)stroke(k?'#1a5ec8':'#ffb06a',.8,.16,()=>g.ellipse(w*(.16+k*.53),h*(.72-k*.29),R*(.11+j*.055),R*(.046+j*.023),.11*j,0,tau))
   for(let j=0;j<18;j++){const x=w*(.08+hash(j+30)*.84),y=h*(.12+hash(j+90)*.72),r=2+hash(j+8)*8;stroke(k?'#b7ffff':'#fff2d9',.7,.14,()=>g.arc(x,y,r,r*.67,0,tau))}
 }else if(p===3){
   for(let j=0;j<3;j++)stroke(j?'#72f3f1':'#ff79e9',1.3,.2,()=>{g.moveTo(-R,h*(.82-j*.12));g.bezierCurveTo(w*.25,h*(.35+j*.12),w*.55,h*(.95-j*.22),w+R,h*(.24+j*.2))})
   scan('#d9fbff',22,.05);stroke('#d9fbff',1,.28,()=>{g.moveTo(w*.08,h*.13);g.lineTo(w*.92,h*.13);g.moveTo(w*.08,h*.13);g.lineTo(w*.08,h*.2)})
 }else if(p===4){
   for(let j=0;j<9;j++)stroke(k?'#82ffe0':'#f2ff68',1.1,.13,()=>{const y=h*(.12+j*.095);g.moveTo(-R,y);for(let x=-R;x<w+R;x+=12)g.lineTo(x,y+Math.sin(x*.016+j*.61)*R*.09)})
   for(let j=0;j<22;j++){const x=hash(j+31)*w,y=hash(j+71)*h;stroke(k?'#bf8cff':'#ff5d9f',.7,.13,()=>g.arc(x,y,2+hash(j)*7,0,tau))}
 }else if(p===5){
   for(let j=0;j<6;j++)stroke('#79f9e5',.75,.16,()=>{g.moveTo(w*.1,h*(.1+j*.14));g.lineTo(w*.9,h*(.92-j*.11));g.moveTo(w*.9,h*(.1+j*.14));g.lineTo(w*.1,h*(.92-j*.11))})
   scan('#e4b9ff',17,.045)
 }else if(p===6){
   fill('#ff4b55',.06,()=>g.ellipse(w*.82,h*.23,R*.5,R*.32,0,0,tau))
   for(let j=0;j<7;j++)stroke('#d8f5ff',.9,.16,()=>g.ellipse(w*.45,h*.58,R*(.27+j*.048),R*(.09+j*.02),-.12,0,tau))
   stroke('#f5fbff',1,.25,()=>{g.moveTo(w*.45,h*.28);g.lineTo(w*.45,h*.81);g.moveTo(w*.25,h*.54);g.lineTo(w*.66,h*.54)})
 }else if(p===7){
   for(let j=0;j<8;j++)stroke(j%2?'#ff9c55':'#ff3b63',2,.11,()=>{g.moveTo(-R,h*(.12+j*.12));g.bezierCurveTo(w*.32,h*(.24+j*.08),w*.62,h*(.02+j*.15),w+R,h*(.2+j*.09))})
   for(let j=0;j<12;j++)fill(j%2?'#ffca59':'#b82e6b',.055,()=>g.arc(w*hash(j+10),h*hash(j+20),R*(.04+hash(j)*.1),0,tau))
 }else if(p===8){
   for(let j=0;j<5;j++)stroke(k?'#d9fff0':'#ffd1cf',1.2,.13,()=>g.ellipse(w*.37,h*.46,R*(.31+j*.1),R*(.16+j*.055),j*.2,0,tau))
   stroke('#ffffff',1,.3,()=>{g.moveTo(w*.11,h*.14);g.lineTo(w*.22,h*.14);g.moveTo(w*.11,h*.14);g.lineTo(w*.11,h*.25)})
 }else if(p===9){
   for(let j=0;j<11;j++)stroke('#d7ffe7',.75,.12,()=>{g.moveTo(w*.08,h*.91);g.quadraticCurveTo(w*(.35+j*.03),h*(.23+j*.04),w*(.91-j*.028),h*.1)})
   for(let j=0;j<8;j++)stroke('#326a5b',1,.12,()=>g.ellipse(w*.74,h*.72,R*(.08+j*.045),R*(.028+j*.02),-.4,0,tau))
 }else if(p===10){
   for(let j=0;j<5;j++)stroke(j%2?'#ffdd72':'#fa6c79',1.25,.18,()=>{g.moveTo(0,h*(.18+j*.16));for(let x=0;x<w;x+=8)g.lineTo(x,h*(.18+j*.16)+Math.sin(x*.035+j)*R*.05)})
   scan('#fff0ca',26,.045)
 }else{
   scan('#8feaff',12,.065)
   for(let y=h*.15;y<h*.82;y+=10)for(let x=w*.12;x<w*.9;x+=10){if(hash(x+y)>.67)dot(x,y,1.2,k?'#ff8bd9':'#72f4ff',.18)}
   stroke('#d9b9ff',1,.23,()=>{g.moveTo(w*.12,h*.83);g.lineTo(w*.88,h*.83);g.moveTo(w*.12,h*.83);g.lineTo(w*.12,h*.72)})
 }
}
export function skyArt(canvas,m,night,w,h){
 const dpi=Math.min(devicePixelRatio,1.7)
 canvas.width=Math.ceil(w*dpi);canvas.height=Math.ceil(h*dpi)
 const g=canvas.getContext('2d'),i=m.i,k=m.skin,p=i*2+k
 const dark=night||[1,3,6,7,11].includes(p)
 const H=h,W=w,R=Math.max(h*.65,w*.45)
 g.scale(dpi,dpi)
 const [top,mid,low]=(night?['111D32',i===4?'432844':'19354A',i===1?'102136':'182337']:sky[p]).map(v=>'#'+v)
 let bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,top);bg.addColorStop(.548,mid);bg.addColorStop(1,low)
 g.fillStyle=bg;g.fillRect(0,0,w,h)
 function fog(x,y,r,col,a){
   let f=g.createRadialGradient(x,y,r*.034,x,y,r);f.addColorStop(0,col);f.addColorStop(1,col+'00')
   g.save();g.globalAlpha=a;g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 }
 const ring=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,tau)}
 function dot(x,y,r,ink,a){ring(x,y,r);g.fillStyle=ink;g.globalAlpha=a;g.fill()}
 function star(x,y,r,col,a){
   g.save();g.translate(x,y);g.fillStyle=col;g.globalAlpha=a;g.beginPath();g.moveTo(0,-r)
   for(let j=0;j<4;j++){g.quadraticCurveTo(.17*r,-.17*r,r,0);g.rotate(pi/2)}
   g.fill();g.restore()
 }
 fog(w*.476,h*.38,R*1.186,dark?'#a0beed':'#fffef3',dark?.126:.452)
 if(i===0){
   if(dark){
     for(let j=0;j<192;j++)dot(hash(j)*W,hash(j+701)*H,.4+hash(j+22)*1.29,'#FFEDAF',.09+hash(j+13)*.54)
     g.save();g.translate(.792*w,.229*h);g.rotate(-.23)
     const r=R*.119
     dot(0,0,r,'#FCD292',.159);g.strokeStyle='#FFCF90';g.lineWidth=1.27;g.globalAlpha=.5
     g.beginPath();g.ellipse(0,0,r*1.689,r*.376,0,0,tau);g.stroke();g.restore()
   }else{
     function cloud(x,y,s,a){
       g.save();g.translate(x,y);g.scale(s,s)
       g.globalAlpha=a;g.fillStyle='#fffef9'
       g.beginPath();g.moveTo(-114,17);g.bezierCurveTo(-117,2,-99,-12,-76,-10);g.bezierCurveTo(-56,-42,-27,-40,-7,-26)
       g.bezierCurveTo(15,-51,57,-33,65,-3);g.bezierCurveTo(80,-9,101,-5,108,17);g.lineTo(-114,17);g.fill();g.restore()
     }
     cloud(.093*w,.267*h,R/607,.375);cloud(.932*w,.367*h,R/545,.48)
     cloud(.096*w,.858*h,R/289,.31);cloud(.82*w,.803*h,R/313,.38)
     for(let j=0;j<11;j++)cloud(w*(-.1+j*.136),h*.951+Math.sin(j*33)*18,R/418,.273)
   }
   if(!k){g.save();g.translate(w*.51,h*.512);g.rotate(-.137)
   g.strokeStyle='#FFFCF0';g.lineWidth=1.27;g.setLineDash([5,8]);g.globalAlpha=.73
   g.beginPath();g.ellipse(0,0,w*.46,h*.275,0,-.34,6.22);g.stroke()
   g.setLineDash([]);g.restore()
   for(let j=0;j<9;j++)star(w*[.068,.167,.276,.373,.621,.735,.853,.894,.948][j],h*(.159+hash(j+877)*.698),4+hash(j+731)*11,'#fffdf5',.8)
   // Folded paper glider just outside the silhouette.
   g.save();g.translate(w*.117,h*.676);g.rotate(-.43);g.scale(R/654,R/654);g.globalAlpha=.902
   for(let [y,color] of [[-13,'#FFFDF4'],[9,'#ffab8e']]){
     g.fillStyle=color;g.beginPath();g.moveTo(-21,y);g.lineTo(22,-6);g.lineTo(-16,1);g.fill()
   }
   g.restore()}
 }else if(i===1){
   for(let j=-1;j<(k?6:9);j++){
     g.beginPath();let x=(j*.14+.16)*W
     g.moveTo(x,-20);g.lineTo(x+R*(.048+.105*hash(j)),0);g.lineTo(x-R*.471,H);g.lineTo(x-R*.841,H);g.closePath()
     g.globalAlpha=(k?.052:.119)*hash(j+57);g.fillStyle='#ddfdf6';g.fill()
   }
   g.globalAlpha=1;fog(w*.343,0,R*.83,k?'#5d90ef':'#e2ffcf',k?.48:.341)
   for(let j=0;j<66;j++){
     let x=W*hash(j+309),y=H*hash(j+709),r=(.008+.056*hash(j+803)**4)*R
     const a=.067+.38*hash(j+448)
     g.globalAlpha=a;g.strokeStyle='#d1fffb';g.lineWidth=1.1;ring(x,y,r);g.stroke()
     dot(x-r*.364,y-r*.521,r*.168,'#FEFFFF',a*1.29)
   }
   for(let v=0;v<4;v++){
     g.globalAlpha=.119+v*.061;g.fillStyle=dark?'#130F41':'#115E87';g.beginPath()
     g.moveTo(0,h)
     for(let j=0;j<=82;j++){
       const t=j/82;g.lineTo(t*w,h*(.872+.029*v+.026*Math.sin(9.112*t+v)+.026*Math.cos(t*11-v*1.3)))
     }
     g.lineTo(w,h);g.fill()
   }
   for(let loc of [-.062,.101,.926,1.076]){
     const x=loc*w,y=h*.958,s=R*(x<0||x>w?.76:.381)
     for(let j=0;j<9;j++){
       let a=(j-4)*.271
       g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.fillStyle=k?'#4ECBBF':'#127F8C';g.globalAlpha=.11
       g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-.126,-.315,-.043,-.432,0,-.685-hash(j)*.328);g.bezierCurveTo(.191,-.556,.107,-.275,0,0);g.fill();g.restore()
     }
   }
 }else if(i===2){
   g.strokeStyle=k?'#27628A':'#AF7749';g.lineWidth=.66;g.globalAlpha=.109
   for(let j=0;j<w;j+=27){g.beginPath();g.moveTo(j,0);g.lineTo(j,h);g.stroke()}
   for(let j=0;j<h;j+=27){g.beginPath();g.moveTo(0,j);g.lineTo(w,j);g.stroke()}
   if(!k)for(const side of [-1,1]){
     g.save();g.translate(side<0?0:w,side<0?h:0);g.rotate(-.271)
     for(let x=-210;x<210;x+=9)for(let y=-214;y<225;y+=9){
       const d=Math.hypot(x,y)/236;if(d>1)continue
       dot(x,y,3*(1-d),k?'#054AC8':'#CD4F2B',.43)
     }
     g.restore()
   }
   for(let j=0;j<16000;j++){
     g.globalAlpha=hash(j+931)*.1;g.fillStyle='#664231';g.fillRect(hash(j+71)*w,hash(j+85)*h,2,1)
   }
   g.save();g.translate(w*.846,h*.214);g.rotate(-.17)
   g.strokeStyle=k?'#1B6AC3':'#D95430';g.lineWidth=1.38;g.globalAlpha=.237
   for(let j=0;j<4;j++){g.beginPath();g.moveTo(j*12,0);g.lineTo(j*12+26,-39);g.stroke()}
   g.restore()
   for(let j=0;j<11;j++){g.fillStyle=k?'#3B78BA':'#DD5835';g.globalAlpha=.11;g.fillRect(w*.119+j*8,h*.813,4+(j%2)*2,22)}
 }else if(i===3){
   let col=k?'#ffba68':'#d3edfd'
   dot(w*.792,h*.289,R*.225,col,.212);fog(w*.792,h*.289,R*.593,col,.17)
   for(let j=0;j<38;j++){
     let x=W*hash(j+363),y=H*(.61+.331*hash(j+744)),r=(.011+.064*hash(j+878)**3)*R
     fog(x,y,r*1.2,j%3?col:'#FFD094',.146);dot(x,y,r*.797,j%3?col:'#FFD094',.071)
   }
   for(let j=0;j<67;j++)dot(hash(j+74)*w,hash(j+91)*h*.66,.6+hash(j+8),'#FEF7DB',hash(j+932)*.456)
   // two very fine engraved finder marks
   for(let j=0;j<4;j++){
     let x=[.078,.918,.078,.918][j],y=j<2?.19:.808
     g.globalAlpha=.32;g.strokeStyle=col;g.lineWidth=1
     g.beginPath();g.moveTo(x*w+(j%2?-26:26),y*h);g.lineTo(x*w,y*h);g.lineTo(x*w,y*h+(j>1?-26:26));g.stroke()
   }
 }else if(i===4){
   const ink=k?'#245A4D':'#BB4355'
   dot(.517*w,.48*h,R*.57,k?'#EFFAE4':'#FFF8E1',.263)
   for(let v=0;v<4;v++){
     g.globalAlpha=.065;g.fillStyle=ink;g.beginPath();g.moveTo(0,h)
     for(let j=0;j<=96;j++){
       let t=j/96
       g.lineTo(t*w,h*(.734+.073*v+.086*Math.sin(7.665*t+v)+.046*Math.sin(t*15+v*.714)+hash(j)*.009))
     }
     g.lineTo(w,h);g.fill()
   }
   g.strokeStyle=ink
   for(let s of [-1,1]){
     g.save();g.translate(s<0?0:w,s<0?h*.284:h*.743);g.scale(-s,s<0?1:-1)
     g.globalAlpha=.204;g.lineWidth=3.5
     g.beginPath();g.moveTo(-2,20);g.bezierCurveTo(33,45,93,-42,154,-23);g.stroke()
     for(let j=0;j<7;j++){
       const x=18+j*19,y=20-j*9+Math.sin(j*3.835)*13
       for(let m=0;m<(k?2:5);m++){
         const a=m*1.257;g.beginPath();g.ellipse(x+Math.cos(a)*9,y+Math.sin(a)*9,k?39:11,k?4:8,a+Math.sin(j),0,tau)
         g.fillStyle=j%2?ink:'#fff6e2';g.globalAlpha=.331;g.fill()
       }
     }
     g.restore()
   }
   for(let j=0;j<44;j++){
     g.beginPath();g.ellipse(hash(j+141)*w,hash(j+408)*h,k?11:6.9,k?1.6:3.7,hash(j)*tau,0,tau)
     g.fillStyle=j%3?'#fffdf5':ink;g.globalAlpha=.109+hash(j+199)*.381;g.fill()
   }
 }else if(!k){
   dot(w*.351,h*.456,R*.449,k?'#AE79E1':'#FFEEB5',.38);fog(w*.35,h*.478,R*.65,'#FFE3AC',.29)
   for(let j=0;j<6;j++){
     ring(w*.351,h*.456,R*(.489+j*.068));g.globalAlpha=.184;g.strokeStyle=k?'#91FDF9':'#FFF3E7';g.lineWidth=j%3?1:3;g.stroke()
   }
   for(let j=0;j<74;j++){
     const x=j/74*w,a=.04+.16*hash(j+703),y=h*(1-a)
     g.fillStyle=k?'#130E34':'#73374B';g.globalAlpha=.19;g.fillRect(x,y,w/74,h*a)
     for(let b=0;b<3;b++){
       g.fillStyle=k?'#8CCFBF':'#FFF1BD';g.globalAlpha=hash(b+j+490)*.59;g.fillRect(x+3,y+6+b*9,3,3)
     }
   }
 }
 if(p===11){g.globalAlpha=1;fog(w*.78,h*.24,R*.75,'#B13C96',.36);fog(w*.18,h*.586,R*.74,'#2DBDDD',.21)}
 specimen(g,p,w,h,R,dark)
 places(g,p,w,h,night)
 return dark
}

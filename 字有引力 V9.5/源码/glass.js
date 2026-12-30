import * as T from 'three'
import {V,pi,tau,texture,clamp,sat} from './loader'
export const hash=x=>{let f=Math.sin(1.33+83.577*x)*14421.729;return f-Math.floor(f)}
const palette=[
 ['459BA5','154D62','123649','FFE79D'],['477969','123F3B','101F2A','FFC779'],
 ['6CEADF','14A9B6','055685','E9FDA1'],['31968A','105765','092632','9CFFDA'],
 ['856452','513929','321C1B','FFBD40'],['2853A1','15467F','0D2B53','B5EFEE'],
 ['345168','172B39','0B151C','9CE0FF'],['97513E','562F27','271C22','FFC680'],
 ['C45368','952844','642135','FFE5A2'],['558A78','1A5856','113436','E9E5AB'],
 ['994C2C','62301F','351F22','FFDA91'],['634060','322343','19132B','FFC764']
]
function layer(m,points,z,W,H,sx=640){
 const c=document.createElement('canvas');c.width=sx;c.height=Math.round(sx*H/W)
 const g=c.getContext('2d');const map=texture(c)
 const geo=new T.ShapeGeometry(new T.Shape(points.map(([x,y])=>new T.Vector2(x,y))))
 const uv=geo.getAttribute('uv'),p=geo.getAttribute('position')
 for(let j=0;j<uv.count;j++)uv.setXY(j,p.getX(j)/W+.5,p.getY(j)/H+.5)
 const plane=new T.Mesh(geo,new T.MeshBasicMaterial({map,toneMapped:false}))
 plane.position.z=z
 m.body.add(plane)
 return {g,map,plane,W:sx,H:c.height}
}
function meter(m){
 const [x,y,z,w,h]=m.info.counter
 const a=layer(m,[[-w*.5+.057,-h*.5+.017],[w*.5-.057,-h*.5+.017],[w*.5-.009,-h*.5+.073],[w*.5-.009,h*.5-.073],[w*.5-.057,h*.5-.017],[-w*.5+.057,h*.5-.017],[-w*.5+.009,h*.5-.073],[-w*.5+.009,-h*.5+.073]],z,w,h,256)
 a.plane.position.set(x,y,z+.004)
 const {g,W,H}=a
 let n=-1
 return val=>{
   if(n===val)return
   n=val;g.fillStyle='#0e212b';g.fillRect(0,0,W,H)
   g.fillStyle='#'+m.style.colors[7];g.shadowColor=g.fillStyle;g.shadowBlur=9
   g.font='bold '+Math.round(Math.min(W*.55,H*.91))+'px Consolas,monospace'
   g.textBaseline='middle';g.textAlign='center';g.fillText(('0'+n).slice(-2),W*.5,H*.58)
   a.map.needsUpdate=true
 }
}
export function aquarium(m){
 const {i,skin:k}=m,p=i*2+k
 const well=m.info.well,{x,y,w,h,z}=well
 const pts=well.outline.map(([a,b])=>[(a-x)*1.018,(b-y)*1.025])
 const {g,map,plane,W,H}=layer(m,pts,z-.061,w*1.032,h*1.04,i===1?864:684)
 plane.position.x=x;plane.position.y=y
 const digit=meter(m),[a,b,d,lit]=palette[p].map(v=>'#'+v)
 const circle=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,tau)}
 const line=(x,y,a,b)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
 const edge=pts.map(([x,y])=>[W*(.5+x/(1.032*w)),H*(.5-y/(1.04*h))])
 function boundary(u){
    g.beginPath()
    for(let j=0;j<edge.length;j++)g[j?'lineTo':'moveTo'](edge[j][0]*(1-u)+W*.5*u,edge[j][1]*(1-u*h**-.5)+H*.5*u*h**-.5)
    g.closePath()
 }
 // The back plate moves in the tank's UV space. All moving marks go behind
 // the actual type meshes, so opening the chamber from an angle keeps depth.
 let drift=0,lift=0,clock=0,previous=-1
 const paper=i===2?document.createElement('canvas'):null
 if(paper){
   paper.width=W;paper.height=H
   const ctx=paper.getContext('2d')
   ctx.fillStyle='#fbefd9'
   for(let j=0;j<1600;j++)ctx.fillRect(hash(j+991)*W,hash(71+j)*H,k?1.4:3,1)
 }
 const frac=v=>v-Math.floor(v)
 const rim=['#9bfffc','#ffc87c','#ffffa5','#ffa68e','#fff1af','#98fff2','#c2eaff','#ffac6d','#ff9fa9','#a7f5c4','#ffbb66','#ffb24c'][p]
 function gleam(x,y,r,c,a){
   const wash=g.createRadialGradient(x,y,0,x,y,r)
   wash.addColorStop(0,c);wash.addColorStop(.35,c+'76');wash.addColorStop(1,c+'00')
   g.globalAlpha=a;g.fillStyle=wash;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function trace(n,energy,vx,vy){
   const e=energy,t=clock,u=drift,v=lift
   const power=n===0?.69+.29*e:(n>24?.126:.284)*Math.sqrt(e)
   const X=W*(.5+.176*vx),Y=H*(.542+.118*vy)
   const tone=(a,c=lit,l=2)=>{
     g.fillStyle=g.strokeStyle=c;g.lineWidth=l;g.globalAlpha=power*a
   }
   function star(x,y,r){
     tone(.95,'#fff9dd',1.6)
     line(x-r,y,x+r,y);line(x,y-r*1.31,x,y+r*1.31)
     circle(x,y,r*.32);g.fill()
   }
   g.save();g.lineJoin='round';g.lineCap='round'
   if(p===0){
     // A moving mailbag glider and two receding, tapered routes.
     for(let j=0;j<3;j++){
       const f=frac(.077*t+u*.37+j*.337),head=(f*1.45-.2)*W
       const track=x=>H*(.29+j*.206+.104*Math.sin(x*.012+v*3-j*2.13)+.083*vy)
       for(let l=0;l<11;l++){
         const x=head-l*16
         tone((1-l/11)*.8,j===1?rim:lit,5-l*.34)
         line(x-10,track(x-10),x,track(x))
       }
       const y=track(head)
       gleam(head,y,40,rim,power*.51)
       if(j!==1){star(head,y,9);continue}
       g.save();g.translate(head,y);g.rotate(Math.atan((track(head+7)-y)/7))
       tone(1,'#fff6ce');g.beginPath();g.moveTo(31,0);g.lineTo(-24,-15);g.lineTo(-14,0);g.lineTo(-24,18);g.fill()
       tone(.95,'#fa8054');g.beginPath();g.moveTo(31,0);g.lineTo(-14,0);g.lineTo(-24,18);g.fill();g.restore()
     }
   }else if(p===1){
     // Window lights sliding through the night on a curved elevated track.
     const rail=x=>H*(.626+.084*Math.cos(t*.38+x*.008+v)+.061*vy)
     const stride=48,offset=frac(t*.68+u*8)*stride
     for(let j=-1;j<16;j++){
       const x=j*stride+offset,y=rail(x),a=.45+.5*Math.sin(x*.008+t)**2
       tone(.66,'#a2e7bb',2.7);line(x,y+9,x+stride,rail(x+stride)+9)
       tone(.49,rim,1.3);line(x,y+17,x+stride,rail(x+stride)+17)
       if((j-Math.floor(t*.68+u*8))%4===0)continue
       tone(a,rim);g.fillRect(x+6,y-30,26,25)
       tone(.65,'#dd7d38');g.fillRect(x+6,y-12,26,7)
       tone(.63,'#113534');g.fillRect(x+18,y-30,2,25)
       if(j%3===0)gleam(x+19,y-18,63,rim,power*.52)
     }
   }else if(i===1){
     // Refractions and pockets of air follow the same sloshing waterline.
     for(let j=0;j<4;j++){
       tone(j===1?.8:.36,j===2?rim:'#baffff',j===1?4:2.6)
       g.beginPath()
       for(let x=0;x<=W+12;x+=12){
         const phase=x*.009-t*.89-u*5+j*.32
         g.lineTo(x,H*(.56+.06*vy+.052*j+(.071+e*.063)*Math.sin(phase)+.047*Math.cos(phase*1.413+v)))
       }
       g.stroke()
     }
     if(!k){
       for(let j=0;j<9;j++){
         const f=frac(hash(j+53)+t*.12+v*.41),r=12+21*hash(j+77)
         const x=W*frac(hash(j+44)+u*.25+.032*Math.sin(j+t)),y=H*(1-f)
         tone(.69,lit,3);circle(x,y,r);g.stroke()
         tone(.85,'#ffffff',4);g.beginPath();g.arc(x,y,.78*r,-2.6,-1.75);g.stroke()
       }
     }else{
       // One translucent bell, with the filaments lagging behind its crown.
       const x=W*(.5+.21*Math.sin(t*.42+u*2)+.119*vx),y=H*(.526+.086*Math.sin(t*2.2)+vy*.104)
       const r=H*(.129+.022*Math.sin(t*2.2))
       gleam(x,y-r*.46,r*2.55,rim,power*.59)
       for(let j=-2;j<3;j++){
         const q=x+r*j*.34
         tone(.88,j%2?rim:lit,2.7)
         g.beginPath();g.moveTo(q,y)
         g.bezierCurveTo(q+r*.41,y+r*.7,q-r*(.69+vx),y+r*1.2,q+r*(.41*Math.sin(t*2+j)-vx),y+r*(1.12+.31*Math.sin(j+2.1)))
         g.stroke()
       }
       tone(.76,rim);g.beginPath();g.arc(x,y,r,pi,tau);g.quadraticCurveTo(x,y+r*.51,x-r,y);g.fill()
       tone(.95,'#ffeedc',3);g.stroke()
       tone(.79,lit,3.4);g.beginPath();g.arc(x,y,r*.79,-2.69,-1.79);g.stroke()
     }
   }else if(i===2){
     const f=frac(t*.125+u*.69)
     if(k){
       // Two moving separation plates. The rulers converge under the nib.
       const x=W*(.5+.32*Math.sin(f*tau)),y=Y+H*.129*Math.cos(f*tau+v)
       tone(.54,lit,2);line(x,0,x,H);line(0,y,W,y)
       for(let j=0;j<3;j++){
         const a=(j-1)*(7+15*e)
         tone(.91,['#ff879e',lit,'#63d3ff'][j],3)
         circle(x+a,y-a*.42,H*.152);g.stroke()
       }
       tone(.96);g.fillRect(x-5,y-5,10,10)
       for(let j=-7;j<=7;j++)line(x+j*17,y+H*.211,x+j*17,y+H*.211+(j%5?7:15))
     }else{
       // Type slugs ride the ink roller, with a freshly pressed stripe.
       const x=W*f
       for(let j=0;j<17;j++){
         const q=j*39+28,a=frac((x-q)/W),dy=H*.115*Math.sin(9*a)*Math.exp(-a*9)
         tone(.22+.74*Math.exp(-a*3),j%4?'#ffc58c':'#ff7351')
         g.fillRect(q,H*.34+dy,28,H*.212)
         g.fillRect(q,H*.618+dy,28,5);g.fillRect(q,H*.69+dy,18,4)
       }
       tone(.95,rim,5);line(x,H*.262,x,H*.78);gleam(x,Y,54,rim,.55*power)
     }
   }else if(i===3){
     if(!k){
       const r=H*(.237+.042*Math.sin(t*1.2+u*5)-.04*e)
       tone(.91,lit,2.8);circle(X,Y,r);g.stroke()
       for(let j=0;j<9;j++){
         const a=t*.31+j*tau/9+u*3,b=a+1.06
         tone(.56,rim,3)
         line(X+r*.55*Math.cos(a),Y+r*.55*Math.sin(a),X+r*Math.cos(b),Y+r*Math.sin(b))
       }
       star(X,Y,13);gleam(X,Y,58,lit,.53*power)
     }else{
       const f=frac(.087*t+u)
       for(let j=-1;j<4;j++){
         const x=W*((j+f)/2.86-.29),y=H*.222+vy*H*.054
         tone(.76,rim,3);g.strokeRect(x,y,W*.325,H*.59)
         tone(.4,'#ffa262')
         for(let q=0;q<3;q++){circle(x+W*(.08+.074*q),y+H*(.23+.083*Math.sin(t+q+j)),H*(.182-.03*q));g.fill()}
       }
       gleam(X,Y,H*.64,'#ffa266',.36*power)
     }
   }else if(i===4){
     // Broad silk petals or pointed bamboo leaves travel across the fan.
     const count=n>18?5:13
     for(let j=0;j<count;j++){
       const phase=t*(.37+hash(j)*.22)+j
       const f=frac(hash(41+j)+t*.064+v*.425)
       const x=W*frac(hash(92+j)+Math.sin(phase)*.106+u*.32),y=H*(1.25*f-.12)
       const z=(.5+.57*hash(j+36))*H*.071
       g.save();g.translate(x,y);g.rotate(Math.sin(phase*1.44)*.8+.49+vx)
       tone(.91,k?j%2?'#aedf9f':lit:j%2?rim:'#ffead3')
       g.beginPath();g.moveTo(0,z)
       if(k){
         g.quadraticCurveTo(-z*1.06,0,0,-z*2.51);g.quadraticCurveTo(z*.74,-z,0,z)
       }else{
         g.bezierCurveTo(-2*z,-z*.13,-z,-z*1.79,0,-z)
         g.bezierCurveTo(z,-z*1.79,2*z,-z*.13,0,z)
       }
       g.fill();tone(.81,'#ffffe1',1.72);line(0,z,0,k?-z*1.7:-z*.75);g.restore()
     }
     gleam(X,H*.83,88,rim,power*.37)
   }else if(!k){
     // Illuminated tuning cursor and a moving amplitude envelope.
     const x=X+W*.21*Math.sin(.91*t+u)
     for(let j=0;j<2;j++){
       tone(j?.43:.93,j?rim:lit,j?2:4);g.beginPath()
       for(let q=0;q<=W;q+=5){
         const a=(q-x)/W
         g.lineTo(q,H*.583+H*(.166+.098*e)*Math.exp(-a*a*18)*Math.sin(q*.071+t*3+j*.97))
       }
       g.stroke()
     }
     tone(.84,rim,4);line(x,H*.285,x,H*.878);gleam(x,H*.58,76,rim,power*.57)
   }else{
     for(let j=0;j<27;j++){
       const x=W*(.101+j*.031),q=(x-X)/W
       const height=(.084+.27*Math.abs(Math.sin(t*2.8+u*4-j*.37))+.154*e)*Math.exp(-5*q*q)
       tone(.88,j%3?rim:'#ffe9ba');g.fillRect(x,H*(.798-height),11,H*height)
       tone(1,'#ffe9ba');g.fillRect(x,H*(.765-height),11,4)
     }
   }
   g.restore()
 }
 function fill(t,balance,vibe,pressure,n){
   g.save()
   const bg=g.createLinearGradient(0,0,W*.14,H)
   bg.addColorStop(0,a);bg.addColorStop(.56,b);bg.addColorStop(1,d)
   g.fillStyle=bg;g.fillRect(0,0,W,H)
   g.lineWidth=1.6
   if(i===1){
     // Meniscus with two damped waves. Tilt remains independent of the cover highlights.
     g.fillStyle=k?'#073445':'#056777';g.fillRect(0,0,W,H*.37)
     for(let j=0;j<2;j++){
       g.beginPath();g.moveTo(-10,H)
       for(let a=-5;a<W+10;a+=6){
         const v=(a-W*.5)
         const base=H*.187+v*balance*.3+(8+vibe*17)*Math.sin(a*.012+t*2.53+j*1.36)+5*Math.sin(a*.023-t*1.686)+17*j
         g.lineTo(a,base)
       }
       g.lineTo(W+10,H);g.closePath()
       g.fillStyle=j?bg:lit;g.globalAlpha=j?1:.628;g.fill()
       g.strokeStyle='#e4ffff';g.lineWidth=3;g.stroke()
     }
     for(let j=0;j<5;j++){
       g.beginPath()
       for(let a=-8;a<W+9;a+=5){
         const Y=H*(.86+j*.026)+9*Math.sin(a*.024+t+j*.8)+5*Math.cos(a*.037-t*.83)
         g.lineTo(a,Y)
       }
       g.globalAlpha=.32;g.strokeStyle=j%2?lit:'#76FFF9';g.lineWidth=1.5;g.stroke()
     }
     for(let j=0;j<(n>25?13:31);j++){
       let f=(hash(j+7)*1.6+t*(.088+.069*hash(j+91)))%1
       let x=W*hash(j+18)+12*Math.sin(6*f+j),y=(1-f)*H,r=2+hash(j+88)**3*15
       g.globalAlpha=.4*Math.sin(f*pi);g.strokeStyle='#f4ffff';g.lineWidth=1.7
       circle(x,y,r);g.stroke();g.fillStyle='#edffff';circle(x-.27*r,y-.47*r,r*.22);g.fill()
     }
   }else if(i===0){
     for(let j=0;j<59;j++){
       g.globalAlpha=(.45+.29*Math.sin(t*.83+j*8))*(n<30?.98:.52)
       g.fillStyle='#fff4c7';let radius=hash(j+19)*2+.66
       circle(W*hash(j+18),H*hash(j+132),radius);g.fill()
     }
     g.save();g.translate(W*.699,H*.68);g.rotate(-.34)
     for(let j=0;j<3;j++){
       g.beginPath();g.ellipse(0,0,W*(.23+.053*j),H*(.254+.087*j),0,0,tau)
       g.strokeStyle=lit;g.globalAlpha=.19;g.setLineDash(j===2?[6,7]:[]);g.stroke()
       let u=t*.23+j*2.53
       g.fillStyle=lit;g.globalAlpha=.76;circle(W*(.23+.053*j)*Math.cos(u),H*(.254+.087*j)*Math.sin(u),j?4.1:6.1);g.fill()
     }
     g.restore()
     g.strokeStyle=lit;g.globalAlpha=.56;g.lineWidth=2.2;g.setLineDash([11,10])
     g.beginPath();g.moveTo(-3,H*.83);g.bezierCurveTo(130,H*.46,326,H*1.27,W-41,34);g.stroke();g.setLineDash([])
   }else if(i===2||i===3){
     if(i===2){
       g.globalAlpha=.164;g.fillStyle='#fbefd9'
       g.drawImage(paper,0,0)
       g.strokeStyle=lit;g.setLineDash([3,4]);line(0,H*.5,W,H*.5)
       if(k)for(let j=0;j<W;j+=21)line(j,0,j,H)
       g.setLineDash([])
     }else{
       g.globalAlpha=.21;g.strokeStyle=lit;g.lineWidth=1.4
       for(let j=1;j<3;j++){line(W*j/3,0,W*j/3,H);line(0,H*j/3,W,H*j/3)}
       g.strokeStyle='#f8fdff';g.globalAlpha=.76;g.lineWidth=2.5
       for(let v of [-1,1])for(let u of [-1,1]){
         const x=W*.5+v*W*(.384-.06*pressure),y=H*.5+u*H*(.266-.023*pressure)
         line(x,y,x-v*23,y);line(x,y,x,y-u*14)
       }
     }
     g.globalAlpha=.66;g.fillStyle=lit
     for(let j=-1;j<32;j++)for(let u of [.081,.919])g.fillRect(25*j-pressure*15,H*u-3,12,6)
   }else if(i===4){
     for(let j=0;j<=24;j++){
       const a=pi*(.06+j*.88/24)
       g.strokeStyle=lit;g.globalAlpha=j%2?.09:.17;g.lineWidth=j%2?1:3
       line(W/2,H*1.48,W/2+Math.cos(a)*W,H*1.48-Math.sin(a)*W)
     }
     for(let j=0;j<22;j++){
       g.save();g.translate((W*hash(j+18)+Math.sin(t*.77+j)*22),H*((hash(j+120)+t*.044)%1));g.rotate(t*.86+j)
       g.fillStyle=lit;g.globalAlpha=hash(j+71)*.49
       g.beginPath();g.ellipse(0,0,7*hash(j),2.5,0,0,tau);g.fill();g.restore()
     }
   }else{
     g.fillStyle=lit
     for(let j=0;j<56;j++){
       const v=Math.sin(t*3.43-j*.72)*.4+.51;
       g.globalAlpha=.14+pressure*.101;g.fillRect(j*W/56,H*.564-H*.22*v,6,H*.44*v)
     }
     for(let j=0;j<31;j++){
       const ang=pi*(.114+.772*j/30)
       const X=W*.491*Math.cos(ang),Y=H*1.062*Math.sin(ang)
       g.globalAlpha=.75;g.strokeStyle=lit;g.lineWidth=j%5?2:4
       line(W*.5+X,H*1.155-Y,W*.5+.936*X,H*1.155-Y*(j%5?.95:.904))
     }
   }
   const motion=m.orbit
   const drag=motion?.reduced?0:sat(motion?.energy||0)
   const vx=motion?.reduced?0:clamp(motion?.x||0,-1,1)
   const vy=motion?.reduced?0:clamp(motion?.y||0,-1,1)
   const dt=previous<0?0:clamp(t-previous,0,.125)
   previous=t
   if(!motion?.reduced){
     clock+=dt*(1+1.84*drag)
     drift+=dt*vx*1.28;lift+=dt*vy*.98
   }
   if(!n||drag>.015)trace(n,drag,vx,vy)
   // Inset of the near glass and contact shadow.
   g.globalAlpha=.36;g.strokeStyle='#061629';g.lineWidth=18;boundary(.001);g.stroke()
   g.strokeStyle='#d7fdff';g.globalAlpha=.65;g.lineWidth=2;boundary(.037);g.stroke()
   g.globalAlpha=.48;g.lineWidth=4;g.setLineDash([W*.356,33,11,W*4]);g.lineDashOffset=-W*.22;boundary(.095);g.stroke()
   if(drag>.015){
     g.strokeStyle=rim;g.globalAlpha=.84*drag;g.lineWidth=5.5
     g.setLineDash([W*.124,W*.38,11,W*.102]);g.lineDashOffset=-W*(.218*clock+drift*.62+lift*.34)
     boundary(.055);g.stroke()
   }
   g.restore();map.needsUpdate=true
 }
 let last=-Infinity
 return (now,n,chambers,lean,speed,pulse,mobile)=>{
    digit(chambers)
    const moving=!m.orbit?.reduced&&m.orbit?.energy>.015
    if(now-last<(pulse>.05||speed>.03||moving?28:mobile?95:62))return
    last=now;fill(now*.001,lean,speed,pulse,n)
 }
}

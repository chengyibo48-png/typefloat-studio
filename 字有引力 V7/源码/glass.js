import * as T from 'three'
import {V,pi,tau,texture,clamp,sat} from './loader'
export const hash=x=>{let f=Math.sin(1.33+83.577*x)*14421.729;return f-Math.floor(f)}
const palette=[
 ['459BA5','154D62','123649','FFE79D'],['477969','123F3B','101F2A','FFC779'],
 ['6CEADF','14A9B6','055685','E9FDA1'],['9D7DE9','4A5FA9','1E2557','76FFF3'],
 ['856452','513929','321C1B','FFBD40'],['2853A1','15467F','0D2B53','B5EFEE'],
 ['345168','172B39','0B151C','9CE0FF'],['97513E','562F27','271C22','FFC680'],
 ['C45368','952844','642135','FFE5A2'],['558A78','1A5856','113436','E9E5AB'],
 ['994C2C','62301F','351F22','FFDA91'],['5E488F','2A3068','151735','91FFE4']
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
 function fill(t,balance,vibe,pressure,n){
   g.save()
   const bg=g.createLinearGradient(0,0,W*.14,H)
   bg.addColorStop(0,a);bg.addColorStop(.56,b);bg.addColorStop(1,d)
   g.fillStyle=bg;g.fillRect(0,0,W,H)
   g.lineWidth=1.6
   if(i===1){
     // Meniscus with two damped waves. Tilt remains independent of the cover highlights.
     g.fillStyle=k?'#231B5F':'#056777';g.fillRect(0,0,W,H*.37)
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
       for(let j=0;j<1600;j++){
         const x=hash(j+991)*W,y=hash(71+j)*H
         g.fillRect(x,y,k?1.4:3,1)
       }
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
   // Inset of the near glass and contact shadow.
   g.globalAlpha=.36;g.strokeStyle='#061629';g.lineWidth=18;boundary(.001);g.stroke()
   g.strokeStyle='#d7fdff';g.globalAlpha=.65;g.lineWidth=2;boundary(.037);g.stroke()
   g.globalAlpha=.48;g.lineWidth=4;g.setLineDash([W*.356,33,11,W*4]);g.lineDashOffset=-W*.22;boundary(.095);g.stroke()
   g.restore();map.needsUpdate=true
 }
 let last=-Infinity
 return (now,n,chambers,lean,speed,pulse,mobile)=>{
    digit(chambers)
    if(now-last<(pulse>.05||speed>.03?28:mobile?95:62))return
    last=now;fill(now*.001,lean,speed,pulse,n)
 }
}

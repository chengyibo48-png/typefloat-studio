import {slipstream} from './afterglow'
import {fronts} from './mouthlight'
import {cadence} from './cadence'
import {imprint} from './imprint'
import {signature} from './finale'
import {spec,clamp,pi,tau,sat,mix} from './loader'
import {hash as rand} from './glass'
const colors=spec.flatMap((e,i)=>e.skins.map((v,j)=>[v.colors[2],v.colors[7],v.colors[6],v.colors[3],'FFFEED',v.colors[1]].map(x=>'#'+x)))
export function makeInk(c){
 const g=c.getContext('2d'),pulse=fronts(g)
 let W=0,H=0,dirty=false
 function reset(){if(dirty)g.clearRect(0,0,W,H);dirty=false}
 function frame(w,h){
   if(w!==W||h!==H){
     const dpi=Math.min(1.6,Math.max(1,devicePixelRatio));W=w;H=h
     c.width=w*dpi;c.height=h*dpi;g.setTransform(dpi,0,0,-dpi,0,c.height)
     g.lineCap='round';g.lineJoin='round'
   }
   reset();dirty=true
 }
 const circle=(x,y,r,start=0,end=tau)=>{g.beginPath();g.arc(x,y,Math.max(0,r),start,end)}
 function draw(x,y,r,angle,col,f,k=0,j=0){
   if(r<.1)return
   g.save();g.translate(x,y);g.rotate(angle);g.fillStyle=col;g.strokeStyle=col
   g.lineWidth=clamp(r*.29,.84,3)
   if(!f){
     if(k&&j%3===0){
       g.beginPath();g.arc(0,0,r,pi*.25,pi*1.75);g.quadraticCurveTo(-.74*r,0,r*.707,r*.707);g.fill()
     }else{
       g.beginPath();g.moveTo(0,-r)
       for(let v=0;v<4;v++){g.quadraticCurveTo(.083*r,-.083*r,r,0);g.rotate(pi/2)}
       g.fill()
     }
   }else if(f===1){
     circle(0,0,r*.82);g.stroke();g.fillStyle='#fffef2';circle(r*.31,r*.34,r*.197);g.fill()
   }else if(f===2){
     if(k){g.lineWidth=r*.39;g.beginPath();g.moveTo(-r,0);g.lineTo(-r*.22,-r*.68);g.lineTo(r,r*.63);g.stroke()}
     else g.fillRect(-.61*r,-r,1.22*r,r*2)
   }else if(f===3){
     g.beginPath();if(k)g.ellipse(0,0,r,r*.538,0,0,tau);else for(let z=0;z<6;z++)g.lineTo(Math.cos(tau*z/6)*r,Math.sin(tau*z/6)*r*(k?.63:1))
     g.closePath();g.stroke();g.globalAlpha*=.31;g.fill()
   }else if(f===4){
     g.beginPath();g.moveTo(0,-r)
     if(k)g.bezierCurveTo(-.82*r,-.21*r,-.14*r,.73*r,.28*r,1.54*r),g.quadraticCurveTo(.58*r,-.32*r,0,-r)
     else{
       g.bezierCurveTo(-1.291*r,.123*r,-.756*r,1.4*r,0,.668*r)
       g.bezierCurveTo(.7*r,1.34*r,1.279*r,.07*r,0,-r)
     }
     g.fill()
   }else{
     g.beginPath();g.roundRect(-r*.197,-r,r*.394,r*1.91,r*.192);g.fill()
   }
   g.restore()
 }
 function trail(q,u,bright,point){
   if(u<=.012||u>1.1)return
   const f=q.family,k=q.palette%2,colorset=colors[q.palette]
   slipstream(g,q,u,point,colorset)
   const a=[],r=clamp(q.scale*.084,1.7,6.1)
   for(let j=0;j<15;j++)a.push(point(Math.max(0,Math.min(.999,u-.333+j*.02379))))
   const h=a[0],b=a.at(-1)
   if(Math.hypot(h.x-b.x,h.y-b.y)<2)return
   const alpha=sat((1.089-u)*5)*(q.dense?(bright?.61:.31):1)
   function rail(rgb,v,offset,width,alpha1,style=[]){
     g.save()
     const l=g.createLinearGradient(h.x,h.y,b.x,b.y)
     l.addColorStop(0,rgb+'00');l.addColorStop(.52,rgb+'99');l.addColorStop(1,rgb)
     g.strokeStyle=l;g.lineWidth=width;g.globalAlpha=alpha*alpha1;g.setLineDash(style)
     g.beginPath();for(let j=0;j<a.length;j++){
       const p=a[j],prev=a[Math.max(0,j-1)],next=a[Math.min(j+1,14)]
       const dx=next.x-prev.x,dy=next.y-prev.y,mag=Math.hypot(dx,dy)||1
       const d=offset+Math.sin(j*.53+q.i)*v
       g.lineTo(p.x-d*dy/mag,p.y+d*dx/mag)
     }
     g.stroke();g.restore()
   }
   if(k&&f===0){
     rail(colorset[2],0,r*1.12,r*.51,.79);rail(colorset[2],0,-r*1.12,r*.51,.79)
     rail('#F6D488',0,0,r*2.09,.75,[2,11])
   }else if(k&&f===1){
     for(let t=0;t<4;t++)rail(t%2?'#ff997b':'#8af7d7',r*(t+1)*.747,0,r*(t?.279:1.52),t?.69:.25)
   }else if(k&&f===2){
     rail('#224593',0,0,r*.626,.681,[14,5,3,5]);rail('#e94265',0,r*1.59,r*.281,.659)
   }else if(k&&f===3){
     rail('#ffb44a',0,0,r*3.33,.33);rail('#ffdc98',0,r*1.2,r*.38,.92,[4.8,5.1]);rail('#fffbaa',0,-r*1.2,r*.38,.96,[4.8,5.1])
   }else if(k&&f===4){
     rail('#376955',r*.77,0,r*1.39,.84);rail('#93B993',r*1.23,-r,r*.23,.721)
   }else if(k&&f===5){
     rail('#F3A349',0,0,r*2.37,.38)
     rail('#FFECAB',0,0,r*.36,1)
     rail('#FF9462',r*1.362,r*.27,r*.478,.833)
   }else if(f===0){
     rail(colorset[3],0,0,r*2.33,.39)
     rail(colorset[0],0,0,r*.77,.92,[7,6])
     rail(colorset[4],0,1.4*r,r*.42,.98)
   }else if(f===1){
     rail(colorset[3],r*.71,0,r*2.83,.39)
     rail(colorset[1],r*.42,0,r*.57,.83)
   }else if(f===2){
     rail(colorset[4],0,0,r*2.32,.74)
     rail(colorset[5],0,0,r*.61,.84,[2,7])
     rail(colorset[0],0,-r*1.861,r*.45,.79)
   }else if(f===3){
     rail(colorset[1],0,0,r*3.1,.32)
     rail('#fff4d4',0,0,r*.46,.88)
   }else if(f===4){
     for(let j=0;j<3;j++)rail(colorset[j],r*(j+1),r*(j-1),r*(j===2?.27:1.18),.77)
   }else{
     rail('#AA4527',r*.76,0,r*2.43,.38)
     rail('#FFF9CD',-r*.85,0,r*.49,.95)
   }
   // Traverse evenly spaced points on curved radio and reel paths. Their
   // tick marks use the tangent, so a flipped or portrait toy keeps its beat.
   if((f===5||f===3&&k||f===0&&k)&&!q.dense){
     g.save();g.globalAlpha=alpha*.86
     for(let j=2;j<14;j++){
       const p=a[j],next=a[j+1]
       const dx=next.x-p.x,dy=next.y-p.y,d=Math.hypot(dx,dy)
       if(d<3)continue
       g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(dy,dx))
       if(f===5){
         const h=r*(.56+2.22*Math.sin(1.44*j+q.i+u*4.53)**2)
         g.strokeStyle=k?(j%3?'#ffce74':'#ff9660'):j%3?'#fff0bc':'#a94a18'
         g.lineWidth=k?3:1.76
         for(let s of [-1,1]){
           g.beginPath();g.moveTo(0,s*1.22*r);g.lineTo(0,s*(1.22*r+h));g.stroke()
         }
       }else{
         g.fillStyle=f===0?'#ffe6a2':'#ffefc1'
         if(f===0)g.fillRect(-1.4,-1.6*r,2.8,3.2*r)
         else for(let z of [-1,1])g.fillRect(-2,z*r*1.22-1.18,4,2.36)
       }
       g.restore()
     }
     g.restore()
   }
   for(let j=1;j<14;j+=q.dense?10:bright?4:6){
     let p=a[j];g.globalAlpha=alpha
     draw(p.x,p.y+(rand(j+q.i)-.5)*r*7,r*(.9+rand(q.i+j)*1.137),q.i+u*4+j,colorset[j%5],f,k,j)
   }
   g.globalAlpha=1
 }
 function flare(q,t,x,y,aim,n,R,S){
   pulse(q,t,x,y,aim,n,R,S)
   if(t<0||t>.349)return
   const u=t/.35,bright=q.kind!=='beat',v=Math.sqrt(u)
   const f=q.family,k=q.palette%2,cs=colors[q.palette],s=clamp(W/1158,.47,1.16)*(n>20?.76:1)
   const r=s*(bright?93:56)*(1+.87*u)
   const bloom=g.createRadialGradient(x,y,0,x,y,r)
   bloom.addColorStop(0,'#fffef5');bloom.addColorStop(.21,'#fff9d6df');bloom.addColorStop(.56,cs[2]+'77');bloom.addColorStop(1,cs[0]+'00')
   g.save();g.globalAlpha=(1-u)**2*(bright?.72:.39);g.fillStyle=bloom;g.fillRect(x-r,y-r,2*r,2*r)
   g.translate(x,y);g.rotate(Math.atan2(aim.y,aim.x))
   g.strokeStyle=cs[2];g.lineWidth=s*3
   if(f===0||f===1&&!k){
     if(f===0)g.setLineDash(k?[4,8]:[9,7])
     for(let j=0;j<1;j++){
       g.beginPath();g.ellipse(r*v*.57,0,r*(.16+.331*v+j*.121),r*(.353+.441*v+j*.109),0,0,tau);g.stroke()
     }
   }else if(f===3){
     g.fillStyle=cs[1];g.fillRect(0,-1,r*1.72,2)
   }
   g.setLineDash([])
   for(let j=0;j<(n>16?bright?6:2:bright?10:4);j++){
     const a=(rand(j*56+q.i)-.5)*(f===2?1.79:2.64)
     const h=r*(.153+(.323+rand(j+33)*1.18)*v),d=17*(.68+rand(j+13))*(1-u)
     g.globalAlpha=(1-u)*.88;g.lineWidth=(1.3+rand(j+11)*2.6)*s;g.strokeStyle=cs[j%5]
     if(j%2){g.beginPath();g.moveTo(h*Math.cos(a),h*Math.sin(a));g.lineTo((h+d)*Math.cos(a),(h+d)*Math.sin(a));g.stroke()}
     else draw(h*Math.cos(a),h*Math.sin(a),s*(bright?12:7)*(1-u),a+t*7,cs[(j+2)%5],f,k,j)
   }
   g.restore()
 }
 function uncover(units){
   g.globalCompositeOperation='destination-out'
   for(let q of units){
     if(!q.launched)continue
     const {x,y}=q.mesh.position,r=q.mesh.scale.x*.656
     const l=g.createRadialGradient(x,y,.35*r,x,y,r)
     l.addColorStop(0,'#000');l.addColorStop(.69,'#000');l.addColorStop(1,'#0000')
     g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r)
   }
   g.globalCompositeOperation='source-over'
 }
 function burst(q,sec,n){
   if(sec<0||sec>.48)return
   const v=sec/.48,cs=colors[q.palette],r=clamp(q.scale,21,77)
   const count=n>28?4:q.kind==='beat'?5:10
   for(let j=0;j<count;j++){
     const a=tau*(j+.31*rand(j*71+q.i))/count,s=rand(j*41+q.i+1)
     const f=q.family,p=q.palette
     const b=r*(.52+(.38+s)*(1-(1-v)**2))
     const drop=([.51,.74,-.71,-.38,1.31,.51,.05,.09,1.18,.69,.18,.12][p])*v*v*r
     const x=q.tx+b*Math.cos(a)+(f===4?Math.sin(v*6+j)*r*v*.341:0)
     const y=q.ty+Math.sin(a)*b*(f===2?.731:1)-drop
     g.globalAlpha=(1-v*v)*(n>12?.45:.89)
     draw(x,y,r*(.041+.088*s)*(1-.6*v),f===5?(p===11?0:a+pi*.5):a+v*2.74,cs[j%5],f,p%2,j)
   }
   g.globalAlpha=1
 }
 function finish(a,t,p){
   if(t<0||t>.98)return
   const f=p>>1,k=p%2,u=t/.98,r=clamp(a.size*.741,17,44),cs=colors[p]
   g.save();g.globalAlpha=sat((1-u)*1.78)*(a.size<28?.478:.87);g.translate(a.x,a.y)
   g.strokeStyle=cs[0];g.lineWidth=2.1
   const h=a.height*.5,w=Math.min(a.width,Math.max(a.content,a.size*1.87))*.5
   if(k)signature(g,f,u,w,h,r,cs,draw)
   else if(f===0){
     g.save();g.translate(w*.759,-h-9);g.rotate(-.29);g.scale(1+.27*(1-u)**6,1+.27*(1-u)**6)
     g.setLineDash([5,3]);circle(0,0,r*.98);g.stroke();g.setLineDash([])
     circle(0,0,r*.821);g.stroke()
     for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(0,i*6);g.bezierCurveTo(r*.48,i*6+9,r,i*6-8,r*1.49,i*6);g.stroke()}
     g.restore()
   }else if(f===5){
     g.lineWidth=2.62;g.strokeStyle='#fff9c9'
     for(let j=0;j<72;j++){
       const theta=tau*j/72,fade=sat(1-u*1.2)
       const radius=.984+.236*(1-(1-u)**3)
       const size=.04+.094*rand(6+j)*fade
       g.strokeStyle=cs[[3,5,0,4][j%4]]
       const x=(w+9)*Math.cos(theta),y=(h+11)*Math.sin(theta)
       g.beginPath();g.moveTo(x*radius,y*radius);g.lineTo(x*(radius+size),y*(radius+size));g.stroke()
     }
   }else if(f===1){
     g.strokeStyle=cs[3]
     for(let j=0;j<2;j++){g.beginPath();g.ellipse(0,0,(w+14)*(1+u*.28+j*.074),(h+18)*(1+u*.27+j*.091),0,0,tau);g.stroke()}
   }else if(f===2){
     g.beginPath();for(let j=0;j<30;j++)g.lineTo(mix(-w*.62,w*.62,j/29),-h*.99-8-j%2*5)
     g.stroke()
   }else if(f===3){
     g.strokeStyle=cs[2]
     for(let x of [-1,1])for(let y of [-1,1]){
       const dx=w+8+24*(1-u)**5,dy=h+15+24*(1-u)**5
       g.beginPath();g.moveTo(x*(dx-19),y*dy);g.lineTo(x*dx,y*dy);g.lineTo(x*dx,y*(dy-19));g.stroke()
     }
   }else{
     for(let j=0;j<7;j++)draw(w*.8+r*.55*Math.sin(j*tau/7),h+3+r*.55*Math.cos(j*tau/7),r*.59,j*tau/7,cs[j%4],f,k,j)
   }
   for(let j=0;j<(a.size<28?13:21);j++){
     const b=j*2.39996,R=.93+(.326+rand(j)*.35)*(1-(1-u)**3)
     draw(w*R*Math.cos(b),(h+13)*R*Math.sin(b)-u*u*23,(.53+rand(j*11))*6.5*(1-u*.64),b+u,cs[j%5],f,k,j)
   }
   g.restore()
 }
 return {reset,frame,trail,flare,uncover,finish,burst,cadence:(art,now,r,top,bottom)=>cadence(g,art,now,r,H,top,bottom),proof:(a,q,t,r)=>imprint(g,a,q,t,r)}
}

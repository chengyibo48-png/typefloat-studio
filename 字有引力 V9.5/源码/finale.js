import {hash} from './glass'
import {sat,pi,tau,clamp} from './loader'
// The second editions replace the entire paragraph closer, not just its tint.
// All coordinates are in readable screen space, Y up. The caller protects occupied type.
export function signature(g,f,u,w,h,r,palette,draw){
 const c=palette,a=1-(1-u)**4,hue=[c[2],c[3],c[1],c[4],c[0]]
 function line(x,y,X,Y){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 function disc(x,y,q){g.beginPath();g.arc(x,y,q,0,tau);g.fill()}
 function mark(x,y,rad,angle,style,i){draw(x,y,rad,angle,style,f,1,i)}
 g.save()
 if(f===0){
   // The old train's conductor cuts the corner and punches the ticket.
   g.translate(w*.64,-h-6-(1-a)*r*.571);g.rotate(.143+.43*(1-a))
   g.scale(r/40,r/40)
   g.strokeStyle='#f6cd75';g.fillStyle='#2b514b';g.lineWidth=1.69
   g.beginPath();g.moveTo(-43,-18);g.lineTo(34,-18);g.lineTo(44,-8);g.lineTo(44,18);g.lineTo(-43,18)
   g.arc(-43,0,5,pi*.5,-pi*.5,true);g.closePath();g.fill();g.stroke()
   g.setLineDash([2.5,3]);line(20,-16,20,16);g.setLineDash([])
   g.fillStyle='#ffebaf'
   for(let j=-1;j<2;j++){
     g.lineWidth=2.6;line(-19+j*10,6,-13+j*10,0);line(-13+j*10,0,-19+j*10,-6)
   }
   disc(31,0,6*sat((u-.09)*9))
   for(let j=0;j<5;j++)disc(31+34*hash(j+2)*a,4+(hash(j+13)-.44)*102*a-42*u*u,1.79)
 }else if(f===1){
   // Seven radial light paths on a jellyfish bell, each with a delayed tip.
   g.lineWidth=1.51
   for(let j=0;j<7;j++){
      const off=tau*j/7+u*1.44,fade=sat((u-.012*j)*6.9)
      g.strokeStyle=j%3?'#ACFBE3':'#FF9679';g.fillStyle=g.strokeStyle
      g.beginPath();let x,y
      for(let v=0;v<=22;v++){
        const t=v/22,angle=off+(t-.41)*.91+.049*Math.sin(u*10.+t*11.)
        const d=.94+a*.246+.21*t*fade
        x=Math.cos(angle)*d*(w+7);y=Math.sin(angle)*d*(h+12)+u*r*.481
        g.lineTo(x,y)
      }
      g.stroke();disc(x,y,r*(.061+.043*fade));disc(x-6,y+8,r*.044)
   }
 }else if(f===2){
    // Dimension lines and a correction in red pencil.
    g.lineWidth=1.51;g.strokeStyle=c[5]
    for(const s of [-1,1]){
       line(s*(w+6),h+19,s*(w+6),-h-12)
       line(s*(w-3),h+9,s*(w+15),h+9)
       line(s*w,-h-8,s*(w+13),-h-8)
       line(s*(w+1),-h-15,s*(w+11),-h)
    }
    g.setLineDash([8,4,2,4]);line(-w-14,-h-8,(w+9)*(2*a-1),-h-8);g.setLineDash([])
    g.strokeStyle='#e73f5e';g.lineWidth=r*.14
    const x=w*.78,y=h+7
    line(x-r*.59,y+r*.097,x-r*.24,y-r*.22)
    if(a>.38)line(x-r*.24,y-r*.22,x-r*.24+r*.842*(a-.38)/.62,y-r*.22+r*.778*(a-.38)/.62)
    g.lineWidth=1.77;g.beginPath();g.arc(x,y,r*.797,-.41,Math.min(tau*u*2.21,tau-.56));g.stroke()
 }else if(f===3){
   // Narrow tracks of the negative travel in from the sprocket side.
   const step=clamp(r*.51,10,21)
   g.fillStyle='#ffd692';g.strokeStyle='#ffdd9d'
   for(let sign of [-1,1]){
      const y=sign*(h+13)
      const t=u*.758*step
      for(let j=-w+9;j<w-8;j+=step){
        if(j>w*(2*a-1))break
        g.beginPath();g.roundRect(j+t,y-step*.18,step*.49,step*.37,1.7);g.fill()
      }
      g.lineWidth=1;line(-w-4,y+sign*step*.38,w+6,y+sign*step*.38)
   }
   g.translate((a*2-1)*w,0)
   const sw=r*.93
   const flare=g.createLinearGradient(-sw,0,sw,0)
   flare.addColorStop(0,'#fba03d00');flare.addColorStop(.5,'#ffb85963');flare.addColorStop(1,'#fba03d00')
   g.fillStyle=flare;g.fillRect(-sw,-h-12,2*sw,2*h+24)
 }else if(f===4){
   // Two bamboo stems and a few folded leaves grow just outside the last line.
   for(let j=0;j<2;j++){
     g.save();g.translate((j?-.821:.773)*w,j?h+8:-h-11)
     g.rotate(j?.161:-.159);g.scale(j?-1:1,1)
     g.strokeStyle='#276456';g.lineWidth=1.81
     line(-r*a,-r*.38,r*.59*a,r*.46)
     for(let k=0;k<4;k++){
       let q=(k*.462-.81)*r
       mark(q,(k*.237-.181)*r,r*sat(a*1.3-.101*k)*.471,-.831+k*.671+u*.32,['#22463D','#427966','#678E78','#BF9140'][k],k)
     }
     g.restore()
   }
 }else{
   // Peak-hold blocks fall in discrete steps as the capsule relaxes.
   const step=clamp(w/20,4.31,11.71)
   for(let j=-17;j<=17;j++){
     const env=.487+.513*Math.cos(j*.536+u*10)
     let meters=Math.round(1+(1-u)*6.62*(.4*hash(j+810)+env*.85))
     for(let n=0;n<meters;n++){
        g.fillStyle=n>4?'#ff8449':n>2?'#ffe2a6':'#ffbf55'
        g.fillRect(j*step,-h-7-n*4,step*.736,2.721)
     }
     g.fillStyle='#ffdd91';g.fillRect(j*step,h+7+meters*1.737,step*.68,2)
   }
 }
 g.restore()
}

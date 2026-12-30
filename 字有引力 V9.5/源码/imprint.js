// The finishing mark goes in the clear margin, never on a glyph.
// Coordinates are those of the overlay: positive Y is up.
import {edition} from './edition'
import {E,clamp,pi,tau} from './loader'
export function imprint(g,region,last,ms,reduced=false){
 const p=last.palette
 if(ms<0||!Number.isFinite(ms))return
 const [a,b,c]=edition(p).colors.map(hex=>'#'+hex)
 const u=reduced?1:E((ms-127)/687)
 const alpha=reduced?1:E((ms-109)/247)
 if(!alpha)return
 const size=clamp(region.size*.69,12,29)
 const left=region.x-region.width*.5,right=region.x+region.width*.5
 const low=region.y-region.height*.5,high=region.y+region.height*.5
 const tip=clamp(last.tx+last.scale*.432,left+size*.96,right-size*.5)
 const land=low-size*.578
 const ink=(color,w=1.5)=>{g.lineWidth=w;g.fillStyle=color;g.strokeStyle=color}
 function line(x,y,u,v){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 function ring(x,y,r,start=0,end=tau){
   g.beginPath();g.arc(x,y,r,start,end);g.stroke()
 }
 function seed(x,y,r){g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 g.save();g.lineCap='round';g.lineJoin='round'
 g.globalAlpha=alpha*[.91,.88,0,0,.68,.68,.49,.392,.876,.903,.447,0][p]
 if(p===5||p===6){
   const w=p===6?14:8,h=p===6?11:7
   ink(p===6?b:a,1.45)
   for(let side of [-1,1])for(let z of [-1,1]){
     const x=(side>0?right:left)+side*(4+9*(1-u)),y=(z>0?high:low)+z*(6+8*(1-u))
     line(x-side*w,y,x,y);line(x,y,x,y-z*h)
     if(p===5&&z===-1){ink(c,1.23);line(x-3,y-4,x+3,y+4);ink(a,1.45)}
   }
 }else if(p===7){
   ink(c,1)
   for(let side of [-1,1]){
     const x=(side>0?right:left)+side*7,y=low+4
     const n=Math.min(7,Math.max(2,Math.floor((high-low)/22)))
     for(let j=0;j<n;j++){
        const b=y+j*17+(1-u)*7
        g.beginPath();g.roundRect(x-2.5,b,5,9,1);g.fill()
     }
   }
 }else if(p===4||p===10){
   ink(p===4?c:b,1.26)
   const range=Math.min(57,region.width*.239)
   if(p===4){
     line(left+1,low-8,left+range*u,low-8)
     for(let j=0;j<4;j++)seed(left+4+5.3*j,low-12,1.09)
   }else{
     line(tip-range*1.38,low-8,tip,low-8)
     for(let j=0;j<4;j++){
       const dy=(.5+.54*Math.sin(j*.8))*size*.257
       ink(p===10?c:b,1.74)
       line(tip+6+j*4,low-8-dy,tip+6+j*4,low-8+dy)
     }
   }
 }else if([0,1,8,9].includes(p)){
   g.translate(tip,land);g.scale(size/25,size/25)
   if(p===0){
     ink(c,1.66);g.rotate(-.23)
     g.setLineDash([2.3,2.75]);ring(0,0,15,-pi*.89,1.416*pi);g.setLineDash([])
     ring(0,0,11,-pi*.85,.61*pi)
     for(let j=-1;j<=1;j++){
        g.beginPath();g.moveTo(-35,j*5+3);g.bezierCurveTo(-24,7+j*5,-19,-2+j*5,-5,5*j);g.stroke()
     }
     seed(4,0,2.2)
   }else if(p===1){
     ink(c,1.51);g.rotate(.146);ring(0,0,7.3)
     g.setLineDash([2,5]);line(-39,0,-11,0);g.setLineDash([])
     for(let j=-1;j<2;j++)seed(-18+j*7,-6,1.2)
   }else if(p===8){
     g.translate(10*(1-u),20*(1-u));g.rotate(.68+(1-u)*2.94)
     g.scale(.61+.39*Math.cos((1-u)*pi*2),1)
     ink(b);g.beginPath();g.moveTo(0,-11)
     g.bezierCurveTo(-22,-2,-11,17,-1,13);g.bezierCurveTo(9,17,16,-4,0,-11);g.fill()
     ink('#ffd9b2',1.21);line(0,-9,-2,3)
     ink(c);seed(-19,-9,2.43);seed(-26,-6,1.33)
   }else{
     g.rotate(-.47+(1-u)*1.29);ink(a)
     g.beginPath();g.moveTo(-26,-3);g.quadraticCurveTo(-8,10,15,2);g.quadraticCurveTo(2,-7,-26,-3);g.fill()
     ink(b,1.142);line(-32,-6,-5,1);ink('#f2efce',.73);line(-15,-1,1,1)
   }
 }
 g.restore()
}

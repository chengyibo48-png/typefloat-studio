import {hash} from './glass'
import {pi,tau} from './loader'
// Backdrop engravings, kept in the outside thirds so the printed sentence stays clear.
export function places(g,p,w,h,night){
 const R=Math.max(w*.43,h*.56),scale=Math.min(1.47,w/1100,h/727)
 g.save();g.globalAlpha=1
 function pen(color,a=1,width=1){
    g.fillStyle=g.strokeStyle=color;g.globalAlpha=a;g.lineWidth=width
 }
 function path(fn,fill=false){g.beginPath();fn();if(fill)g.fill();else g.stroke()}
 function line(x,y,x2,y2){path(()=>{g.moveTo(x,y);g.lineTo(x2,y2)})}
 function disc(x,y,r){path(()=>g.arc(x,y,r,0,tau),true)}
 function copy(x,y,r,angle,fn){g.save();g.translate(x,y);g.rotate(angle);g.scale(r,r);fn();g.restore()}
 function arc(x,y,r,a=0,b=tau){path(()=>g.arc(x,y,r,a,b))}
 const pale=night?'#b6eff4':'#ffffeb'
 if(p===0){
   copy(w*.857,h*.257,scale,-.3,()=>{
     pen('#ffffee',.605,1.5)
     for(let n=-1;n<2;n++)path(()=>{g.moveTo(-18,9*n);g.bezierCurveTo(0,9*n+10,27,9*n-13,57,9*n-5)})
     arc(-22,0,30);g.setLineDash([2,5]);arc(-22,0,35)
   })
 }else if(p===1){
   // A distance-lit railway viaduct, with little lanterns on the parapet.
   for(let z=0;z<2;z++){
     const a=h*(.8+.074*z),r=Math.max(48,w*.078)
     pen('#111932',.208+.129*z)
     path(()=>{
        g.moveTo(-4,h);g.lineTo(-4,a)
        for(let j=0;j<=70;j++)g.lineTo(j*w/70,a+R*.056*Math.sin(j*.141+z+1)+R*.009*hash(j))
        g.lineTo(w,h)
     },true)
     if(!z)continue
     pen('#243353',.62);const y=h*.826
     g.fillRect(0,y,w,h*.012);line(0,y-5,w,y-5)
     for(let x=0;x<w;x+=r){
       pen('#1c2c46',.47)
       path(()=>{g.moveTo(x,y);g.lineTo(x+r,y);g.lineTo(x+r,h);g.lineTo(x+r*.933,h)
         g.bezierCurveTo(x+r*.92,y-11,x+r*.08,y-11,x+r*.067,h);g.lineTo(x,h)},true)
       pen('#0b2639',.728,1.5);line(x+4,y,x+4,y-27*scale)
       pen('#ffd479',.197);disc(x+4,y-27*scale,10*scale)
       pen('#ffeaaf',.965);disc(x+4,y-27*scale,3.7*scale)
     }
   }
 }else if(p===2){
   // Refracted bands under the water surface.
   for(let v=0;v<7;v++){
     pen('#d1fff9',.19-v*.016,2.6-.17*v)
     path(()=>{for(let j=0;j<=96;j++)g.lineTo(w*j/96,h*(.017*v+.032*Math.sin(j*.094+v*.4)+.018*Math.sin(j*.219+2-v*.66)))})
   }
   for(const [x,y,r,a] of [[.074,.36,1.1,.74],[.953,.59,.81,2.76],[.26,.9,.6,-1.5]]){
     copy(w*x,h*y,scale*r,a,()=>{
       pen('#fff9bc',.24,2.2);arc(0,0,35);arc(0,0,31)
       for(let j=0;j<9;j++){g.rotate(tau/9);path(()=>{g.moveTo(5,3);g.arc(0,0,27,.083,.622);g.closePath()},true)}
     })
   }
 }else if(p===3){
   for(const [x,y,r,a] of [[.1,.305,1.03,-.42],[.89,.206,.66,.61],[.784,.801,1.07,.24],[.229,.738,.52,.14],[.958,.683,.64,-.32]]){
     copy(w*x,h*y,scale*r,a,()=>{
       let rad=g.createRadialGradient(0,-8,0,0,0,90);rad.addColorStop(0,'#98ffe8');rad.addColorStop(.37,'#ce95fd5e');rad.addColorStop(1,'#bb66eb00')
       pen('#afa1ff',.24);g.fillStyle=rad;g.fillRect(-91,-90,182,183)
       pen('#95fbf3',.32,1.8)
       for(let j=-2;j<=2;j++)path(()=>{g.moveTo(11*j,0);g.bezierCurveTo(j*24,12,2-7*j,34,j*10+7,46+27*hash(j+2))})
       function cap(){g.arc(0,0,34,pi,tau);g.bezierCurveTo(26,13,-26,13,-34,0)}
       pen('#ecaaff',.28);path(cap,true);pen('#9dfaff',.46,1.9);path(cap);arc(2,1,27,3.466,4.17)
       for(let v=-2;v<3;v++)disc(v*11,-3*Math.cos(v),2.66)
     })
   }
 }else if(p===4){
   // A cut newsprint edge, registration marks and turned columns.
   copy(-w*.013,h*.822,1,-.09,()=>{
     pen(pale,.508)
     path(()=>{g.moveTo(0,h*.45);for(let j=0;j<=138;j++)g.lineTo(w*j/122,h*(.045+.006*hash(j)+.021*Math.sin(j*.081)+.043*Math.cos(j*.052)))
       g.lineTo(w*1.13,h*.45)},true)
     for(let j=0;j<5;j++){
       pen('#664225',.11);const a=w*(.061+j*.21)
       g.fillRect(a,h*.129,w*.143,h*.021)
       for(let k=0;k<11;k++)g.fillRect(a,h*(.163+k*.011),w*(k===10?.09:.161),h*.0032)
     }
   })
   for(const [x,y] of [[.086,.243],[.911,.759]])copy(w*x,h*y,scale,0,()=>{
     for(let j=-1;j<=1;j++){pen(['#087fa1','#de2c35','#31332a'][j+1],.49,1.3);arc(j*4,j*4,19);line(-32+j*4,j*4,32+j*4,j*4);line(j*4,-32+j*4,j*4,32+j*4)}
   })
 }else if(p===5){
   const c=night?'#87caef':'#16469b'
   for(const [x,y,r] of [[.119,.776,.64],[.882,.32,.904]]){
     copy(w*x,h*y,.452*r*R,-.168,()=>{
       pen(c,.249,.0056);arc(0,0,1);arc(0,0,.83);arc(0,0,.21);arc(0,0,1.14,1.4,4.2)
       for(let j=0;j<72;j++){g.rotate(tau/72);line(.865,0,j%6===0?.988:.91,0)}
       g.setLineDash([.05,.02,.01,.02]);line(-1.4,0,1.38,0);line(0,-1.29,0,1.4);line(-.97,-.97,.97,.97)
       g.setLineDash([]);line(-1.21,.846,-1.21,-.846);line(-1.26,.846,-.01,.846);line(-1.26,-.846,-.01,-.846)
       g.globalAlpha=.5
       for(let v of [-1,1])path(()=>{g.moveTo(-1.21,v*.846);g.lineTo(-1.23,v*.737);g.lineTo(-1.19,v*.737)},true)
     })
   }
 }else if(p===6){
    pen('#e7fbff',.327,1.15)
    for(let i=0;i<=110;i++){let x=(.195+i*.0055)*w;line(x,.886*h,x,.886*h+(i%10===0?14:i%5===0?9:5)*scale)}
    copy(w*.798,h*.25,1,0,()=>{pen('#d4efff',.205);arc(0,0,.118*R);arc(0,0,.152*R);line(-R*.162,0,R*.162,0);line(0,R*.162,0,-R*.162)})
 }else if(p===7){
   // Warm side leak and a pair of film edges.
   const l=g.createLinearGradient(0,0,w*.221,0)
   l.addColorStop(0,'#ff994f8a');l.addColorStop(1,'#ff6b1100');g.globalAlpha=.68;g.fillStyle=l;g.fillRect(0,0,w*.225,h)
   for(let side of [-1,1]){
     const x=side<0?0:w
     copy(x,0,1,0,()=>{
       if(side>0)g.scale(-1,1)
       pen('#2d1420',.14);g.fillRect(0,0,w*.029,h);line(w*.041,0,w*.041,h)
       pen('#ffe088',.445)
       for(let y=-8;y<h;y+=Math.max(19,w*.032))path(()=>g.roundRect(.006*w,y,.016*w,.012*w,2.3),true)
     })
   }
 }else if(p===8){
   const r=Math.max(19,w*.029)
   for(let v=0;v<5;v++){
     pen('#fff1b0',.393,1.35)
     for(let x=0;x<w+r;x+=2*r)for(let j=1;j<=4;j++)arc(x+(v%2?r:0),h*(.8+.049*v),r*j/4,pi+.21,tau-.21)
   }
 }else if(p===9){
   for(const [x,y,a] of [[-.011,.677,.279],[.921,.195,-.285],[.845,.053,.118]]){
     copy(w*x,h*y,scale,a,()=>{
       for(let j=-2;j<3;j++){
         pen('#255149',.088,16);line(0,j*121,0,j*121+112)
         pen('#133734',.219,2.8);line(-10,j*121+114,10,j*121+114)
         for(let n=0;n<3;n++)copy(0,121*j,1,(n-1)*.547+1.189+j*2,()=>{
           pen('#1a534c',.116);path(()=>{g.moveTo(0,0);g.quadraticCurveTo(13,39,0,85);g.quadraticCurveTo(-13,54,0,0)},true)
         })
       }
     })
   }
 }else if(p===10){
   pen('#613246',.33,1.61)
   copy(.879*w,.88*h,scale,0,()=>{
     for(let side of [-1,1])line(side*39,0,0,-191)
     for(let j=0;j<10;j++){let dx=39-3.8*j;line(-dx,-j*18,dx-4,-j*18-18);line(dx,-j*18,-dx+4,-j*18-18)}
     for(let j=0;j<3;j++)arc(0,-191,15+j*12)
     pen('#fffbd4',.9);disc(0,-191,4)
   })
 }else{
   // Neon studio. Vanishing floor below; the centre stays quiet for the diaphragm.
   const floor=.735*h
   pen('#56eca9',.301,1)
   for(let j=-21;j<=21;j++)line(w*.5+j*w*.08,h,w*.5+j*w*.024,floor)
   for(let j=0;j<14;j++)line(0,floor+(h-floor)*(j/14)**1.87,w,floor+(h-floor)*(j/14)**1.87)
   for(let j=0;j<68;j++){
      const x=(j+.33)/68*w,levels=Math.round(2+16*hash(j+523))
      for(let m=0;m<levels;m++){
        pen(m>13?'#ff86ed':m<5?'#70fbff':'#b985ff',.09+.11*hash(j*11+m))
        g.fillRect(x,floor-(m+1)*h*.012,w*.009,h*.007)
      }
   }
   pen('#f5d3ff',.318,2);line(0,floor,w,floor)
 }
 g.restore()
}

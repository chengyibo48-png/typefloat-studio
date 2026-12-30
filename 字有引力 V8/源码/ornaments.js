// Draw in typographic space (+Y up). Reuse the same die, crescent and
// foil motifs from the moving type on the final, stationary impression.
import {pi,tau} from './loader'
export function toolsFor(g){
 const paint=(c,w)=>{
    if(!w){g.fillStyle=c;g.fill()}
    else{g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 }
 const arc=(x,y,r,c,w=0,a=0,b=tau)=>{
   g.beginPath();g.arc(x,y,Math.max(.01,r),a,b);paint(c,w)
 }
 const oval=(x,y,w,h,c,sw=0,from=0,to=tau)=>{
   g.beginPath();g.ellipse(x,y,Math.max(.01,w),Math.max(.01,h),0,from,to);paint(c,sw)
 }
 const box=(x,y,w,h,r,c,sw=0)=>{
   g.beginPath();g.roundRect(x,y,w,h,r);paint(c,sw)
 }
 const path=(c,w,x,y,...pts)=>{
   g.beginPath();g.moveTo(x,y)
   for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
   paint(c,w)
 }
 const ray=(x,y,r,c,turn=0,aspect=1)=>{
   g.save();g.translate(x,y);g.rotate(turn);g.scale(r,r*aspect)
   g.beginPath();g.moveTo(0,1)
   for(let j=0;j<4;j++){g.quadraticCurveTo(.086,.09,1,0);g.rotate(-pi*.5)}
   paint(c);g.restore()
 }
 const aura=(x,y,r,c,aspect=1)=>{
   if(r<.5)return
   const lens=g.createRadialGradient(0,0,0,0,0,r)
   lens.addColorStop(0,c+'c4');lens.addColorStop(.42,c+'48');lens.addColorStop(1,c+'00')
   g.save();g.translate(x,y);g.scale(1,aspect);g.fillStyle=lens;g.fillRect(-r,-r,r*2,r*2);g.restore()
 }
 const bloom=(x,y,r,angle=0)=>{
   g.save();g.translate(x,y);g.rotate(angle);g.scale(r/10,r/10)
   for(let j=0;j<7;j++){
     g.rotate(tau/7)
     g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-10,9,-1,13,0,9);g.bezierCurveTo(5,13,8,5,0,0)
     paint(j%2?'#e75061':'#b7274d');paint('#ffccb4',.56)
     path('#ffb49e',.59,0,1,1,6)
   }
   arc(0,0,3.6,'#ffb643');arc(-.7,.68,1.7,'#fff5ab');g.restore()
 }
 const leaf=(x,y,r,a,c)=>{
   g.save();g.translate(x,y);g.rotate(a);g.scale(r/10,r/10)
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(7,6,20,1);g.quadraticCurveTo(8,2,0,0);paint(c)
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(6,-3,20,1);g.quadraticCurveTo(10,2,0,0);paint(c)
   g.restore()
 }
 const cross=(x,y,r,c,w)=>{
   arc(x,y,.72*r,c,w);path(c,w,x-r,y,x+r,y);path(c,w,x,y-r,x,y+r)
 }
 const slice=(x,y,r,a)=>{
   g.save();g.translate(x,y);g.rotate(a);g.scale(r/12,r/12)
   arc(0,0,12,'#15816e');arc(0,0,10.7,'#fcffcb')
   for(let i=0;i<8;i++){
     g.rotate(tau/8)
     g.beginPath();g.moveTo(1,.4);g.arc(0,0,9,.075,.699);g.closePath()
     paint(i%2?'#ffd23b':'#95cf46')
   }
   arc(0,0,1.8,'#ffffeb');g.restore()
 }
 return {g,paint,box,arc,oval,path,ray,aura,bloom,leaf,cross,slice}
}

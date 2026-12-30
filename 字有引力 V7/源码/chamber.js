import * as T from 'three'
import {hash,aquarium} from './glass'
import {V,E,mix,pi,tau,sat,clamp} from './loader'
import {letterSet,parseMessage} from './letters'
// Convex inner glass in the model XY plane. Use actual mesh support lines rather than a rectangular clamp.
function border(w){
 const lines=[]
 const a=w.outline
 for(let i=0;i<a.length;i++){
   let u=a[i],v=a[(i+1)%a.length],dx=v[0]-u[0],dy=v[1]-u[1],len=Math.hypot(dx,dy)
   if(len<.00001)continue
   const nx=-dy/len,ny=dx/len
   const d=(u[0]-w.x)*nx+(u[1]-w.y)*ny
   if(d>-.01)continue
   if(lines.length&&Math.abs(lines.at(-1).nx-nx)+Math.abs(lines.at(-1).ny-ny)<.007)continue
   lines.push({nx,ny,d})
 }
 return lines
}
function seeds(n,w,walls,i,serial){
 const sq=w.w*w.h*(w.shape==='arch'?.65:w.shape==='oval'?.77:1)
 const span=Math.min(Math.sqrt(sq/Math.max(1,n)*.69),w.h*.632,[.644,1.038,.64,.638,.89,.735][i])
 const random=Math.random
 const allowed=(x,y,r)=>walls.every(({nx,ny,d})=>x*nx+y*ny-d>r)
 let rooms=[],s=span
 const air=n<9?.66:.59
 for(let j=0;j<44;j++){
   rooms=[]
   const dx=s*1.148,dy=s*1.124,rows=Math.max(1,Math.floor(w.h/dy))
   const cols=Math.max(1,Math.floor(w.w/dx))
   for(let r=0;r<rows;r++){
     const y=(.5*(rows-1)-r)*dy+(w.shape==='arch'?-.099*w.h:0)
     let line=[]
     for(let c=0;c<cols;c++){
       const x=(c-.5*(cols-1))*dx
       if(allowed(x,y,s*air))line.push([x,y])
     }
     if(line.length)rooms.push(line)
   }
   if(rooms.flat().length>=n)break
   s*=.954
 }
 // Allocate evenly between available rows, then bias each row away from the walls.
 if(rooms.flat().length<n){rooms=[Array.from({length:n},()=>[0,0])];s=span*.62}
 let points=[]
 if(n<6&&i!==2){
   const rowW=Math.min(s*1.355*n,w.w*.878)
   s=Math.min(s,rowW/n*.862)
   for(let a=0;a<n;a++){
     const x=(a+.5-n*.5)*rowW/n
     let y=(random()-.5)*Math.min(s*.51,w.h*.25)+(w.shape==='arch'?-.057*w.h:0)
     if(!allowed(x,y,s*.593))y=0
     points.push([x,y])
   }
 }else{
   let num=0,done=0,bags=rooms.flat().length
   for(let line of rooms){
     done+=line.length;const count=Math.round(done/bags*n)-num;num+=count
     for(let j=0;j<count;j++){
       const x=(j-(count-1)*.5)*s*1.148
       points.push([x+(random()-.5)*s*.106,line[0][1]+(random()-.5)*s*.106])
     }
   }
   if(i===1&&n>8||n>13){
     for(let j=points.length-1;j>0;j--){let k=Math.floor(random()*(j+1));[points[k],points[j]]=[points[j],points[k]]}
   }
 }
 return {s,points}
}
const step=1/120
export function chamber(m){
 const {i,skin,body}=m,p=i*2+skin,well=m.info.well
 const walls=border(well),glass=aquarium(m)
 let set,serial=0,state=[],time=0,buffer=0,lean=0,flowX=0,flowY=0,speed=0,level=0,phase=0,n=0,loadedAt=-1e6,born=0
 function clear(){set?.dispose();set=null;state=[];n=0}
 function fill(sentence,now,duration=0,loadDelay=0){
   clear()
   loadedAt=now;born=duration
   if(!sentence)return
   const tokens=parseMessage(sentence)
   n=tokens.length
   if(!n)return
   const {s,points}=seeds(n,well,walls,i,serial++)
   set=letterSet(tokens,p,1)
   body.add(set.group)
   state=set.units.map((q,j)=>{
     const [a,b]=points[j],r=Math.random()*tau
     const size=s*(i===1?clamp(1-b/well.h*.25,.84,1.09):1)*(n>30?.978:1)
     const wait=loadDelay?duration*(.48+.428*(j/Math.max(1,n-1))):0
     return {a,b,x:a,y:b,bx:a,by:b,z:hash(r)-.5,vx:0,vy:0,r,s:size,
        t:0,omega:0,off:false,q,arrive:now+wait,radius:size*(tokens[j].mark?.39:.538),born:duration?duration*.09:0,
        bend:hash(r+14)-.5,token:tokens[j].c,index:j}
   })
 }
 function swing(dx,dy){
   // Drag impulse relative to the toy. The camera itself has no inertial control.
   flowX=clamp(flowX-dx*15,-1.7,1.7);flowY=clamp(flowY+dy*21,-1.3,1.3)
   speed=Math.min(1,speed+Math.hypot(dx,dy)*3.6)
 }
 function impact(k,power=1){
   phase=0;level=power
   for(const q of state){
     const dist=(q.x/well.w+.5)
     q.vx-=power*[.8,.61,.49,.24,.54,1.29][i]*q.s*(1-dist*.53)
     q.vy+=power*[.26,.89,.1,.05,k%2?.67:-.64,.22][i]*q.s*Math.cos(q.r)
     q.omega+=power*q.bend*1.42
   }
 }
 function advance(reduced,tilt){
   time+=step;phase+=step
   const k=n>26?.38:n>12?.54:1
   lean+=((tilt+flowX*.18)-lean)*step*5.6
   speed*=Math.exp(-step*3.71)
   function confine(q){
     for(const {nx,ny,d} of walls){
       const pen=q.radius-(q.x*nx+q.y*ny-d)
       if(pen<=0)continue
       q.x+=pen*nx;q.y+=pen*ny
       const approach=nx*q.vx+ny*q.vy
       // A soft polymer bumper loses energy on contact. Keeping restitution
       // below one prevents the glyphs from gaining energy at the glass wall.
       if(approach<0){q.vx-=approach*nx*.76;q.vy-=approach*ny*.76;q.omega+=approach*.24}
     }
   }
   for(const q of state){
     if(q.off)continue
     q.bx=q.x;q.by=q.y
     const t=time*(.84+hash(q.r)*.33),a=Math.sin(t+q.r),b=Math.cos(t*1.292+q.r),c=Math.sin(t*1.837+q.r)
     const width=q.a/well.w,beat=level*Math.sin(phase*22-3*width)*Math.exp(-phase*6.8)
     const amp=q.s*k*(reduced?.11:1)*(skin?[.76,1.15,.71,.81,1.14,.92][i]:1)
     let dx,dy
     switch(i){
       case 0:dx=.215*a;dy=.255*b+.103*c;break
       case 1:dx=.28*Math.sin(t*1.08+q.r)+.29*b;dy=.385*c+.162*b+width*lean*.82+Math.sin(t*2.012-width*7)*.157;break
       case 2:dx=.198*a+.201*beat;dy=.059*b;break
       case 3:dx=.184*a;dy=.131*Math.cos(t*.641+q.r);break
       case 4:dx=width*b*.59+.064*a;dy=b*.26+beat*.179;break
       default:dx=.18*a+beat*.418;dy=.199*Math.sin(t*2.16+q.a*1.62)+.123*c
     }
     const damp=[6.1,6.76,7.2,5.31,5.58,5.97][i],stiff=[24,23,38,17,21,29][i]
     q.vx+=((q.a+amp*dx-q.x)*stiff-q.vx*damp+flowX*amp*34)*step
     q.vy+=((q.b+amp*dy-q.y)*stiff-q.vy*damp+flowY*amp*(i===2?5:32))*step
     q.x+=q.vx*step;q.y+=q.vy*step
     q.omega+=((-.48*q.vx+.263*q.vy-q.t)*25-q.omega*7.36)*step
     q.t=clamp(q.t+q.omega*step,-.43,.43)
     confine(q)
   }
   for(let loop=0;loop<2;loop++)for(let j=0;j<state.length;j++){
     const a=state[j];if(a.off)continue
     for(let k=0;k<j;k++){
       const b=state[k];if(b.off)continue
       const x=b.x-a.x,y=b.y-a.y,r=b.radius+a.radius
       if(Math.abs(x)>=r||Math.abs(y)>=r)continue
       const d=Math.max(1e-6,Math.hypot(x,y));if(d>=r)continue
       const nx=x/d,ny=y/d,h=(r-d)*.499
       a.x-=nx*h;a.y-=ny*h;b.x+=nx*h;b.y+=ny*h
       const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny
       if(v>=0)continue
       const bump=.5*v*(i===2?1.08:.92)
       a.vx+=nx*bump;a.vy+=ny*bump;b.vx-=nx*bump;b.vy-=ny*bump
     }
     confine(a)
   }
   flowX*=Math.exp(-step*8.1);flowY*=Math.exp(-step*7.1)
 }
 function update(now,dt,remain,tilt,minimal,mobile){
   buffer+=Math.min(dt,.05)
   for(let j=0;buffer>=step&&j<6;j++){advance(minimal,clamp(tilt,-.55,.55));buffer-=step}
   const u=sat(buffer/step)
   glass(now,n,remain,lean,speed,level*Math.exp(-phase*7),mobile)
   if(!set)return
   for(const e of state){
     const q=e.q.mesh
     q.visible=!e.off&&now>=e.arrive
     if(!q.visible)continue
     const b=e.born?E((now-e.arrive)/e.born):1
     const feed=e.feed||0,sgn=e.index%2?1:-1
     const x=mix(e.bx,e.x,u),y=mix(e.by,e.y,u)
     const ex=Math.max(.1,well.w*.5-.155)
     const sx=mix(mix(ex*.78,x,b),-ex,E(feed)),sy=mix(mix(-well.h*.27,y,b),i===4?-sgn*.19:0,E(feed))
     q.position.set(well.x+sx,well.y+sy,well.z+.017+e.z*.036)
     q.scale.setScalar(e.s*(.18+.82*b)*(1-feed*.79))
     const slow=Math.sin(time*1.03+e.r)
     const level=(minimal?.047:n>25?.144:i===2?.117:.192)
     const twist=(n<14?.167:.073)
     q.rotation.set(twist*Math.cos(time*1.4+e.r)*.47,twist*slow*.53,level*slow*(i===2?.36:.76)+(minimal?0:e.t*.5+(1-b)*sgn*.56))
   }
   set.sync()
 }
 return {fill,clear,swing,impact,update,assembly:()=>set?.group,
    feed(j,v){if(state[j])state[j].feed=sat(v)},
    exit(j){if(state[j]){state[j].off=true;state[j].q.mesh.visible=false}},
    count:()=>state.filter(q=>!q.off).length,
    status:()=>state.filter(q=>!q.off).map(q=>({id:q.index,c:q.token,x:q.x,y:q.y,r:q.radius,visible:q.q.mesh.visible}))
 }
}

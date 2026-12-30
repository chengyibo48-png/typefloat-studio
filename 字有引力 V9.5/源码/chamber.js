import * as T from 'three'
import {hash,aquarium} from './glass'
import {V,E,mix,pi,tau,sat,clamp} from './loader'
import {letterSet,parseMessage} from './letters'
import {supports,berths,clearance,randomStream,bump,separate} from './float-space'
const step=1/120
export function chamber(m){
 const {i,skin,body}=m,p=i*2+skin,well=m.info.well
 const walls=supports(well,[.023,.056,.024,.021,.068,.043][i]),glass=aquarium(m)
 // The pointer, the upper lime and the rounded corners are physical
 // intrusions, not part of the free rectangular letter area.
 if(i===5)walls.push({x:0,y:1,d:-well.h*.5+.169})
 if(p===2)walls.push({x:.464,y:-.88582,d:-well.h*.566})
 let set,serial=0,state=[],time=0,buffer=0,lean=0,flowX=0,flowY=0,speed=0,level=0,phase=0,n=0,loadedAt=-1e6,born=0
 function clear(){set?.dispose();set=null;state=[];n=0;flowX=flowY=level=buffer=0}
 function fill(sentence,now,duration=0,loadDelay=0){
   clear()
   loadedAt=now;born=duration
   if(!sentence)return
   const tokens=parseMessage(sentence)
   n=tokens.length
   if(!n)return
   const rnd=randomStream(sentence,p,serial++)
   const {s,points}=berths(n,well,walls,i,rnd)
   set=letterSet(tokens,p,1)
   body.add(set.group)
   state=set.units.map((q,j)=>{
     const [a,b]=points[j],r=rnd()*tau
     const size=Math.min(s*(i===1?clamp(1-b/well.h*.192,.91,1.043):1)*(n>24?.96:1),clearance(walls,a,b)/.659)
     const reach=Math.max(0,duration-loadDelay),wait=loadDelay?loadDelay+reach*.66*(j/Math.max(1,n-1)):0
     const radius=size*(tokens[j].mark?.448:.562)
     return {a,b,x:a,y:b,bx:a,by:b,z:hash(r)-.5,vx:0,vy:0,r,s:size,
        t:0,omega:0,off:false,q,arrive:now+wait,radius,mass:radius*radius,born:duration?reach*.304:0,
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
   const k=n>26?.511:n>12?.687:1
   lean+=((tilt+flowX*.18)-lean)*step*5.6
   speed*=Math.exp(-step*3.71)
   const bounce=[.156,.24,.106,.12,.193,.18][i]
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
     q.vx+=((q.a+amp*(dx+lean*[.53,.815,.395,.282,.63,.507][i])-q.x)*stiff-q.vx*damp+flowX*amp*34)*step
     q.vy+=((q.b+amp*dy-q.y)*stiff-q.vy*damp+flowY*amp*(i===2?5:32))*step
     q.x+=q.vx*step;q.y+=q.vy*step
     q.omega+=((-.48*q.vx+.263*q.vy-q.t)*25-q.omega*7.36)*step
     q.t=clamp(q.t+q.omega*step,-.43,.43)
     bump(q,walls,bounce)
   }
   // Correct both bodies after the last contact. Position pairs are displaced
   // in inverse proportion to their masses, leaving their centre of mass fixed.
   for(let loop=0;loop<4;loop++){
     let touched=false
     for(let j=1;j<state.length;j++){
       const a=state[j];if(a.off)continue
       for(let k=0;k<j;k++){
         const b=state[k];if(b.off)continue
         if(separate(a,b,bounce*.795))touched=true
       }
     }
     if(!touched)break
     for(const q of state)if(!q.off)bump(q,walls,bounce)
   }
   flowX*=Math.exp(-step*8.1);flowY*=Math.exp(-step*7.1)
 }
 function update(now,dt,remain,tilt,minimal,mobile){
   buffer+=Math.min(dt,.075)
   for(let j=0;buffer>=step&&j<10;j++){advance(minimal,clamp(tilt,-.55,.55));buffer-=step}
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
     const t=E(feed),h=well.h,w=well.w
     // Both paths are convex combinations of points inside the actual
     // silhouette. The next glyph rises towards the glass on a short arc.
     const sx=mix(mix(w*.349,x,b),-w*.388,t)
     const sy=mix(mix(-h*.215,y,b),(well.shape==='arch'?-.109:0)*h-(i===4?sgn*.126:0),t)
     const arc=t*(1-t)*4
     q.position.set(well.x+sx,well.y+sy,well.z+.018+e.z*.031+arc*.056)
     const display=e.s*(.15+.85*b)*(1-.772*t)
     const corner=.569+.063*Math.abs(Math.sin(e.t+e.r+time*.217))+.064*Math.abs(e.t)
     q.scale.setScalar(Math.max(0,Math.min(display,clearance(walls,sx,sy)/corner)))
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
    status:()=>state.filter(q=>!q.off).map(q=>({id:q.index,c:q.token,x:q.x,y:q.y,r:q.radius,visible:q.q.mesh.visible,showX:q.q.mesh.position.x-well.x,showY:q.q.mesh.position.y-well.y,s:q.q.mesh.scale.x,t:q.q.mesh.rotation.z}))
 }
}

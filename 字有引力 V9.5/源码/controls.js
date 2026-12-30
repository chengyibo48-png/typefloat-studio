import * as T from 'three'
import {$,clamp} from './loader'
export function controls(p){
 const stage=$('stage'),hover=$('hover')
 let press=null,pinch=null,keyHeld=false,tt=0
 const fingers=new Map()
 const ray=new T.Raycaster(),ndc=new T.Vector2()
 ray.layers.set(3)
 function hit(x,y,touch=false){
   const m=p.model(),r=stage.getBoundingClientRect()
   ndc.set((x-r.left)*2/r.width-1,1-(y-r.top)*2/r.height)
   ray.setFromCamera(ndc,p.camera)
   const ids=ray.intersectObjects(m.pick.children,false)
   // Several models have a tapered rear. Keep the two physical controls
   // distinct even where the silhouettes overlap in perspective.
   if(!p.back()){
      const d=p.spot('dial'),a=p.spot('sound')
      const da=Math.hypot(x-a.x,y-a.y),dd=Math.hypot(x-d.x,y-d.y)
      const near=touch?18:11
      if(Math.min(da,dd)<near)return da<dd?'sound':'dial'
   }
   for(const t of ids){
     let key=t.object.userData.hit
     if((key==='sound'&&p.back())||(key==='tank'&&p.back())||(key==='story'&&!p.back()))continue
     return key
   }
   let best=touch?30:22,near=''
   for(let key of ['trigger','grip','dial',p.back()?'story':'tank',...(p.back()?[]:['sound'])]){
     if(p.back()&&key==='tank')continue
     for(let point of [p.spot(key)]){const d=Math.hypot(x-point.x,y-point.y)
       if(d<=best){best=d;near=key}}
   }
   return near
 }
 function cancel(){
   fingers.clear();press=pinch=null;keyHeld=false;p.down(false);hover.hidden=true;stage.style.cursor='grab'
 }
 function point(e){return {x:e.clientX,y:e.clientY}}
 function pair(){
   const [a,b]=fingers.values()
   return {span:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}
 }
 function control(e){
   return ({readText:'print',soundGun:'sound',loadTip:'grip',shootTip:'trigger'})[e.target.closest('button')?.id]
 }
 function over(e){
   if(e.pointerType==='touch'||p.blocked()||fingers.size){hover.hidden=true;return}
   const key=control(e)||hit(e.clientX,e.clientY)
   stage.style.cursor=key==='print'?'zoom-in':key?'pointer':'grab'
   hover.hidden=!key
   if(!key)return
   const m=p.model()
   hover.textContent={print:'轻点看字卡 · 拖动旋转',sound:$('soundGun').getAttribute('aria-label'),grip:'装入文字',trigger:'扣扳机 · 发一句',tank:'轻触字仓',story:'轻点 · '+p.secret(),dial:['转动邮戳','点尾鳍','拨动纸卷','转动拨盘','轻点扇扣','旋转调谐盘'][m.i]+' · 选择枪械'}[key]
   hover.style.left=clamp(e.clientX+14,7,innerWidth-hover.offsetWidth-10)+'px'
   hover.style.top=clamp(e.clientY+20,10,innerHeight-55)+'px'
 }
 stage.addEventListener('pointerdown',e=>{
   if(e.button!==0||p.blocked()||(e.target.closest('button')&&!control(e)))return
   stage.focus({preventScroll:true});hover.hidden=true
   stage.setPointerCapture(e.pointerId)
   fingers.set(e.pointerId,point(e))
   if(fingers.size>1){pinch=pair();press=null;p.down(false);p.still();return}
   const v=point(e),touch=e.pointerType==='touch',key=control(e)||hit(v.x,v.y,touch)
   press={id:e.pointerId,v,prev:v,touch,key,start:p.time(),drag:false,held:false}
   if(key==='trigger')p.down(true)
   p.hints(false);stage.style.cursor='grabbing'
 })
 stage.addEventListener('pointermove',e=>{
   if(!fingers.has(e.pointerId)){over(e);return}
   const v=point(e);fingers.set(e.pointerId,v)
   if(fingers.size>1&&pinch!=null){
     const z=pair()
     if(pinch.span>6&&z.span>6)p.zoom(z.span/pinch.span,true,z,pinch)
     pinch=z;return
   }
   if(!press||press.id!==e.pointerId)return
   const a=press
   if(!a.drag&&Math.hypot(v.x-a.v.x,v.y-a.v.y)>=(a.touch?9:6)){
     a.drag=true;p.down(false);a.prev=a.v
   }
   if(a.drag){
     // A toy-like object benefits from a slower, damped hand scale. The old
     // values made a short mouse movement spin the whole mechanism too far.
     const rate=a.touch?.00172:.00112
     const dx=v.x-a.prev.x,dy=v.y-a.prev.y
     p.rotate(dx*rate,dy*rate)
     a.prev=v
   }
 })
 stage.addEventListener('pointerup',e=>{
   if(!fingers.has(e.pointerId))return
   fingers.delete(e.pointerId)
   if(!fingers.size){pinch=null;stage.style.cursor='grab'}
   else if(fingers.size>=2)pinch=pair()
   if(!press||press.id!==e.pointerId)return
   const a=press;press=null;p.down(false);stage.style.cursor='grab'
   if(a.drag){p.still();return}
   if(a.held||Math.hypot(e.clientX-a.v.x,e.clientY-a.v.y)>=(a.touch?9:6))return
   if(a.key&&!p.blocked())p.tap(a.key)
 })
 // All actions on the stage have been dispatched on pointerup. On a phone
 // the subsequent compatibility click otherwise lands on the newly opened
 // modal at the finger position and can select a completely different skin.
 stage.addEventListener('touchend',e=>{
    if(e.cancelable)e.preventDefault()
 },{passive:false})
 stage.addEventListener('pointerleave',()=>hover.hidden=true)
 stage.addEventListener('pointercancel',cancel)
 stage.addEventListener('lostpointercapture',e=>{if(fingers.has(e.pointerId))cancel()})
 stage.addEventListener('wheel',e=>{if(!p.blocked()){e.preventDefault();hover.hidden=true;if(e.deltaY)p.zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1),-165,165)*.0011),false,point(e))}},{passive:false})
 window.addEventListener('blur',cancel)
 document.addEventListener('visibilitychange',cancel)
 document.addEventListener('keydown',e=>{
   if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||p.blocked()||e.target.matches('input,textarea'))return
   const k=e.key.toLowerCase()
   if(e.target.closest('button')&&(e.code==='Space'||k==='enter'))return
   if(e.code==='Space'){
     e.preventDefault();if(e.repeat||keyHeld)return
     keyHeld=true;tt=p.time();p.down(true);return
   }
   if(k.startsWith('arrow')){
     e.preventDefault();p.rotate(k==='arrowleft'?.072:k==='arrowright'?-.072:0,k==='arrowup'?.058:k==='arrowdown'?-.058:0);p.still();return
   }
   if(k==='+'||k==='='||k==='-'){e.preventDefault();p.zoom(k==='-'?.9:1.1);return}
   if(e.repeat)return
   if(k==='p')p.read()
   if(k==='e'){e.preventDefault();p.tap('grip');return}
   if(k==='f')p.tap(p.back()?'story':'tank')
   if(k==='b')p.flip()
   if(k==='c')p.tap('dial')
   if(k==='m'){p.tap('sound');return}
   if(k==='0'||k==='r')p.reset()
   if(k==='?')p.help()
   if(/^[1-6]$/.test(k))p.select(+k-1)
 })
 document.addEventListener('keyup',e=>{
   if(!keyHeld||e.code!=='Space')return
   const launch=keyHeld===true
   keyHeld=false;p.down(false)
   if(launch)p.tap('trigger')
 })
 function clock(now){
    if(press&&!press.drag&&!press.held&&press.key==='trigger'&&now-press.start>=510){
      press.held=true;p.hold()
    }
    if(keyHeld===true&&now-tt>=510){keyHeld='hold';p.hold()}
 }
 return {clock,cancel,hit}
}

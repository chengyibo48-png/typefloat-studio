// Single-frame finish. Keep time, CSS framing and the projection unchanged.
// No history buffer: a drifting glyph/needle is drawn at its current pose.
export const polish={value:0}
export function inspection(renderer,stage,fixed){
 let base=1,still=1,last=0,down=new Set(),changed=true
 let previous=[],cool=0,phase='motion',manualDpi=0,slow=0,limited=false,lastFrame=0
 function interrupt(){changed=true}
 for(const type of ['wheel','keydown','contextmenu','resize'])addEventListener(type,interrupt,{capture:true,passive:true})
 stage.addEventListener('pointerdown',e=>{down.add(e.pointerId);interrupt()},{capture:true,passive:true})
 for(const type of ['pointerup','pointercancel','lostpointercapture'])addEventListener(type,e=>{down.delete(e.pointerId);interrupt()},{capture:true,passive:true})
 addEventListener('blur',()=>{down.clear();interrupt()})
 function size(w,h,dpr){
    base=dpr;manualDpi=0
    const pixels=w*h,small=Math.min(w,h)<565
    still=fixed?base:Math.max(base,Math.min(small?2.15:2.24,base*1.53,Math.sqrt((small?2400000:4350000)/pixels)))
    interrupt()
 }
 function frame(now,w,h,pose,moving){
   const moved=pose.some((v,i)=>previous[i]===undefined||Math.abs(previous[i]-v)>(i>=3?.075:.00012))
   previous=pose
   const busy=changed||moving||moved||down.size
   if(busy){last=now;changed=false}
   const elapsed=now-last
   const t=Math.min(1,Math.max(0,(elapsed-308)/194))
   if(!fixed&&phase==='detail'&&!busy&&now-lastFrame<240){
      slow=now-lastFrame>103?slow+1:Math.max(0,slow-1)
      if(slow>=5){limited=true;cool=now+15000;slow=0}
   }else slow=0
   if(now>cool&&busy)limited=false
   lastFrame=now
   polish.value=t*t*(3-2*t)
   phase=t===1?'detail':t>0?'refining':'motion'
   const target=manualDpi||((t>0&&!limited)?still:base)
   if(renderer.getPixelRatio()!==target)renderer.setDrawingBufferSize(w,h,target)
 }
 return {size,frame,custom:d=>{manualDpi=d},report:()=>({phase,base,still,factor:polish.value,limited})}
}

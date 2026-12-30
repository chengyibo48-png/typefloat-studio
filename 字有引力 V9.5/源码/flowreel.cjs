// Record an interaction-only, silent loop. Source frames come from the real
// controller, shader, movable pivots and depth-tested wake in the offline page.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run}=require('./lab.cjs'),{film}=require('./paths.cjs'),series=require('./series.json')
const fps=30,block=84,release=66,dt=1000/fps,output=[1136,848]
const dir=path.join(film,'flow')
const css=`
*{animation:none!important;transition:none!important;cursor:none!important;caret-color:transparent!important}
body>header,body>aside,#clues,#notice,#hover,#pour{visibility:hidden!important}
body>footer{z-index:12;bottom:30px;left:38px;right:38px;color:var(--nav);text-shadow:0 1px 6px #ffffffe6}
body.dark>footer{color:#fffbea;text-shadow:0 1px 6px #001c34e6}
#edition{font-size:14px;letter-spacing:.12em}
#flowName{display:flex;align-items:center;gap:14px;font-size:18px;font-weight:700;letter-spacing:.11em}
#flowName i{height:1px;width:25px;background:currentColor;opacity:.7}
#flowName b{font:700 15px/1.45 Consolas,monospace;letter-spacing:.11em}
`
run(async({p,go,use,errors,requests})=>{
 fs.mkdirSync(dir,{recursive:true})
 await p.setViewportSize({width:output[0],height:output[1]})
 await p.emulateMedia({reducedMotion:'no-preference'})
 await go('&dpi=1.38&model=0&skin=0')
 await p.addStyleTag({content:css})
 await p.evaluate(async()=>{
   const tag=document.createElement('div')
   tag.id='flowName'
   tag.innerHTML='<b></b><i></i><span></span>'
   document.querySelector('body>footer').append(tag)
   await document.fonts.ready
 })
 const times=[]
 for(let id=0;id<12;id++){
   const i=id>>1,k=id%2,offset=id*block,code='0'+(i+1)+'AB'[k],name=series[i].skins[k].name
   await use(i,k)
   await p.keyboard.press('0')
   const base=await p.evaluate(([code,name,dt])=>{
     const label=document.getElementById('flowName')
     label.firstChild.textContent=code;label.lastChild.textContent=name
     TEST.fill('',1)
     for(let j=0;j<60;j++)TEST.step(dt,j===59)
     TEST.fresh()
     const s=TEST.inspect()
     return {id:s.i*2+s.k,state:s.state,view:s.view,muted:s.muted}
   },[code,name,dt])
   assert.equal(base.id,id);assert.equal(base.state,'empty');assert(base.muted)
   // A continuous elliptical mouse stroke reveals the muzzle, then shows
   // the chamber broadside. The final 18 frames have no pointer movement.
   const radius=[585,558,591,544,580,543][i]
   const startX=305,startY=383,travel=[]
   await p.mouse.move(startX,startY)
   await p.mouse.down()
   for(let f=0;f<block;f++){
     if(f===release)await p.mouse.up()
     if(f>0&&f<release){
       const t=Math.PI*2*f/(release-1),u=(1-Math.cos(t))*.5
       await p.mouse.move(startX+radius*u,startY-u*91+67*Math.sin(t))
     }
     const v=await p.evaluate(ms=>{
       TEST.step(ms)
       const {state,view,orbit,events}=TEST.inspect()
       return {state,yaw:view[0],pitch:view[1],count:orbit.count,energy:orbit.energy,shot:events.some(e=>e.event==='begin')}
     },dt)
     assert.equal(v.state,'empty');assert(!v.shot)
     travel.push(v)
     await p.screenshot({type:'jpeg',quality:96,path:path.join(dir,'shot'+String(offset+f).padStart(4,'0')+'.jpg')})
   }
   const peak=Math.max(...travel.map(v=>v.energy)),motes=Math.max(...travel.map(v=>v.count))
   const yawMin=Math.min(...travel.map(v=>v.yaw)),end=travel.at(-1)
   assert(peak>.25&&motes>0&&base.view[0]-yawMin>.43)
   assert(Math.abs(end.yaw-base.view[0])+Math.abs(end.pitch-base.view[1])<.006)
   assert(travel.slice(release).every(v=>Math.abs(v.yaw-end.yaw)+Math.abs(v.pitch-end.pitch)<1e-5))
   times.push({code,name,offset,release:offset+release,frames:block,yawMin,peak,motes,tail:end.energy})
   console.log(code,name,block,'frames',motes,'motes')
 }
 assert.equal(errors.length+requests.length,0)
 fs.writeFileSync(path.join(dir,'take.json'),JSON.stringify({
   note:'仅展示空仓状态下的拖动检视与松手回摆。静音录制。',fps,len:block*times.length,output,audio:false,times,errors,requests
 },null,1))
}).catch(e=>{console.error(e);process.exitCode=1})

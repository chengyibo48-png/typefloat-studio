// Run node orbitcheck.cjs final in this directory. This drives browser input,
// using the existing QA clock solely to time frames and inspect measurements.
const {run,pickEdition}=require('./lab.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {test}=require('./paths.cjs')
const names=require('./series.json').flatMap(g=>g.skins.map(s=>s.name))
const folder=path.join(test,'orbit92')
fs.mkdirSync(folder,{recursive:true})
const width=1137,height=848,phrase='腐败U会丢决武哦。'
const report={method:'Offline Chrome, mouse drag and keyboard input with fixed-step clock',width,height,phrase,rows:[],passed:false}
const save=()=>fs.writeFileSync(path.join(test,'orbitcheck.json'),JSON.stringify(report,null,1)+'\n')
const round=x=>+x.toFixed(3)
run(async({p,br,go,click,errors,requests})=>{
 report.browser=br.version()
 report.errors=errors
 report.requests=requests
 const shot=name=>p.screenshot({path:path.join(folder,name+'.png'),timeout:30000})
 // Skip intermediate draws during static holds, without skipping physical steps.
 const frame=ms=>p.evaluate(ms=>{
    const steps=Math.ceil(ms/28)
    for(let j=1;j<=steps;j++)TEST.step(ms/steps,j===steps)
    const s=TEST.inspect()
    return {skin:2*s.i+s.k,state:s.state,left:s.remaining,view:s.view,orbit:s.orbit,sent:s.sent,
      begins:s.events.filter(e=>e.event==='begin').length,active:!!document.querySelector('dialog[open]'),
      sky:['sky','foreshore'].map(id=>getComputedStyle(document.getElementById(id)).transform)}
 },ms)
 const clear=s=>assert.equal(s.state,'empty')
 async function loadAndFire(id,code,quiet){
   await p.keyboard.press('e')
   const input=p.locator('#input')
   await input.fill(phrase)
   await p.locator('#ok').click()
   const armed=await frame(1750)
   assert.equal(armed.skin,id)
   assert.equal(armed.left,phrase.length)
   assert.equal(armed.state,'ready')
   await click('trigger')
   const end=await frame(5300)
   clear(end)
   assert.equal(end.begins,armed.begins+1)
   assert.equal(end.sent.map(t=>t.c).join(''),phrase)
   const maxPx=Math.max(...end.sent.map(t=>t.scale)),lines=new Set(end.sent.map(t=>t.row)).size
   const textHeight=Math.max(...end.sent.map(q=>q.y+q.scale/2))-Math.min(...end.sent.map(q=>q.y-q.scale/2))
   assert(end.sent.every(t=>t.scale>0&&t.x>0&&t.x<width&&t.y>0&&t.y<height))
   assert(maxPx<=width*.058&&maxPx>=32&&lines<=3&&textHeight<height*.31,code+' oversized sentence')
   if(!quiet&&id===3)await shot(code+'-text')
   await p.keyboard.press('0')
   return {maxPx:round(maxPx),lines,heightPx:round(textHeight)}
 }
 function sample(s){
   assert(s.orbit,'TEST.inspect() needs orbit telemetry')
   const {x,y,energy,count,phase,viewX,viewY}=s.orbit
   return {yaw:round(s.view[0]),pitch:round(s.view[1]),x:round(x),y:round(y),energy:round(energy),phase:round(phase),count,viewX:round(viewX),viewY:round(viewY)}
 }
 async function drag(id,code,quiet){
   const before=await frame(1800)
   clear(before)
   assert.equal(before.orbit?.p,id)
   assert.equal(before.orbit.reduced,quiet)
   assert.equal(before.orbit.count,0)
   const name=quiet?code+'-quiet':code
   if(id===9&&!quiet)await shot(name+'-before')
   await p.mouse.move(668,385)
   await p.mouse.down()
   let turning,returning
   try{
     for(let j=1;j<=10;j++){
       await p.mouse.move(668-j*25,385-j*6)
       turning=await frame(43)
     }
     for(let j=1;j<=11;j++){
       await p.mouse.move(418+j*25,325+j*7)
       returning=await frame(27)
     }
     await shot(name+'-drag')
   } finally {await p.mouse.up()}
   const tail=await frame(140),after=await frame(3000)
   if(id===9&&!quiet)await shot(name+'-rest')
   for(const s of [turning,returning,tail,after]){
      clear(s);assert.equal(s.left,0);assert.equal(s.skin,id);assert(!s.active)
      assert.equal(s.begins,before.begins,'drag fired the trigger')
   }
   assert(Math.abs(before.view[0]-turning.view[0])>.11)
   assert(Math.abs(before.view[1]-turning.view[1])>.025)
   assert(Math.abs(returning.view[0]-before.view[0])<.08)
   assert(Math.abs(after.view[0]-returning.view[0])+Math.abs(after.view[1]-returning.view[1])<1e-5,'camera drift after release')
   if(quiet){
     for(const s of [turning,returning,tail,after]){
        assert.equal(s.orbit.count,0);assert.equal(s.orbit.energy,0);assert.deepEqual(s.sky,before.sky)
     }
   }else{
     for(const s of [turning,returning]){
       assert(s.orbit.count>0&&s.orbit.energy>.15,code+' no orbit wake')
       assert.notDeepEqual(s.sky,before.sky,code+' missing parallax')
     }
     assert(turning.orbit.x<0&&returning.orbit.x>0,code+' missing directional response')
     assert(tail.orbit.energy<returning.orbit.energy&&tail.orbit.count>0,code+' inertial decay')
   }
   assert.equal(after.orbit.count,0)
   assert(after.orbit.energy<.01)
   return {before:sample(before),turning:sample(turning),returning:sample(returning),tail:sample(tail),after:sample(after)}
 }
 p.setDefaultTimeout(10000)
 await p.setViewportSize({width,height})
 await p.emulateMedia({reducedMotion:'no-preference'})
 await go('&model=0&skin=0&dpi=1')
 await frame(1200)
 for(let id=0;id<12;id++){
   const code='0'+(1+(id>>1))+'AB'[id%2]
   if(id){
     await p.keyboard.press('c')
     await pickEdition(p,id)
     await frame(1700)
   }
   const text=await loadAndFire(id,code,false)
   const motion=await drag(id,code,false)
   report.rows.push({id,code,name:names[id],text,motion,pass:true})
   save()
   console.log(code,names[id],text.maxPx+'px',text.lines+' rows',motion.returning.count+' motes',motion.after.count+' at rest')
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await go('&model=4&skin=1&dpi=1')
 await frame(1200)
 report.reduced={id:9,text:await loadAndFire(9,'05B',true),motion:await drag(9,'05B',true)}
 assert.equal(errors.length+requests.length,0)
 report.passed=true;save()
 console.log('Passed all 12 empty-chamber orbits, 9-character text, reduced motion and camera stop.')
}).catch(e=>{report.failure=String(e.stack||e);report.passed=false;save();console.error(e);process.exitCode=1})

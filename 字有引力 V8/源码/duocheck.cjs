// Check media clocks and seeking on a normal gallery visit.
const fs=require('fs'),path=require('path'),{run,show}=require('./lab.cjs'),assert=require('node:assert/strict'),{test}=require('./paths.cjs')
run(async({p,snap,errors,requests,base})=>{
 p.setDefaultTimeout(8000)
 await p.addInitScript(()=>{
   window.slots=[]
   const orig=document.createElement.bind(document)
   document.createElement=(tag,...rest)=>{
     const n=orig(tag,...rest)
     if(tag==='video')slots.push(n)
     return n
   }
 })
 await p.goto(new URL('图鉴.html',base).href)
 await p.waitForTimeout(450)
 await snap('labgallery')
 await p.click('#lab')
 const checked=[]
 for(let t=0;t<6;t++){
   const i=(t+1)%6
   if(t>0)await p.click('#nextpair')
   await p.waitForFunction(()=>+document.querySelector('#scrub').value>=24)
   if(t===0){
     await p.click('#playboth')
     await p.waitForFunction(()=>slots.every(s=>s.paused&&!s.seeking))
     await p.click('#heara')
     assert.deepEqual(await p.evaluate(()=>slots.map(s=>s.muted)),[false,true])
     await p.click('#hearb')
     assert.deepEqual(await p.evaluate(()=>slots.map(s=>s.muted)),[true,false])
     await p.click('#muteab')
     assert(await p.evaluate(()=>slots.every(s=>s.muted)))
     await p.click('#rate')
     await p.click('#playboth')
     await p.waitForFunction(()=>+document.querySelector('#scrub').value>=31)
   }
   await p.evaluate(()=>{const r=document.getElementById('scrub');r.value=40;r.dispatchEvent(new Event('input'))})
   await p.waitForFunction(()=>slots.every(s=>s.paused&&!s.seeking))
   const rows=await p.evaluate(()=>[slots.map(s=>Math.floor(s.currentTime*30)),Array.from(document.querySelectorAll('.notch')).map(el=>el.querySelectorAll('.fired').length),document.querySelector('#pairtitle').textContent])
   assert.deepEqual(rows[0],[i*216+40,i*216+148])
   await p.click('#nextframe');await p.waitForFunction(()=>slots.every(s=>!s.seeking))
   assert.deepEqual(await p.evaluate(()=>slots.map(s=>Math.floor(s.currentTime*30))),rows[0].map(k=>k+1))
   await p.click('#prevframe');await p.waitForFunction(()=>slots.every(s=>!s.seeking))
   if(t===0||t===2||t===3)await snap('dual'+i)
   checked.push(rows);show(rows)
 }
 await p.click('#playboth')
 await p.waitForFunction(()=>document.querySelector('#playboth').innerText==='重播')
 await p.click('#playboth')
 await p.waitForFunction(()=>+document.querySelector('#scrub').value<20)
 for(let w of [840,680,550,390,350,320]){
    await p.setViewportSize({width:w,height:844})
    const gaps=await p.locator('#pairing').evaluate(b=>b.scrollWidth-b.clientWidth)
    assert.equal(gaps,0)
    if(w===390)await snap('duophone')
 }
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>slots.every(s=>s.paused))
 await p.setViewportSize({width:390,height:844})
 await snap('labmobile')
 await p.click('#lab');await p.waitForFunction(()=>+document.querySelector('#scrub').value>=20)
 await p.click('#closepair')
 assert(!errors.length&&!requests.length)
 fs.writeFileSync(path.join(test,'duocheck.json'),JSON.stringify({checked,replay:true,muting:true,errors,requests},null,2))
}).catch(e=>{console.error(e);process.exitCode=1})

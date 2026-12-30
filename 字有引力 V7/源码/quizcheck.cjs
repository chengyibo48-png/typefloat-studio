// Functional checks only. A scripted run is not an identification test.
const assert=require('assert/strict'),{run,show}=require('./lab.cjs'),fs=require('fs'),path=require('path'),{test}=require('./paths.cjs')
run(async({base,p,snap,errors,requests})=>{
 p.setDefaultTimeout(6000)
 await p.goto(new URL('辨认挑战.html',base).href)
 await snap('quizhome')
 const report={method:'Automated media/navigation check only. No human recognition results.',widths:[],images:0,silent:0,sounds:0}
 for(let width of [1158,818,612,420,390,360,320]){
   await p.setViewportSize({width,height:844})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   report.widths.push(width)
   if(width===390)await snap('quizmobile')
 }
 await p.click('#start')
 const actual=await p.evaluate(()=>deck)
 for(let j=0;j<3;j++)assert.equal(new Set(actual.slice(j*6,j*6+6).map(x=>x>>1)).size,6)
 for(let j=0;j<18;j++){
   const at=actual[j],key=at>>1
   assert.equal(await p.evaluate(()=>turn),j)
   assert(await p.isDisabled('#next'))
   const w=j%2?390:1158
   await p.setViewportSize({width:w,height:844})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
   if(j<6){
      assert.deepEqual(await p.locator('#s').evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight]}),[128,94])
      if(j===0)await snap('quizmask')
      report.images++
   }else if(j<12){
      await p.waitForFunction(()=>video.muted&&!video.paused&&video.readyState>1&&video.currentTime>deck[turn]*3.6+.25&&video.currentTime<deck[turn]*3.6+3.6)
      if(j===6){
        await p.click('#replay')
        await p.waitForFunction(()=>video.currentTime>deck[turn]*3.6+1.12)
        await snap('quizmotion')
        await p.waitForFunction(()=>video.paused)
        const end=await p.evaluate(()=>video.currentTime-deck[turn]*3.6)
        assert(end<3.65&&end>3.48)
      }
      if(j===7)await snap('quizmotionMobile')
      report.silent++
   }else{
      await p.waitForFunction(()=>!sound.paused&&sound.currentTime>.12)
      const matches=await p.evaluate(()=>video.paused&&sound.volume===samples[deck[turn]].gain&&Math.abs(sound.duration-4.36)<.001)
      assert(matches)
      if(j===12){await snap('quizloop');await p.click('#replay');await p.waitForFunction(()=>!sound.paused&&sound.currentTime>.11)}
      report.sounds++
   }
   if(j===13){await p.click('#skip');continue}
   const answer=(key+(j%4===3?1:0))%6
   if(j%3===2){await p.keyboard.press(String(answer+1));await p.keyboard.press('Enter')}
   else{await p.locator('#options button').nth(answer).click();await p.click('#next')}
 }
 const dl=p.waitForEvent('download')
 await p.click('#save')
 const file=await dl
 const resp=JSON.parse(fs.readFileSync(await file.path(),'utf8'))
 assert.deepEqual(Object.values(resp.scores),[5,4,4]);assert.equal(resp.attempts.length,18)
 assert.equal(resp.attempts[13].selected,'不确定')
 await p.setViewportSize({width:320,height:744})
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320)
 await p.click('#again')
 assert.equal(await p.evaluate(()=>turn===0&&log.length===0),true)
 assert.equal(errors.length+requests.length,0)
 Object.assign(report,{scoring:true,exported:true,replay:true,errors,requests})
 show(report);fs.writeFileSync(path.join(test,'quizcheck.json'),JSON.stringify(report,null,2))
}).catch(e=>{console.error(e);process.exitCode=1})

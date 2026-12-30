const {run}=require('./lab.cjs'),path=require('node:path'),fs=require('node:fs')
const {test}=require('./paths.cjs'),assert=require('node:assert/strict')
run(async({p,go,snap,click,step,state,errors,requests})=>{
 p.setDefaultTimeout(8200)
 await go('&dpi=1');await step(2000)
 const report=[],key=k=>p.keyboard.press(k),focus=()=>p.evaluate(()=>[...document.querySelectorAll('#cards button')].indexOf(document.activeElement))
 const pages=async(w,h,id,n)=>{
    const pane=p.locator('#models')
    await p.waitForTimeout(n===6?270:124)
    assert.equal(await p.locator('#cards .card').count(),n)
    assert.equal(await p.locator('#cards [data-skin]').count(),n===6?0:2)
    const a=await pane.evaluate(d=>({cols:getComputedStyle(d.querySelector('#cards')).gridTemplateColumns.split(' ').length,
       crop:d.scrollWidth-d.clientWidth,y:d.scrollHeight-d.clientHeight,
       names:[...d.querySelectorAll('.card b')].map(b=>b.innerText),fit:[...d.querySelectorAll('.card img')].every(b=>b.naturalWidth>0&&b.clientWidth>68),
       min:Math.min(...[...d.querySelectorAll('button:not([hidden])')].map(b=>b.getBoundingClientRect().height))}))
    report.push({w,h,id,n,...a})
    if([1158,390,320,844,1024,1080].includes(w))await snap('shelf-'+w+'-'+n)
    console.log(w,h,n,a.cols,a.crop,a.y,a.min)
    assert.equal(a.crop,0);assert(a.fit);assert(a.min>=44)
 }
 for(const [w,h] of [[1158,848],[390,844],[320,560],[844,390],[1024,600],[2560,1080],[1080,2340],[768,1024],[640,360],[375,667]]){
    await p.setViewportSize({width:w,height:h});await p.waitForFunction(n=>TEST.inspect().size[0]===n,w);await step(601)
    await click('dial')
    await pages(w,h,1,6);assert.equal(await focus(),1)
    await key('End');await key('Enter');await pages(w,h,5,2);assert.equal(await focus(),0)
    await key('Escape');assert.equal(await focus(),5)
    await key('Home');await key('ArrowRight');await key('Enter')
    assert.equal(await focus(),1)
    await p.click('#allModels');assert.equal(await focus(),1)
    await key('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'stage')
    assert.equal((await state()).k,1)
 }
 await p.setViewportSize({width:1158,height:848});await step(1000)
 for(const i of [5,0,2,3,4,1]){
    await key('c');await p.locator('#cards button').nth(i).click();await snap('skins-'+i)
    await p.locator('#cards [data-skin="1"]').click();await step(1450)
    assert.equal((await state()).i,i);assert.equal((await state()).k,1)
 }
 await key('c');await p.locator('#cards button').nth(5).click()
 assert.equal(await focus(),1)
 await key('ArrowLeft');await key('Enter');await step(1500)
 assert.equal((await state()).k,0);assert.equal((await state()).i,5)
 await key('1');await step(1400);assert.equal((await state()).k,1)
 await key('6');await step(1400);assert.equal((await state()).k,0)
 fs.writeFileSync(path.join(test,'catalogue.json'),JSON.stringify({report,errors,requests},null,2))
}).catch(e=>{console.error(e);process.exitCode=1})

// Exercise the ordinary offline pages without a manual test clock.
const fs=require('fs'),path=require('path'),{run,show}=require('./lab.cjs'),assert=require('node:assert/strict')
const series=require('./series.json'),{test}=require('./paths.cjs')
run(async({base,p,snap,errors,requests})=>{
 p.setDefaultTimeout(8800)
 const name=s=>new URL(s,base).href,log={photos:[],audio:[],movies:[],widths:[]}
 const media=async (btn,video=false)=>{
    await p.click('#'+btn)
    const media=p.locator('#media '+(video?'video':'img'))
    if(video){
       await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.03)
       const a=await media.evaluate(v=>[v.videoWidth,v.videoHeight,+v.duration.toFixed(2)])
       if(btn==='orbitFilm'){assert.deepEqual(a,[1136,848,33.6]);log.orbitFilm=a}
       else{assert.equal(a[0],1280);assert(Math.abs(a[2]-(btn==='film'?43.2:18))<.05);log.movies.push(a)}
    }else{assert((await media.evaluate(async v=>{await v.decode();return v.naturalWidth}))>1200)}
    await p.click('#close')
 }
 await p.goto(name('图鉴.html'))
 await p.evaluate(()=>Promise.all(Array.from(document.images).map(b=>b.decode())))
 await p.waitForTimeout(406)
 await snap('folio')
 log.default=await p.textContent('#title')
 assert.equal(log.default,'水母夜潜')
 await media('film',true)
 await media('orbitFilm',true)
 for(let i=0;i<6;i++){
    await p.locator('#rail button').nth(i).click()
    for(let k=0;k<2;k++){
       await p.locator('#pair button').nth(k).click()
       const label=series[i].skins[k].name
       assert.equal(await p.textContent('#title'),label)
       for(const face of ['front','back']){
        await p.click('#'+face)
        const sizes=await p.locator('#render').evaluate(async v=>{await v.decode();return [v.naturalWidth,v.naturalHeight]})
        assert.deepEqual(sizes,[1728,1080])
        const ref=await p.getAttribute('#go','href')
        assert.equal(ref,'互动预览.html?model='+i+'&skin='+k+(face==='back'?'&back=1':''))
        log.photos.push([label,face])
        await p.click('#listen');await p.waitForFunction(()=>!audio.paused&&audio.currentTime>.01)
        const d=await p.evaluate(()=>audio.duration)
        assert(Math.abs(d-(face==='back'?1.24:4.36))<.01)
        log.audio.push([label,face,d]);await p.click('#listen')
       }
       await media('plate')
    }
    await media('run',true);show([i,log.photos.length])
 }
 await media('photo')
 await media('all')
 await p.click('#front');await media('all')
 await p.keyboard.press('b')
 for(const w of [1400,1050,950,810,781,725,521,390,360,320]){
   await p.setViewportSize({width:w,height:844})
   let dw=await p.evaluate(()=>document.documentElement.scrollWidth)
   assert.equal(dw,w,'Gallery overflow '+w+' -> '+dw)
   log.widths.push(w)
   if(w===390){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(370);await snap('folioMobile')}
 }
 await p.setViewportSize({width:1158,height:901})
 await p.click('#go')
 const ready=async()=>p.waitForFunction(()=>window.ready&&!window.TEST,null,{timeout:35000})
 await ready()
 assert.equal(await p.evaluate(()=>document.body.dataset.p),'11')
 await p.keyboard.press('f')
 await p.keyboard.press('b')
 await p.goto(base+'?qa=1&clock=1');await p.waitForFunction(()=>window.ready&&window.TEST)
 assert.equal(await p.evaluate(()=>document.body.dataset.p),'3')
 await p.waitForTimeout(992);await snap('default')
 await p.evaluate(()=>TEST.tap('dial'));await require('./lab.cjs').pickEdition(p,8)
 await p.waitForFunction(()=>document.body.dataset.p==='8')
 await p.evaluate(()=>TEST.tap('dial'));await require('./lab.cjs').pickEdition(p,9)
 await p.waitForFunction(()=>document.body.dataset.p==='9')
 await p.evaluate(()=>{for(let j=0;j<32;j++)TEST.step(34,j===31)})
 await p.click('#soundGun')
 assert.equal(await p.getAttribute('#soundGun','aria-pressed'),'true')
 await p.keyboard.press('e')
 await p.fill('#input','今天去看海！')
 await p.click('#ok')
 await p.evaluate(()=>{for(let j=0;j<38;j++)TEST.step(34,j===37)})
 await p.keyboard.press('Space')
 await p.evaluate(()=>{for(let j=0;j<172;j++)TEST.step(31,j===171)})
 assert.equal(await p.textContent('#spoken'),'今天去看海！')
 await p.keyboard.press('p')
 await p.waitForSelector('dialog#postcard[open]')
 assert.equal(await p.getAttribute('#paper','aria-label'),'今天去看海！')
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('#exportPrint')])
 const png=fs.readFileSync(await download.path())
 assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a')
 assert(png.length>45000)
 log.card={name:download.suggestedFilename(),size:[png.readUInt32BE(16),png.readUInt32BE(20)],bytes:png.length}
 await download.saveAs(path.join(test,'real-card.png'))
 await p.click('#closePrint')
 Object.assign(log,{sound:true,errors,requests})
 assert.equal(errors.length+requests.length,0)
 fs.writeFileSync(path.join(test,'smoke.json'),JSON.stringify(log,null,2))
 show([log.default,log.card,log.movies.length,log.errors,log.requests])
}).catch(e=>{console.error(e);process.exitCode=1})

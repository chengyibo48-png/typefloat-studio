const {run}=require('./lab.cjs'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{test,out,gallery}=require('./paths.cjs')
const {integrated}=require('./listening.cjs')
function stereoStats(name){
 const audio=fs.readFileSync(path.join(gallery,name+'.wav'))
 assert.equal(audio.readUInt16LE(22),2)
 assert.equal(audio.readUInt32LE(24),44100)
 assert.equal(audio.readUInt32LE(28),176400)
 assert.equal(audio.readUInt16LE(32),4)
 assert.equal(audio.readUInt32LE(40),audio.length-44)
 let different=0
 for(let n=44;n<audio.length;n+=4)if(audio.readInt16LE(n)!==audio.readInt16LE(n+2))different++
 assert(different>0)
 return {name,different,seconds:(audio.length-44)/176400}
}
run(async({p,errors,requests,snap})=>{
 const rows=[],widths=[],samplers=['十二款出字试听','两款新旧听比'].map(stereoStats)
 await p.goto(pathToFileURL(path.join(out,'声音图鉴.html')).href)
 assert.equal(await p.locator('.choice').count(),12)
 assert.equal(await p.locator('#old').getAttribute('aria-label'),'A 上版 V9.4 立体声')
 assert.equal(await p.locator('#fresh').getAttribute('aria-label'),'B 新版 V9.5 立体声')
 assert(await p.evaluate(()=>edition===1&&!active&&ctx===null&&$('match').checked))
 for(const width of [1158,916,769,731,390,350,320]){
   await p.setViewportSize({width,height:848})
   await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(x=>x.decode()))})
   const overflow=await p.evaluate(()=>Math.max(document.body.scrollWidth-innerWidth,...[...document.querySelectorAll('.versions button,.choice,.comp,.row,header,.actions')].map(el=>el.scrollWidth-el.clientWidth)))
   assert.equal(overflow,0,'overflow at '+width);widths.push(width)
   if([1158,390].includes(width))await snap('listening-'+width)
 }
 await p.setViewportSize({width:1158,height:848})
 for(let j=0;j<12;j++){
   await p.locator('.choice').nth(j).click()
   await p.waitForFunction(j=>j===index&&active&&position()>start+.12&&document.querySelector('.words span').className.length>0,j)
   const row=await p.evaluate(()=>({skin:$('title').textContent,duration:tracks[index].duration,starts:start,tag:$('tag').textContent,current:position(),origin:active.when,level:tracks[index].gains}))
   assert(row.duration>4&&row.starts>1)
   assert.equal(await p.locator('#go').getAttribute('href'),'互动预览.html?model='+(j>>1)+'&skin='+j%2)
   for(const [btn,side] of [['old',0],['fresh',1]]){
     await p.click('#'+btn)
     await p.waitForFunction(n=>edition===n&&active&&active.faders.every((f,i)=>Math.abs(f.gain.value-level(i))<.00001),side)
     const state=await p.evaluate(()=>({at:position(),origin:active.when,channels:active.source.buffer.numberOfChannels,format:$('format').textContent,selected:$(edition?'fresh':'old').getAttribute('aria-pressed'),name:$('save').download}))
     assert(state.at>=row.current&&state.origin===row.origin&&state.channels===4&&state.format==='立体声'&&state.selected==='true'&&state.name.endsWith('V9.'+(side+4)+'.wav'))
     row[btn]=state.at
   }
   const name=await p.evaluate(()=>{const t=tracks[index];return [t.id,t.model,t.skin].join('-')+'.wav'})
   const sounds=['上版立体声','立体声'].map(folder=>fs.readFileSync(path.join(gallery,folder,name)).subarray(44))
   row.stereo=await p.evaluate(()=>[0,1].map(i=>{
      const left=buffer.getChannelData(i*2),right=buffer.getChannelData(i*2+1)
      let count=0
      for(let n=0;n<left.length;n++)if(left[n]!==right[n])count++
      return count
   }))
   assert(row.stereo.every(n=>n>0))
   row.different=row.stereo[1]
   row.matchedDb=row.level.map((pair,m)=>{
      const levels=sounds.map((pcm,i)=>integrated(pcm,2,m?0:Math.floor(row.starts*44100))+20*Math.log10(pair[i]))
      assert(Math.abs(levels[0]-levels[1])<.01&&Math.max(...pair)===1&&Math.min(...pair)>0)
      return +levels[0].toFixed(2)
   })
   rows.push(row)
 }
 await p.click('#full')
 await p.waitForFunction(()=>active&&position()>0&&position()<1&&start===0)
 await p.click('#play');assert(await p.evaluate(()=>!active))
 await p.locator('#seek').focus()
 await p.keyboard.press('ArrowRight')
 const pause=await p.evaluate(()=>position())
 await p.keyboard.press('a')
 assert(await p.evaluate(t=>edition===0&&!active&&position()===t,pause))
 await p.click('#play')
 await p.keyboard.press('b')
 await p.waitForFunction(()=>edition===1&&active&&ctx.state==='running')
 await p.locator('#match').uncheck()
 await p.waitForFunction(()=>active&&active.faders[1].gain.value===1)
 await p.locator('#match').check()
 await p.click('#fire')
 await p.locator('.choice').nth(10).click()
 await p.locator('#all').check()
 await p.waitForFunction(()=>index===11&&active&&position()>start+.09)
 await p.waitForFunction(()=>!active&&position()===tracks[11].duration)
 assert.equal(await p.locator('.words .read').count(),7)
 await p.setViewportSize({width:390,height:844})
 await p.locator('.choice').last().click()
 await p.waitForFunction(()=>active&&position()>start+.1)
 const visible=await p.evaluate(()=>['old','fresh','play'].every(id=>{const r=$(id).getBoundingClientRect();return r.y>=0&&r.bottom<innerHeight}))
 assert(visible)
 await p.click('#old')
 await p.waitForFunction(()=>active&&edition===0&&position()>start+.28)
 await snap('listening-old')
 // A test-only L minus R branch measures the post-fade digital output.
 // Both A and B must carry their respective side signals. No additional speaker output.
 const stereoProbe=()=>p.evaluate(async()=>{
   const mono=ctx.createAnalyser(),side=ctx.createAnalyser(),out=active.out
   const split=ctx.createChannelSplitter(2),inverse=ctx.createGain()
   inverse.gain.value=-1
   mono.fftSize=side.fftSize=4096
   out.connect(mono);out.connect(split)
   split.connect(side,0);split.connect(inverse,1);inverse.connect(side)
   const samples=new Float32Array(mono.fftSize)
   const stats={mid:0,side:0}
   for(let j=0;j<12;j++){
     await new Promise(r=>setTimeout(r,16))
     for(const [name,tap] of [['mid',mono],['side',side]]){
       tap.getFloatTimeDomainData(samples)
       for(const x of samples)stats[name]=Math.max(stats[name],Math.abs(x))
     }
   }
   out.disconnect(mono);out.disconnect(split);split.disconnect();inverse.disconnect()
   return stats
 })
 const A=await stereoProbe()
 assert(A.mid>.001&&A.mid<1&&A.side>1e-5)
 await p.click('#fresh')
 await p.waitForFunction(()=>active&&edition===1&&active.faders[0].gain.value<.0001)
 const B=await stereoProbe()
 assert(B.mid>.001&&B.mid<1&&B.side>1e-5)
 for(const [id,version,folder] of [['fresh','V9.5','立体声'],['old','V9.4','上版立体声']]){
   await p.click('#'+id)
   const downloadPromise=p.waitForEvent('download')
   await p.click('#save')
   const download=await downloadPromise
   assert(download.suggestedFilename().endsWith(version+'.wav'))
   assert(fs.readFileSync(await download.path()).equals(fs.readFileSync(path.join(gallery,folder,'06B-晚风放送-午夜试音.wav'))))
 }
 fs.writeFileSync(path.join(test,'hearcheck.json'),JSON.stringify({rows,widths,samplers,peak:Math.max(A.mid,B.mid),output:{A,B},errors,requests},null,1))
 console.log('Checked all 12 synchronized stereo pairs, matched levels, A/B controls, pause, downloads, sequences and mobile widths.')
}).catch(e=>{console.error(e);process.exitCode=1})

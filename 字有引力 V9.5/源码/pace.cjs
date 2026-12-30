// Live wall-clock pass across all 12 models, without test-clock stepping.
// Each capture includes the menu, grip, full-length loading and the trigger.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run}=require('./lab.cjs'),{test}=require('./paths.cjs')
const body=require('./sentence-fixtures.cjs').full
const report={size:[1158,848],text:body,rows:[]}
function sorted(x){return x.filter(Number.isFinite).sort((a,b)=>a-b)}
const quant=(z,p=.5)=>+z[Math.max(0,Math.ceil(z.length*p)-1)].toFixed(2)
const split=items=>{const list=sorted(items);return [quant(list),quant(list,.95),quant(list,.99)]}
run(async({base,br,p,point,click,errors,requests})=>{
 p.setDefaultTimeout(42000);report.browser=br.version()
 await p.setViewportSize({width:1158,height:848})
 const baseline=process.argv.includes('baseline')
 const round=process.argv.find(a=>/^round[1-3]$/.test(a))
 const source=baseline?require('url').pathToFileURL(path.resolve(__dirname,'../../字有引力 V8/互动预览.html')).href:base
 report.version=baseline?'V8.1':'V9.4'
 await p.goto(source+'?qa=1&model=0&skin=0')
 await p.waitForFunction(()=>window.ready)
 await p.keyboard.press('m')
 await p.waitForTimeout(800)
 for(let j=0;j<12;j++){
   await p.keyboard.press('c')
   await require('./lab.cjs').pickEdition(p,j)
   await p.waitForFunction(e=>document.body.dataset.p===String(e),j)
   await p.waitForTimeout(580)
   await p.evaluate(()=>TEST.fresh())
   await click('grip');await p.locator('#input').fill(body)
   await p.click('#ok')
   await p.waitForFunction(()=>{const s=TEST.inspect();return s.state==='ready'&&s.remaining===100})
   const pt=await point('trigger');await p.mouse.click(pt.x,pt.y)
   await p.waitForFunction(()=>TEST.inspect().state==='empty')
   const {samples,events,fx,dpr,archive,audio}=await p.evaluate(()=>{
      const s=TEST.inspect()
      return {samples:TEST.samples(),events:s.events,fx:s.fx,dpr:s.dpr,archive:document.getElementById('spoken').textContent,audio:s.sound}
   })
   const frames=samples.filter(x=>x[5]==='shoot'||x[5]==='settle')
   const elapsed=frames.slice(1).map((x,i)=>x[6]-frames[i][6])
   const press=events.find(x=>x.event==='press'),begin=events.find(x=>x.event==='begin'),end=events.find(x=>x.event==='land')
   const launches=events.filter(x=>x.event==='out'),gaps=launches.slice(1).map((x,i)=>x.wall-launches[i].wall)
   assert.equal(events.filter(e=>e.event==='begin').length,1)
   assert.equal(events.filter(e=>e.event==='land').length,1)
   assert.equal(launches.length,100)
   const row={j,dpr,frames:frames.length,intervalMs:split(elapsed),gapMs:split(gaps),minGapMs:+Math.min(...gaps).toFixed(2),preparationMs:+begin.cost.toFixed(2),firstMs:+(launches[0].wall-press.wall).toFixed(2),totalMs:Math.round(end.wall-begin.wall),calls:split(frames.map(x=>x[1])),triangles:split(frames.map(x=>x[2])),voices:audio.highWater,ordered:launches.map(q=>q.c).join('')===body&&archive===body,tones:fx.filter(x=>x[3]==='shot').length}
   assert(row.ordered&&row.tones===100)
   console.log(j,row.intervalMs,row.minGapMs,row.totalMs,row.voices)
   report.rows.push(row)
   const filename=round?'pace-'+report.version+'-'+round+'.json':baseline?'pace-before.json':'pace.json'
   fs.writeFileSync(path.join(test,filename),JSON.stringify({...report,errors,requests},null,1))
 }
}).catch(e=>{console.error(e);process.exitCode=1})

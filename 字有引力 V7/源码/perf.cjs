// Real RAF. This script never supplies a synthetic wall clock.
const {run,show}=require('./lab.cjs'),{pathToFileURL,fileURLToPath}=require('url'),path=require('path'),fs=require('fs'),assert=require('assert')
const {test}=require('./paths.cjs')
const output=path.join(test,'metrics'+(process.argv.includes('probe')?'-pre':'')+'.json')
const save=()=>fs.writeFileSync(output,JSON.stringify(report,null,2))
const report={date:new Date().toISOString(),start:[],measure:[]}
const v5=path.resolve(require('./paths.cjs').out,'../兔兔字糖工坊 V2/互动预览.html')
const test100='今天也要准时快乐下班'.repeat(10)
const texts=['不想加班！','甲乙丙丁戊己庚辛壬癸子丑','甲乙丙丁戊己庚辛壬癸子丑寅',test100]
function median(a,q=.5){
 const v=a.filter(x=>isFinite(x)).sort((a,b)=>a-b);return +v[Math.min(v.length-1,Math.max(0,Math.ceil(v.length*q)-1))]?.toFixed(2)
}
const basic=a=>[median(a),median(a,.95)]
const probe=process.argv.includes('probe')
run(async({p,br,base,errors,requests})=>{
 report.browser='Chrome '+br.version()
 report.cpu=require('os').cpus()[0].model;report.threads=require('os').cpus().length
 report.bytes=[fs.existsSync(v5)?fs.statSync(v5).size:null,fs.statSync(fileURLToPath(base)).size]
 p.setDefaultTimeout(62000)
 await p.addInitScript(()=>{
   window.monitor={};let k=0
   const inspect=()=>{
     const st=document.getElementById('stage'),v=window.ready||st?.dataset.loaded==='2'
     if(v&&!monitor.ready){
       monitor.ready=performance.now();const canvas=document.querySelector('#display')||st.querySelector('canvas')
       monitor.render=[canvas.width,canvas.height]
       const gl=canvas.getContext('webgl2'),ext=gl?.getExtension('WEBGL_debug_renderer_info')
       monitor.gl=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):''
       requestAnimationFrame(()=>monitor.next=performance.now())
     }
     if(monitor.down&&st?.dataset.emitted==='1')monitor.first??=performance.now()-monitor.down
   }
   new MutationObserver(inspect).observe(document,{subtree:true,attributes:true,childList:true})
   document.addEventListener('pointerup',()=>monitor.down=performance.now(),{capture:true})
   function peek(){inspect();if(!monitor.ready||k++<191)requestAnimationFrame(peek)}
   requestAnimationFrame(peek)
 })
 const wait=async f=>p.waitForFunction(f,null,{timeout:75000})
 const start=async (v,before=false)=>{
   await p.goto(v===5?pathToFileURL(v5).href:base+'?qa=1')
   await wait(()=>monitor.next)
   await p.waitForTimeout(534)
   let bench={v,...(await p.evaluate(()=>monitor))}
   if(v===5){
     await p.mouse.click(685,481)
     await wait(()=>monitor.first||document.querySelector('#stage').dataset.state==='ready'&&+document.querySelector('#stage').dataset.emitted>1)
     bench.clickMs=await p.evaluate(()=>monitor.first)
   }else{
     const a=await p.evaluate(()=>TEST.inspect())
     Object.assign(bench,{model:a.firstModel,glyph:a.firstGlyph,firstPaint:a.firstPaint})
     if(!before){
      await p.evaluate(()=>TEST.fill('不想加班！'))
      await wait(()=>TEST.inspect().state==='ready')
      const {x,y}=await p.evaluate(()=>TEST.inspect().projected.trigger)
      await p.mouse.click(x,y)
      await wait(()=>TEST.inspect().events.some(q=>q.event==='out'))
      bench.clickMs=await p.evaluate(()=>TEST.inspect().events.find(q=>q.event==='out').wall-monitor.down)
      await wait(()=>TEST.inspect().state==='empty')
     }
   }
   report.start.push(bench);show(bench);save()
 }
 if(fs.existsSync(v5))await start(5)
 await start(6)
 await p.click('#soundGun');await p.mouse.move(50,140)
 report.audio=await p.evaluate(()=>TEST.inspect().sound)
 for(let screen of probe?['desk']:['desk','phone']){
   if(screen==='phone'){await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300)}
   for(let t of (probe?texts.slice(0,1):texts)){
     for(let j=0;j<(probe?1:2);j++){
       await p.evaluate(t=>{TEST.fresh();TEST.fill(t,12)},t)
       await wait(()=>TEST.inspect().state==='ready')
       await p.evaluate(()=>{TEST.down(true);TEST.down(false);TEST.tap('trigger')})
       await wait(()=>TEST.inspect().state==='empty')
       const {raw,ev,dpr}=await p.evaluate(()=>({raw:TEST.samples(),ev:TEST.inspect().events,dpr:TEST.inspect().dpr}))
       const frames=raw.filter(q=>q[5]==='shoot'||q[5]==='settle'),stamp=frames.map(x=>x[6]),delta=stamp.slice(1).map((v,k)=>v-stamp[k])
       const begin=ev.find(e=>e.event==='begin'),out=ev.filter(e=>e.event==='out')
       assert.equal(out.map(x=>x.c).join(''),t)
       const audioFrames=frames.map(x=>x[6]+x[7]+x[8]+x[9]+x[10])
       let rec={screen,n:t.length,trial:j+1,frames:frames.length,dpr,delay:+(out[0].wall-begin.wall).toFixed(1),prepare:+begin.cost.toFixed(1),interval:basic(delta),calls:basic(frames.map(x=>x[1])),tris:basic(frames.map(x=>x[2])),cpu:[7,8,9,10].map(j=>basic(frames.map(x=>x[j]))),elapsed:Math.round(ev.find(e=>e.event==='land').wall-begin.wall),launch:basic(out.map(x=>x.at-x.expected)),dispatchToSubmit:basic(out.map(a=>audioFrames.find(t=>t>=a.wall)-a.wall))}
       show(rec);report.measure.push(rec);save()
     }
   }
 }
 report.external=requests.length;report.errors=errors.length;save()
}).catch(e=>{console.error(e);process.exitCode=1})

// Offline regression. Use real browser coordinates, including the first wheel step after a sentence.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run}=require('./lab.cjs'),{test}=require('./paths.cjs')
const short='今天就到这里！',long='今天我决定准时下班。把没写完的清单折成纸飞机，从工位飞出去，经过楼下的花店、傍晚的电车，最后停在海边。海风替我翻开那张纸，上面只剩一行字。今晚的任务，是和朋友慢慢吃一顿饭，再看一场没有截止日期的日落。'
const mini=process.argv.includes('mini'),print=process.argv.includes('print')
const del=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),round=n=>+n.toFixed(3)
run(async({p,go,snap,errors,requests})=>{
 await p.setViewportSize({width:1158,height:848})
 await go('&model=0&skin=0&dpi=1.25')
 const advance=async(ms,draw=false)=>p.evaluate(([ms,draw])=>{
   const n=Math.ceil(ms/38)
   for(let i=0;i<n;i++)TEST.step(ms/n,draw&&i===n-1)
   const s=TEST.inspect(),bb=TEST.projectedBox(),el=document.querySelector('#readText'),r=el.getBoundingClientRect()
   return {state:s.state,view:s.view,frame:s.framing,broads:bb[2]-bb[0],loc:{...s.projected,mouth:s.mouths[0]},read:!el.hidden,hot:{x:r.x+r.width/2,y:r.y+r.height/2},box:[r.left,r.top,r.width,r.height],result:s.sent?.map(q=>q.c).join(''),spoken:document.querySelector('#spoken').textContent,open:document.querySelector('dialog[open]')?.id||'',stamp:s.now}
 },[ms,draw])
 const wheel=async(pt,dy)=>{
    await p.evaluate(()=>{window.countWheel=0;addEventListener('wheel',()=>window.countWheel++,{once:true,capture:true})})
    await p.mouse.move(pt.x,pt.y)
    await p.mouse.wheel(0,dy)
    await p.waitForFunction(()=>window.countWheel,null,{timeout:4200})
 }
 const press=k=>p.keyboard.press(k)
 const drag=async q=>{await p.mouse.move(q.x-9,q.y);await p.mouse.down();await p.mouse.move(q.x+19,q.y,{steps:5});await p.mouse.up()}
 // Compare rigid landmarks and the complete camera, not the animated fins and antennae.
 const fixed=(a,b)=>Math.max(...a.view.map((v,i)=>Math.abs(v-b.view[i])),...a.frame.slice(0,3).map((v,i)=>Math.abs(v-b.frame[i])),...['grip','tank','trigger','dial'].map(key=>del(a.loc[key],b.loc[key])))
 const data=[],zooms=[]
 for(const [width,height] of (mini?[[1158,848]]:[[1158,848],[390,844]])){
  await p.setViewportSize({width,height});await p.waitForFunction(w=>TEST.inspect().size[0]===w,width)
  for(let j of (mini?[0,3,10]:Array.from({length:12},(_,i)=>i))){
    await p.evaluate(j=>{TEST.select(j>>1,j%2);TEST.fresh()},j)
    await press('0')
    let before=await advance(4800,true)
    for(const point of ['grip','mouth','tank']){
      const pt=before.loc[point]
      await wheel(pt,-120)
      const after=await advance(803)
      await wheel(pt,120)
      const back=await advance(803)
      const row={width,j,point,drift:round(del(pt,after.loc[point])),restore:round(del(pt,back.loc[point])),factor:round(after.broads/before.broads)}
      zooms.push(row);before=back
    }
    for(const line of [short,long]){
      await p.evaluate(text=>TEST.fill(text,460),line)
      await press('0');const start=await advance(1460)
      await press('Space')
      const out=await advance(line===short?4280:19300,true)
      if(print&&line===long)await snap('read-'+width+'-'+j)
      await p.mouse.move(out.hot.x,out.hot.y)
      const hold=await advance(18500,true)
      const wait=del(out.hot,hold.hot)<.1&&fixed(out,hold)<.1
      await drag(hold.hot)
      const turn=await advance(440,true)
      const rotate=!turn.open&&Math.abs(hold.view[0]-turn.view[0])>.003
      if(turn.open)await press('Escape')
      await p.mouse.click(turn.hot.x,turn.hot.y)
      const modal=await p.evaluate(()=>document.querySelector('#postcard').open&&document.querySelector('#paper').getAttribute('aria-label'))
      if(print&&width===1158&&line===long&&j%3===0)await snap('card-'+j)
      await press('Escape')
      const close=await advance(650,true)
      const restored=!close.open&&close.read&&del(close.hot,turn.hot)<.1&&fixed(turn,close)<.1
      await wheel(close.loc.grip,-120)
      const next=await advance(700)
      const zoom=next.broads/close.broads
      await drag(next.loc.grip);const last=await advance(600)
      const row={width,j,length:line.length,cameraDrift:round(fixed(out,hold)),animatedWidthDelta:round(hold.broads-out.broads),sent:hold.spoken===line&&hold.result===line,wait,rotate,card:modal===line,restored,zoom:round(zoom),drift:round(del(close.loc.grip,next.loc.grip)),noEdit:!last.open,gripDrag:Math.abs(next.view[0]-last.view[0])>.003}
      data.push(row)
      if(last.open)await press('Escape')
    }
    fs.writeFileSync(path.join(test,(mini?'mini-':'')+'framing.json'),JSON.stringify({zooms,data,errors,requests},null,1))
    console.log(width,j,JSON.stringify(data.at(-1)))
  }
 }
 const badZoom=zooms.filter(a=>a.drift>2||a.restore>1||a.factor<1.1)
 const bad=data.filter(a=>Object.values(a).includes(false)||a.zoom<1.08||a.drift>2)
 console.log({zooms:zooms.length,greatestError:Math.max(...zooms.map(a=>a.drift)),cases:data.length,failed:bad.length+badZoom.length},bad.slice(0,4),badZoom.slice(0,4))
 assert.equal(badZoom.length+bad.length,0)
}).catch(e=>{console.error(e);process.exitCode=1})

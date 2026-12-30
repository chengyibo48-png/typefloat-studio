// Run "node sentence-qa.cjs final" against the packaged offline page.
// The QA bridge provides a clock and observations only. All user actions go
// through Playwright's input driver, including both levels of the picker.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,pickEdition}=require('./lab.cjs'),{test}=require('./paths.cjs')
const names=require('./series.json').flatMap(g=>g.skins.map(s=>s.name))
const phrases=['风到了。','你听见了吗？','走吧！']
const hundred=Array.from('一二三四五六七八九十',n=>'今天第'+n+'次看见月亮。')
assert.equal(hundred.join('').length,100)
const report={method:'Chrome, offline, pointer input, fixed 20 ms simulation steps',rows:[],switches:[],passed:false}
const save=()=>fs.writeFileSync(path.join(test,'sentence-qa.json'),JSON.stringify(report,null,2))

run(async({p,br,go,click,point,errors,requests})=>{
 report.browser=br.version()
 report.errors=errors;report.requests=requests
 const advance=ms=>p.evaluate(ms=>{
   // Draw once per observation. Individual dispatch timestamps are recorded
   // in the same update as the chamber decrement, before the next step.
   for(let left=ms;left>0;left-=20)TEST.step(Math.min(20,left),left<=20)
   const s=TEST.inspect()
   return {skin:2*s.i+s.k,state:s.state,waiting:s.waiting,count:s.remaining,contents:s.contents,
     sent:s.sent,spoken:document.getElementById('spoken').textContent,wide:s.framing[3],
     pressed:s.pressed,held:s.held,queued:s.queued,events:s.events,fx:s.fx,size:s.size}
 },ms)
 function armed(s,queue,id){
    assert.equal(s.skin,id)
    assert.deepEqual(s.waiting,queue)
    assert.equal(s.state,queue.length?'ready':'empty')
    assert.equal(s.count,(queue[0]||'').length)
    assert.equal(s.contents.map(x=>x.c).join(''),queue[0]||'')
    assert(s.contents.every((x,k)=>x.visible&&x.id===k&&x.s>0&&Number.isFinite(x.showX+x.showY)))
 }
 async function pick(id){
    await click('dial')
    await pickEdition(p,id)
    const result=await advance(1650)
    assert.equal(result.skin,id)
    return result
 }
 async function editor(queue,reopen=false){
    await click('grip')
    const field=p.locator('#input'),ok=p.locator('#ok'),text=queue.join('')
    await field.waitFor({state:'visible',timeout:4000})
    if(!reopen)await field.fill(text)
    assert.equal(await field.inputValue(),text,'Editor must not insert newlines between natural sentence breaks')
    assert.equal((await p.textContent('#count')).replace(/\s/g,''),text.length+'/100')
    assert(await ok.isEnabled())
    await ok.click({timeout:4000})
    return advance(1700)
 }
 async function pull(id,queue,hold=false){
    const [line,...rest]=queue
    armed(await advance(60),queue,id)
    await p.evaluate(()=>TEST.fresh())
    let s
    if(hold){
       const pos=await point('trigger')
       await p.mouse.move(pos.x,pos.y);await p.mouse.down()
       try{
          const active=await advance(5200)
          armed(active,rest,id)
          assert.equal(active.events.filter(v=>v.event==='begin').length,1,'holding drained multiple sentences')
          assert.equal(active.spoken,line)
       }finally{await p.mouse.up()}
       s=await advance(1700)
    }else{
       await click('trigger')
       s=await advance(5100)
    }
    armed(s,rest,id)
    assert(!s.held&&!s.pressed&&!s.queued&&s.wide)
    const rows=tag=>s.events.filter(x=>x.event===tag)
    for(const tag of ['press','begin','land'])assert.equal(rows(tag).length,1,tag+' per gesture')
    const start=rows('begin')[0],out=rows('out'),land=rows('land')[0]
    assert.equal(start.tokens.join(''),line)
    assert.equal(out.map(x=>x.c).join(''),line)
    assert.equal(s.spoken,line)
    assert.equal(s.sent.map(x=>x.c).join(''),line)
    assert.equal(land.left,rest.length)
    assert(land.at>out.at(-1).at)
    const intervals=out.slice(1).map((v,k)=>v.at-out[k].at)
    assert(intervals.every(ms=>ms>=48),'batched output '+intervals)
    assert(out.every((x,k)=>x.serial===start.serial&&x.id===k&&x.left===line.length-k-1&&
       x.index*2+x.skin===id&&x.port===(id>>1===4?k%2:0)),'incorrect feed order or nozzle')
    assert.equal(s.fx.filter(v=>v[3]==='shot').length,line.length)
    assert.equal(s.fx.filter(v=>v[3]==='land').length,1)
    assert.equal(rows('ready').length,rest.length?1:0)
    if(rest.length){
       const ready=rows('ready')[0]
       assert(ready.at>land.at&&ready.n===rest[0].length&&ready.left===rest.length)
    }
    // Check the settled layout separately from the launch cadence.
    for(const [k,x] of s.sent.entries()){
       assert(x.x>0&&x.y>0&&x.x<s.size[0]&&x.y<s.size[1]&&x.scale>0)
       for(const prev of s.sent.slice(0,k)){
          assert(Math.hypot(x.x-prev.x,x.y-prev.y)>.34*(x.scale+prev.scale),'overlapping glyph centres')
       }
    }
    return {id,line,holdMs:hold?5200:0,intervals,issued:out.length,remaining:rest.length,chamber:rest[0]||'',
      order:out.map(x=>x.left),sizePx:+Math.max(...s.sent.map(x=>x.scale)).toFixed(2)}
 }
 p.setDefaultTimeout(7500)
 await p.setViewportSize({width:916,height:848})
 await go('&model=0&skin=0&dpi=1')
 await advance(1400)
 for(let id=0;id<12;id++){
    const row={id,name:names[id],shots:[],passed:false}
    report.rows.push(row)
    await pick(id)
    armed(await editor(phrases),phrases,id)
    for(let k=0;k<phrases.length;k++)row.shots.push(await pull(id,phrases.slice(k),k===1))
    row.passed=true;save()
    console.log(id,row.name,row.shots.map(q=>q.line).join(' / '))
 }
 // Reopening 100 characters must not inject newlines. Check the remaining
 // 90, 80 and 70 characters as well, across a skin and a model change.
 let id=11
 armed(await editor(hundred),hundred,id)
 report.reopened=[]
 for(let k=0;k<=3;k++){
    const rest=hundred.slice(k)
    if(k===1||k===2){
       const next=k===1?10:3
       const switched=await pick(next)
       armed(switched,rest,next)
       assert.equal(switched.events.filter(e=>e.event==='begin').length,1)
       report.switches.push({from:id,to:next,left:rest.length})
       id=next
    }
    const s=await editor(rest,true)
    armed(s,rest,id)
    report.reopened.push(rest.join('').length)
    if(k<3)await pull(id,rest)
 }
 assert.equal(report.rows.length,12)
 assert.equal(errors.length+requests.length,0)
 report.passed=true;save()
 console.log('Verified 12 skins, 36 pulls, 100-character re-entry, skin and model changes.')
}).catch(e=>{
   report.passed=false;report.failure=String(e.stack||e);save()
   console.error(e);process.exitCode=1
})

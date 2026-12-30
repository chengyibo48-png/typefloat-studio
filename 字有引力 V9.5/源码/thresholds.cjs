const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run}=require('./lab.cjs'),{test}=require('./paths.cjs')
const text=require('./sentence-fixtures.cjs').full
const sizes=[12,13,26,27,54,100],rows=[]
function probe({s,id,width,height,quiet}){
 TEST.fresh();TEST.fill(s);TEST.step(530,false)
 const ch=TEST.inspect()
 TEST.tap('trigger')
 let done=false,traces=0
 for(let k=0;k<785;k++){
   const render=k%21===0
   TEST.step(32,render)
   if(!render)continue
   const now=TEST.inspect()
   if(now.state==='empty'){done=true;break}
   traces+=now.jet[0]+now.jet[1]
 }
 TEST.step(1100,true)
 const a=TEST.inspect(),n=s.length,shots=a.events.filter(q=>q.event==='out')
 const ordered=a.sent.map(q=>q.c).join('')===s&&shots.map(q=>q.c).join('')===s&&shots.every(({at},i)=>!i||at>shots[i-1].at)
 const valid=a.sent.every(q=>Number.isFinite(q.x+q.y+q.scale)&&q.x>=0&&q.x<width&&q.y>=0&&q.y<height&&q.scale>0)
 const clear=a.sent.every(q=>n<=12?!q.ink:!!q.ink&&q.dry>.99)
 const lines=new Set(a.sent.map(q=>q.row)).size
 const spell=a.fx.filter(f=>f[3]==='shot').length===n&&a.fx.filter(f=>f[3]==='land').length===1
 const gap=Math.min(...shots.slice(1).map((e,j)=>e.at-shots[j].at))
 const pixel=Math.min(...a.sent.map(q=>q.scale))
 const hits=ch.waiting.length===1&&ch.waiting[0]===s&&ch.remaining===n&&ch.contents.length===n&&ch.contents.every(q=>q.visible)
 const ok=hits&&done&&ordered&&valid&&clear&&spell&&a.framing[3]&&gap>0&&(quiet?traces===0:traces>0)
 return {id,n,width,height,quiet,lines,gap,ink:new Set(a.sent.map(q=>q.ink)).size,pixel:+pixel.toFixed(2),traces,hits,done,ordered,valid,clear,spell,ok}
}
run(async({p,go,use,requests,errors})=>{
 assert.equal(text.length,100)
 for(const [width,height,quiet] of [[1158,848,false],[390,844,true]]){
   await p.emulateMedia({reducedMotion:quiet?'reduce':'no-preference'})
   await p.setViewportSize({width,height})
   await go('&dpi=.8')
   for(let id=0;id<12;id++){
     await use(id>>1,id%2)
     for(const n of sizes){
       const row=await p.evaluate(probe,{s:text.slice(0,n),id,width,height,quiet})
       rows.push(row)
       if(!row.ok)console.log(row)
     }
     fs.writeFileSync(path.join(test,'thresholds.json'),JSON.stringify({rows,errors,requests},null,1))
     console.log(id,rows.filter(a=>a.ok).length,rows.length)
   }
 }
 assert.equal(rows.filter(a=>!a.ok).length,0)
}).catch(e=>{console.error(e);process.exitCode=1})

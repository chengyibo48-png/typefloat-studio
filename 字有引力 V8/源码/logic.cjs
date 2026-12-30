const {run,show}=require('./lab.cjs')
const assert=require('assert/strict'),fs=require('fs'),path=require('path')
const {test}=require('./paths.cjs')
const cases=['啊','不想加班！','好，收到……明天再说！','嗨👩‍🎨，小兔！','甲乙丙丁戊己庚辛壬癸子丑','甲乙丙丁戊己庚辛壬癸子丑寅','今天也要准时快乐下班'.repeat(10),Array.from({length:100},(_,i)=>({13:'，',17:'！',35:'、',80:'…',99:'。'}[i]??String.fromCharCode(0x4e00+i))).join(''),'👩🏽‍🚀    我爱    天津，啊👍🏽！','赢 器 鬱 é🧑‍🧑‍🧒‍🧒']
const stats={cases:[],memory:[],rates:[]}
async function invariant({i,k,t,rate=60,full=false}){
 const strict=(b,s)=>{if(!b)throw new Error([i,k,t.length,rate,s].join(' / '))}
 TEST.fresh()
 TEST.fill(t)
 const dt=1000/rate
 TEST.step(81,full)
 const old=TEST.inspect()
 const tokens=[...new Intl.Segmenter('zh-CN',{granularity:'grapheme'}).segment(t)].map(q=>q.segment).filter(c=>c.trim())
 strict(old.i===i&&old.k===k,'selection')
 strict(old.state==='ready','not ready')
 strict(old.remaining===tokens.length&&old.contents.every((item,j)=>item.c===tokens[j]&&item.id===j&&isFinite(item.x+item.y)&&item.visible),'load')
 let distinct=new Set(old.contents.map(({x,y})=>x.toFixed(3)+'/'+y.toFixed(3)))
 strict(distinct.size===tokens.length,'duplicate coords')
 const t0=old.now
 TEST.tap('trigger')
 let seen=0,s,log=[],violate=0
 const point=()=>TEST.inspect()
 for(let frame=0;frame<4100;frame++){
    TEST.step(dt,full&&(frame%18===0))
    s=point()
    if(s.state==='empty')break
    let count=s.sent?.length||0
    strict(count>=seen&&count<=seen+1,'bunched')
    strict(count+s.remaining===tokens.length,'conservation')
    if(count!==seen){
       let a=s.sent[count-1],b=s.events.filter(e=>e.event==='out').at(-1)
       strict(a.c===tokens[seen]&&b.c===tokens[seen]&&a.id===seen&&b.id===seen,'order')
       strict(b.port===(i===4?seen%2:0),'port')
       strict(s.contents.every((v,l)=>v.id===count+l&&v.c===tokens[count+l]),'pending order')
       log.push([a.c,b.port,+b.at.toFixed(1),s.remaining])
       seen=count
    }
 }
 const shots=s.events.filter(x=>x.event==='out')
 strict(s.state==='empty'&&seen===tokens.length,'incomplete')
 strict(s.events.filter(x=>x.event==='land').length===1,'tail')
 strict(s.fx.filter(q=>q[3]==='shot').length===tokens.length,'sound events')
 strict(s.events.filter(x=>x.event==='out').length===tokens.length,'shots')
 strict(!s.waiting.length&&!s.remaining,'mag')
 strict(s.sent.every((v,j)=>v.c===tokens[j]&&v.id===j),'message')
 let expected=shots.map(q=>Math.round(q.expected-t0))
 const result={i,k,n:tokens.length,rate,duration:Math.round(s.now-t0),first:Math.round(shots[0].at-t0),last:Math.round(shots.at(-1).at-t0),expected,log}
 TEST.tap('trigger')
 let a=point()
 strict(a.events.at(-1).event==='empty'&&a.events.filter(x=>x.event==='out').length===seen,'empty')
 return result
}
run(async({p,go,state,use,step})=>{
 await p.setViewportSize({width:1158,height:901})
 await go('&dpi=1')
 for(let i=0;i<6;i++){
   for(let k=0;k<2;k++){
      await use(i,k)
      const res=[]
      for(let j=0;j<cases.length;j++){
         const r=await p.evaluate(invariant,{i,k,t:cases[j],rate:30,full:j===1})
         res.push(r)
      }
      const freq=[]
      for(const rate of [30,60,120]){
        const r=await p.evaluate(invariant,{i,k,t:'地球，收到请回答！',rate})
        freq.push(r)
      }
      const delta=q=>(Math.max(...freq.map(r=>r[q]))-Math.min(...freq.map(r=>r[q])))/Math.min(...freq.map(r=>r[q]))
      const diff=+delta('last').toFixed(4),endDiff=+delta('duration').toFixed(4)
      show([i,k,'events',res.reduce((n,q)=>n+q.n,0),'timings',freq.map(t=>t.last),diff,endDiff])
      assert(diff<.05&&endDiff<.05)
      stats.rates.push({i,k,line:'地球，收到请回答！',diff,endDiff,measures:freq})
      stats.cases.push(...res)
      fs.writeFileSync(path.join(test,'logic.json'),JSON.stringify(stats))
   }
 }
 const order=[...Array(12)].map((_,j)=>[j%6,Math.floor(j/6)])
 await p.evaluate(()=>TEST.fill('地球，收到请回答！'))
 await step(999)
 for(let j=0;j<36;j++){
   const [i,k]=order[j%12]
   await use(i,k)
   const v=await state()
   assert.equal(v.i,i);assert.equal(v.k,k)
   assert.equal(v.remaining,9)
   assert.equal(v.waiting[0],'地球，收到请回答！')
   stats.memory.push([i,k,v.mem.geometries,v.mem.textures,v.calls])
 }
 const deltas=stats.memory.slice(24).map((q,j)=>[q[2]-stats.memory[j+12][2],q[3]-stats.memory[j+12][3]])
 stats.memoryDelta=deltas
 show(['cycle deltas',deltas])
 fs.writeFileSync(path.join(test,'logic.json'),JSON.stringify(stats))
 assert(deltas.every(([g,t])=>g<=3&&t<=1))
 console.log('All ordered shots, paragraph conservation, timings and switch cycles passed.')
}).catch(e=>{console.error(e);process.exitCode=1})

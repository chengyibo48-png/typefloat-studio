// Real input, reproducible time. Verify idle sharpening and geometry lock.
const {run}=require('./lab.cjs'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {test}=require('./paths.cjs')
const report={rows:[],interrupts:[],memory:[]}
run(async({p,go,step,use,state,click,point})=>{
 await p.setViewportSize({width:1158,height:848})
 await go()
 const jump=async n=>{await step(n);return state()}
 const compact=s=>[s.finish.phase,s.dpr,s.finish.factor]
 for(let j=0;j<12;j++){
   await use(j>>1,j%2);await jump(100)
   for(const z of [1,1.6,2.625]){
     const s=await state()
     await p.evaluate(([x,y,z])=>TEST.view(x,y,z),[...s.view.slice(0,2),z])
     const first=await jump(20),a=await jump(348),b=await jump(190)
     assert.equal(b.finish.phase,'detail');assert(b.dpr>b.finish.base)
     const movement=Math.max(...Object.keys(first.projected).map(n=>Math.hypot(first.projected[n].x-b.projected[n].x,first.projected[n].y-b.projected[n].y)))
     const cam=Math.max(...first.view.map((q,l)=>Math.abs(q-b.view[l])))
     assert(cam<.00001)
     const at=await p.evaluate(()=>TEST.projectedBox())
     await p.mouse.move(82,128);await p.mouse.down();const c=await jump(17)
     assert.equal(c.finish.factor,0);assert.equal(c.dpr,c.finish.base)
     await p.mouse.move(91,128);await p.mouse.up();await jump(65)
     report.rows.push({j,z,first:compact(first),transition:compact(a),settled:compact(b),drag:compact(c),cam,movement,at})
   }
   await use((j+2)%12>>1,j%2);await use(j>>1,j%2)
   const after=[168,372,651][j%3]
   await p.evaluate(()=>TEST.fill('镜头别跑！'));await jump(7);await jump(72);await jump(after)
   await p.evaluate(()=>TEST.fresh())
   const from=await state()
   await click('trigger');const busy=await jump(17)
   assert.equal(busy.finish.factor,0)
   const result=await p.evaluate(()=>{
     for(let k=0;k<320&&TEST.inspect().state!=='empty';k++)TEST.step(25,false)
     TEST.step(612);TEST.step(650)
     return TEST.inspect()
   })
   assert.equal(result.events.filter(e=>e.event==='out').map(e=>e.c).join(''),'镜头别跑！')
   assert.equal(result.state,'empty');assert(result.framing[3])
   report.interrupts.push({j,after,phase:from.finish.phase,first:busy.finish.phase,final:result.finish.phase,view:result.view})
   console.log('focus',j,after,from.finish.phase,busy.finish.phase)
 }
 for(let j=0;j<3;j++){
    let pass=[]
    for(let i=0;i<12;i++){
      await use(i>>1,i%2);await jump(596)
      const s=await state();pass.push([s.mem.geometries,s.mem.textures])
    }
    report.memory.push(pass)
 }
 assert.deepEqual(report.memory[2],report.memory[1])
 fs.writeFileSync(path.join(test,'polish.json'),JSON.stringify(report,null,1))
}).catch(e=>{console.error(e);process.exitCode=1})

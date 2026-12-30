// Same moving scene under three settings, alternating their order for thermal drift.
const {run}=require('./lab.cjs'),fs=require('node:fs'),path=require('node:path'),{test}=require('./paths.cjs')
const set=process.argv.includes('adaptive')
const plan=set?[['auto',0,'']]:[['full',1.24,'drop-shadow(0px 9px 7px #152c432e) drop-shadow(0 22px 22px #27383e26)'],['soft',1.24,'drop-shadow(0px 13px 12px #142d433e)'],['fine',1.065,'drop-shadow(0px 13px 12px #142d433e)']]
const data=[]
run(async({p,base,errors,requests})=>{
 await p.setViewportSize({width:1158,height:848})
 await p.goto(base+'?qa=1')
 await p.waitForFunction(()=>window.ready)
 await p.keyboard.press('m')
 for(const id of [3,11,2,8]){
   await p.evaluate(n=>TEST.select(n>>1,n%2),id)
   await p.waitForTimeout(800)
   for(const [key,ratio,filter] of id===11||id===8?plan.slice().reverse():plan){
      await p.evaluate(({ratio,filter})=>{
         if(ratio){TEST.setResolution(ratio);document.querySelector('#display').style.filter=filter}
         TEST.fresh();TEST.fill('今天也要准时快乐下班'.repeat(6),5)
      },{ratio,filter})
      await p.waitForFunction(()=>TEST.inspect().state==='ready')
      await p.keyboard.press('Space')
      await p.waitForFunction(()=>TEST.inspect().state==='empty')
      const measure=await p.evaluate(()=>{
         const samples=TEST.samples().filter(t=>t[5]==='shoot')
         const x=samples.slice(1).map((v,i)=>v[6]-samples[i][6]).slice(24).sort((a,b)=>a-b)
         const pick=j=>+x[Math.floor(x.length*j)].toFixed(2)
         return [x.length,pick(.5),pick(.95),pick(.99),x.filter(t=>t>25).length]
      })
      console.log(id,key,measure)
      data.push({id,key,measure});fs.writeFileSync(path.join(test,set?'active-fps.json':'shadow-study.json'),JSON.stringify({data,errors,requests},null,2))
   }
 }
}).catch(e=>{console.error(e);process.exitCode=1})

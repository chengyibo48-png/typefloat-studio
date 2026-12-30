const {run,show}=require('./lab.cjs'),{test}=require('./paths.cjs'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
const probes=[[1158,901],[1024,600],[390,844],[844,390],[320,560],[1366,768],[1920,1080],[768,1024],[684,536],[580,366],[432,768]]
const rows=[]
run(async({p,go})=>{
 await go('&dpi=1')
 for(let [w,h] of probes){
    await p.setViewportSize({width:w,height:h})
    await p.waitForFunction(([w,h])=>TEST.inspect().size[0]===w&&TEST.inspect().size[1]===h,[w,h])
    const res=await p.evaluate(([w,h])=>{
       const results=[]
       const tick=(dt=667,n=1)=>{for(let f=0;f<n;f++)TEST.step(dt/n,false)}
       const press=k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}))
       const stage=document.querySelector('#stage')
       function tap(k){stage.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}))}
       const visible=()=>{
          const [a,b,c,d]=TEST.projectedBox()
          return [a,b,+(w-c).toFixed(2),+(h-d).toFixed(2)]
       }
       for(let j=0;j<12;j++){
          TEST.fresh()
          TEST.select(j>>1,j%2)
          tap('0');tick()
          for(let rev=0;rev<2;rev++){
             if(rev)tap('b')
             const text='今天就到这里！'
             TEST.fresh();TEST.fill(text)
             tick(1340,3)
             const start=visible(),check=TEST.inspect()
             if(rev!==(Math.cos(check.view[0])<0?1:0))throw Error('orientation')
             if(check.waiting.length!==1||check.waiting[0]!==text||check.remaining!==text.length)throw Error('sentence missing')
             TEST.tap('trigger');tick(215,8);const first=visible()
             tick(587,18);const mid=visible()
             tick(3001,90);const end=visible()
             const q=TEST.inspect()
             if(q.state!=='empty'||q.events.filter(e=>e.event==='land').length!==1||
                q.events.filter(e=>e.event==='out').map(e=>e.c).join('')!==text)throw Error('incomplete shot '+[j,w,h,rev])
             results.push({j,w,h,rev,start,first,mid,end,margin:Math.min(...start,...first,...mid,...end)})
          }
       }
       return results
    },[w,h])
    rows.push(...res)
    show([w,h,Math.min(...res.map(q=>q.margin)),res.filter(q=>q.margin<0).map(q=>[q.j,q.rev,q.margin])])
 }
 fs.writeFileSync(path.join(test,'bounds.json'),JSON.stringify(rows))
 assert(rows.every(x=>x.margin>=0))
}).catch(e=>{console.error(e);process.exitCode=1})

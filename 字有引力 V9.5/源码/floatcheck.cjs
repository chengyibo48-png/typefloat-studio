const {run}=require('./lab.cjs'),{test}=require('./paths.cjs')
const fs=require('node:fs'),path=require('path'),assert=require('node:assert/strict')
const wells=['post','soda','press','luna','flora','radio'].map(name=>require('./data/'+name+'.json').info.well)
run(async({p,go})=>{
 await go('&dpi=1')
 let result=[]
 for(let d=0;d<12;d++){
   const cases=await p.evaluate(({d,w})=>{
     TEST.select(d>>1,d%2);TEST.step(765,false)
     const edges=w.outline.map(([x,y],j)=>{
       let [u,v]=w.outline[(j+1)%w.outline.length]
       const length=Math.hypot(v-y,u-x)
       if(length<.00001)return null
       const a=-(v-y)/length,b=(u-x)/length,t=a*(x-w.x)+b*(y-w.y)
       return t>0?[-a,-b,-t]:[a,b,t]
     }).filter(v=>v&&v[2]<-.01)
     const out=[]
     for(let n of [1,5,7,12,13,22,36,68,99,100]){
       TEST.fresh()
       let s=Array.from({length:n},(_,i)=>String.fromCodePoint(0x4e00+(i+7)*3)).join('')
       TEST.fill(s,708)
       let clearance=999,overlap=0,count=0,disp=0,start=null
       for(let j=0;j<81;j++){
          TEST.step([42,16.6,37,25,24,40][j%6],false)
          const q=TEST.inspect().contents
          if(j===23&&q.filter(c=>c.visible).length!==n)throw Error('lost '+d+' '+n)
          if(j===31)start=q
          if([32,49,62].includes(j))TEST.tap('tank')
          if(j===35||j===52){
             const target=document.querySelector('#stage')
             for(const [name,x,y] of [['pointerdown',43,306],['pointermove',233,376],['pointerup',233,376]]){
                target.dispatchEvent(new PointerEvent(name,{button:0,pointerType:'mouse',isPrimary:true,bubbles:true,pointerId:1,clientX:x,clientY:y}))
             }
          }
          for(let u=0;u<n;u++){
             const c=q[u]
             if(!c.visible)continue
             count++
             if(!isFinite(c.showX+c.showY+c.s+c.t)||c.s<=0)throw Error('invalid glyph')
             for(const [a,b,v] of edges)clearance=Math.min(clearance,a*c.showX+b*c.showY-v-c.s*.56)
             if(j<25)continue
             if(start)disp=Math.max(disp,Math.hypot(c.x-start[u].x,c.y-start[u].y)/c.r)
             for(let v=0;v<u;v++){
                const b=q[v]
                const dist=Math.hypot(b.showX-c.showX,b.showY-c.showY)
                overlap=Math.max(overlap,1-dist/(.52*(b.s+c.s)))
             }
          }
       }
       out.push({d,n,count,clearance,overlap,disp})
     }
     return out
   },{d,w:wells[d>>1]})
   result.push(...cases)
 }
 const b={n:result.length,checks:result.reduce((a,e)=>a+e.count,0),min:Math.min(...result.map(c=>c.clearance)),max:Math.max(...result.map(c=>c.overlap)),moved:Math.min(...result.map(c=>c.disp))}
 fs.writeFileSync(path.join(test,'float.json'),JSON.stringify({summary:b,cases:result},null,2))
 console.log(b,result.filter(c=>c.clearance<-.001||c.overlap>.03).slice(0,3))
 assert(b.min>-.001&&b.max<.03&&b.moved>.02)
}).catch(e=>{console.error(e);process.exitCode=1})

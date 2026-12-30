// Verify the sound of closing punctuation separately from sentence splitting.
const {run}=require('./lab.cjs'),{test}=require('./paths.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const lines=['出发吗？','出发吗？”','出发吗？！』）','等等……','好！！！','温度3.14度。','测量２.５米。']
run(async({p,go,errors,requests,br})=>{
 await go('&dpi=1')
 const rows=[]
 for(let e=0;e<12;e++){
   const checks=await p.evaluate(async({e,lines})=>{
     const scores=lines.map(t=>TEST.score(t,e>>1,e&1))
     const cues=scores.map(s=>s.map(q=>q.cue))
     const titles=scores.map(s=>s.map(q=>q.c).join(''))
     const rate=44100
     async function render(score){
       let time=80
       const events=score.map((q,j)=>{
         const t=time;time+=q.gap
         return [t,e>>1,e&1,'shot',j,q.kind,q.interval,q.cue,.14,.43,385]
       })
       const land=time+560
       events.push([land,e>>1,e&1,'land',events.length-1,'last',150,'',.43])
       const clip=atob(await TEST.soundtrack(events,(land+720)/1000,2))
       function rms(start,end){
         let sum=0,n=0
         for(let j=Math.round(start*rate/1000)*4;j<Math.round(end*rate/1000)*4;j+=2){
           const unsigned=clip.charCodeAt(j)+256*clip.charCodeAt(j+1)
           const x=unsigned>32767?unsigned-65536:unsigned
           sum+=x*x;n++
         }
         return Math.sqrt(sum/n)/32768
       }
       return {end:rms(land,land+540),levels:events.slice(0,-1).map(a=>rms(a[0],a[0]+100))}
     }
     const dynamics=[]
     for(const j of [1,2,3,4])dynamics.push(await render(scores[j]))
     return {titles,cues,dynamics}
   },{e,lines})
   const {titles,cues,dynamics}=checks
   assert.deepEqual(titles,lines)
   assert.deepEqual(cues[1].slice(-2),['ask','comma'])
   assert.deepEqual(cues[2].slice(-4),['ask','pop','comma','comma'])
   assert.deepEqual(cues[3].slice(-2),['rest','rest'])
   assert.deepEqual(cues[4].slice(-3),['pop','pop','pop'])
   for(const j of [5,6]){
     assert.equal(cues[j][3],'join')
     assert.notEqual(cues[j][4],'lead')
     assert.equal(cues[j].at(-1),'rest')
   }
   for(const track of dynamics)assert(track.end>.0001&&track.levels.every(v=>Number.isFinite(v)&&v<.95))
   const last=dynamics[3].levels
   assert(last.at(-1)<last[1],'extra punctuation should taper')
   rows.push({e,cues,dynamics})
 }
 const report={browser:br.version(),lines,rows,passed:!errors.length&&!requests.length&&rows.length===12,errors,requests}
 fs.writeFileSync(path.join(test,'articulation.json'),JSON.stringify(report,null,1)+'\n')
 console.log(rows.length,'skins ×',lines.length,'lines. Quotes, repeated marks and decimals verified.')
 assert(report.passed)
}).catch(e=>{console.error(e);process.exitCode=1})

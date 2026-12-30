// Matched text, independent rendering for each length, including the full 100 graphemes.
// Mono integrated K-weighted estimate at 44.1 kHz. Interpolated peak is a headroom
// check, not a standards-certified meter. No operating system sound settings involved.
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const {run}=require('./lab.cjs'),{test}=require('./paths.cjs'),{stem,wav}=require('./listen.cjs')
const rate=44100,db=x=>10*Math.log10(Math.max(1e-12,x)),rnd=x=>Math.round(x*100)/100
function weight(a,hp=false){
 const w=Math.tan(Math.PI*(hp?38.13547087602444:1681.974450955533)/rate),q=hp?.5003270373238773:.7071752369554196
 const d=1+w/q+w*w,b1=2*(w*w-1)/d,b2=(1-w/q+w*w)/d
 const v=Math.pow(10,3.99984385397/20),m=v**.499666774
 const c=hp?[1,-2,1]:[(v+m*w/q+w*w)/d,2*(w*w-v)/d,(v-m*w/q+w*w)/d]
 const y=new Float64Array(a.length)
 for(let k=0;k<a.length;k++)y[k]=c[0]*a[k]+c[1]*(a[k-1]||0)+c[2]*(a[k-2]||0)-b1*(y[k-1]||0)-b2*(y[k-2]||0)
 return y
}
function measure(pcm){
 let a=new Float64Array(pcm.length/2),peak=0,edge=0,sum=0,zero=0,hot=0
 for(let j=0;j<a.length;j++){
    let x=pcm.readInt16LE(j*2)/32768;a[j]=x
    sum+=x*x;edge+=(x-(a[j-1]||0))**2
    peak=Math.max(peak,Math.abs(x))
    zero+=x;if(Math.abs(x)>.9898)hot++
 }
 let over=peak
 for(let j=1;j<a.length-2;j++){
   if(Math.max(Math.abs(a[j]),Math.abs(a[j+1]))<peak*.7)continue
   let p=a[j-1],b=a[j],c=a[j+1],q=a[j+2]
   for(let t=.25;t<1;t+=.25)over=Math.max(over,Math.abs(b+.5*t*((c-p)+t*(2*p-5*b+4*c-q+t*(3*(b-c)+q-p)))))
 }
 const y=weight(weight(a),true)
 const energy=[],h=rate/10
 for(let j=0;j+h<=y.length;j+=h){
   let z=0
   for(let k=j;k<j+h;k++)z+=y[k]**2
   energy.push(z/h)
 }
 const mean=t=>t.reduce((v,x)=>v+x,0)/Math.max(1,t.length)
 const blocks=[]
 for(let i=3;i<energy.length;i++){
   let n=mean(energy.slice(i-3,i+1))
   if(db(n)-.691>=-70)blocks.push(n)
 }
 const gate=mean(blocks)*.1,level=db(mean(blocks.filter(v=>v>=gate)))-.691
 return {level:rnd(level),samplePeak:rnd(2*db(peak)),interpolatedPeak:rnd(2*db(over)),rms:rnd(db(sum/a.length)),difference:rnd(db(edge/sum)),minDC:rnd(2*db(Math.abs(zero/a.length))),hot,seconds:rnd(a.length/rate)}
}
const lengths=[1,7,100,'load','story','empty']
if(require.main===module)run(async({p,go})=>{
  await go('&dpi=1')
  const baseline=process.argv.includes('before'),tune=process.argv.includes('tune'),rows=[],legacy=baseline?'before':'after'
  const all=[]
  for(let e=0;e<12;e++){
   const i=e>>1,k=e%2,table={}
   for(const n of lengths){
    const data=await p.evaluate(async ([i,k,n])=>{
      const ev=[],s=(ms,name,...args)=>ev.push([ms,i,k,name,...args])
      if(n==='load'){s(79,'fill');s(779,'lock')}
      else if(n==='story'||n==='empty')s(79,n)
      else{
         const t=n===1?'夏':n===7?'今天就到这里！':'沿着海岸听见夏天，风里有好消息，去走走吧，'.repeat(5).slice(0,99)+'！'
         const score=TEST.score(t,i,k)
         if(score.length!==n)throw Error('test string length')
         s(75,'press')
         let at=315
         for(const [j,q] of score.entries()){
            s(at,'shot',j,q.kind,q.interval,q.cue)
            if(j!==score.length-1)at+=q.gap
         }
         s(at+(n===100?423:582),'land',n-1,'last')
      }
      return await TEST.soundtrack(ev,ev[ev.length-1][0]*.001+.99)
    },[i,k,n])
    const pcm=Buffer.from(data,'base64'),m=table[n]=measure(pcm)
    if(n===7)all.push(pcm.subarray(2*Math.floor(rate*.25),2*Math.floor(rate*1.36)))
   }
   const row={name:stem(i,k),...table}
   rows.push(row)
   console.log(row.name,...lengths.map(n=>table[n].level),'P',Math.max(...lengths.map(n=>table[n].interpolatedPeak)),'edge',table[100].difference)
  }
  const spread=Object.fromEntries(lengths.map(n=>{
   const m=rows.map(r=>r[n].level)
   return [n,rnd(Math.max(...m)-Math.min(...m))]
  }))
  const report={method:'Mono 44.1 kHz, estimated K-weighted gated loudness and 4x cubic interpolation peak, dB',spread,rows}
  fs.writeFileSync(path.join(test,'acoustic-'+legacy+'.json'),JSON.stringify(report,null,2))
  fs.writeFileSync(path.join(test,'acoustic-'+legacy+'.wav'),wav(Buffer.concat(all)))
  console.log('SPREAD',spread)
  if(!baseline&&!tune){
     for(const a of rows)for(const n of lengths){assert.equal(a[n].hot,0);assert.ok(a[n].interpolatedPeak<=-1);assert.ok(a[n].level>-54)}
     assert.ok(spread[7]<2.5 && spread[100]<2.5)
  }
}).catch(e=>{console.error(e);process.exitCode=1})
module.exports={measure,weight}

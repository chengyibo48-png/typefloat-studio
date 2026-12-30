// node expression.cjs [final] — score and render the production instrument offline.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {run}=require('./lab.cjs'),{test,gallery}=require('./paths.cjs'),{stem,wav,fold}=require('./listen.cjs')
const rate=44100, at=ms=>Math.round(ms*rate/1000), round=n=>+n.toFixed(6)
const repeat='哈'.repeat(24), marks=['。','？','！'], phrase='真的要出发'
const excerpt='把海边吹过的风，装进出发那天的行李。'
const win=at(60), lag=at(3)
const avg=a=>round(a.reduce((x,y)=>x+y,0)/a.length)
function part(data,start,n=win){
  const z=data.subarray(at(start),at(start)+n)
  assert.equal(z.length,n)
  const mean=z.reduce((a,b)=>a+b,0)/n
  const x=Float64Array.from(z,v=>(v-mean)/32768),e=new Float64Array(n+1)
  for(let i=0;i<n;i++)e[i+1]=e[i]+x[i]*x[i]
  const db=round(10*Math.log10(e[n]/n))
  assert(db> -70,'Near-silent output at '+start+' ms')
  return {x,e,db}
}
// Correlate only the common span. Multiplying one recording by a constant
// cannot distinguish its timbre here. Small start-time offsets are tolerated.
function corr(a,b){
  let best=-1
  for(let d=-lag;d<=lag;d++){
    const i=Math.max(d,0),j=Math.max(-d,0),n=a.x.length-Math.abs(d)
    const norm=Math.sqrt((a.e[i+n]-a.e[i])*(b.e[j+n]-b.e[j]))
    if(norm<1e-14)continue
    let t=0
    for(let k=0;k<n;k++)t+=a.x[i+k]*b.x[j+k]
    best=Math.max(best,t/norm)
  }
  return round(Math.min(1,best))
}
run(async({p,go,br,errors,requests})=>{
  await go('&dpi=1')
  const rows=[],audio=[],cuts=[]
  for(let e=0;e<12;e++){
    const i=e>>1,k=e&1,key=stem(i,k),texts=[repeat,...marks.map(v=>phrase+v)]
    if(e===3||e===10)texts.push(excerpt)
    const clips=await p.evaluate(async({i,k,texts})=>{
      const clips=[]
      for(const text of texts){
        const events=[],notes=TEST.score(text,i,k)
        let ms=80
        for(const [j,q] of notes.entries()){
          events.push([ms,i,k,'shot',j,q.kind,q.interval,q.cue])
          if(j+1<notes.length)ms+=q.gap
        }
        const land=ms+540
        events.push([land,i,k,'land',notes.length-1,'last'])
        const pcm=await TEST.soundtrack(events,(land+720)/1000,2)
        clips.push({pcm,land,shots:events.slice(0,-1).map(q=>q[0]),cues:notes.map(q=>q.cue)})
      }
      return clips
    },{i,k,texts})
    let peak=0
    for(const [j,c] of clips.entries()){
      assert.equal(c.shots.length,Array.from(texts[j]).length)
      assert(c.cues.every(Boolean),'Missing q.cue')
      assert(c.shots.every((t,m)=>m===0||at(t-c.shots[m-1])>=win))
      const b=fold(Buffer.from(c.pcm,'base64'))
      c.data=new Int16Array(b.buffer,b.byteOffset,b.length/2)
      for(const x of c.data)peak=Math.max(peak,Math.abs(x))
      part(c.data,c.land,at(250))
    }
    assert(peak<Math.round(.99*32767),key+' output hits PCM clamp')
    const [long,...tails]=clips
    const onsets=long.shots.map(t=>part(long.data,t))
    const compare=step=>onsets.slice(step).map((v,j)=>corr(v,onsets[j]))
    const adjacent=compare(1),skipOne=compare(2),maxCorr=Math.max(...adjacent,...skipOne)
    // Check the shared prefix with a tiny tolerance for 16-bit rounding
    // in separate offline contexts. Only the final punctuation changes.
    const prefix=tails[0].shots.at(-1)
    let prefixResidualDB=-150
    assert.deepEqual(tails.slice(0,3).map(x=>x.cues.at(-1)),['rest','ask','pop'])
    for(const c of tails.slice(1,3)){
      assert.deepEqual(c.shots,tails[0].shots)
      let err=0,signal=0
      for(let j=0;j<at(prefix);j++){
        err+=(c.data[j]-tails[0].data[j])**2;signal+=tails[0].data[j]**2
      }
      assert(signal>0)
      prefixResidualDB=Math.max(prefixResidualDB,10*Math.log10(err/signal))
    }
    const endings=tails.slice(0,3).map(c=>part(c.data,prefix,at(175)))
    const lands=tails.slice(0,3).map(c=>part(c.data,c.land,at(300)))
    const pairs=s=>[corr(s[0],s[1]),corr(s[0],s[2]),corr(s[1],s[2])]
    const stop=pairs(endings),land=pairs(lands)
    const ok=prefixResidualDB< -75&&Math.max(maxCorr,...stop,...land)<.9999
    rows.push({key,shots:onsets.length,adjacent:avg(adjacent),skipOne:avg(skipOne),
      maxCorr,minOnsetRmsDB:Math.min(...onsets.map(v=>v.db)),peakDB:round(20*Math.log10(peak/32768)),
      prefixResidualDB:round(prefixResidualDB),stop,land,ok})
    console.log(key,'adjacent',avg(adjacent),'alternate',avg(skipOne),'max',maxCorr,'prefix',round(prefixResidualDB),'punct',stop,'land',land,ok)
    if(clips.length===5){
      const data=clips[4].data
      audio.push(Buffer.from(clips[4].pcm,'base64'))
      cuts.push({key,seconds:data.length/rate})
    }
  }
  const report={browser:br.version(),sampleRate:rate,repeat,phrase,marks,
    method:'同字连发按实际节奏截取各字前 60 毫秒，含上一字余响。去直流后计算前后 3 毫秒内最高归一化波形相关，统计相邻和隔字。maxCorr 为这两组最大值。',
    punctuation:'同一种子独立渲染三次，标点前波形残差须低于原信号 75 dB，显示下限 −150 dB。stop 和 land 分别取标点起音后 175 毫秒和落稳起音后 300 毫秒的相关，顺序为句号对问号、句号对叹号、问号对叹号。',
    limits:'相关达到 0.9999 时标记疑似波形复用。相关值受余响、音高及时间变动影响，不能直接评价舒适度或自然度。',
    rows,errors,requests,passed:rows.every(r=>r.ok)&&!errors.length&&!requests.length}
  fs.writeFileSync(path.join(test,'expression.json'),JSON.stringify(report,null,1)+'\n')
  fs.writeFileSync(path.join(test,'expression.wav'),wav(fold(Buffer.concat(audio))))
  if(process.argv.includes('final'))fs.writeFileSync(path.join(gallery,'两款长句试听.wav'),wav(Buffer.concat(audio),rate,2))
  console.log(excerpt,cuts)
  assert(report.passed)
}).catch(err=>{console.error(err);process.exitCode=1})

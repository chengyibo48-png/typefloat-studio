// node stereo-check.cjs [final] — offline LR PCM, no loudspeaker routing.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run}=require('./lab.cjs'),{stem}=require('./listen.cjs'),{test}=require('./paths.cjs')
const rate=44100,text='晚风从窗边吹过。',probe=80,start=880,from=.12,to=.50,duration=400
const frame=ms=>Math.round(ms*rate/1000),round=x=>+x.toFixed(5),db=x=>10*Math.log10(Math.max(x,1e-15))

// Balance is signed normalized power difference: -1 left, 0 center, +1 right.
function analyze(data){
  const measure=(first,last)=>{
    let l=0,r=0,m=0,peak=0
    for(let j=2*first;j<2*last;j+=2){
      const a=data[j]/32768,b=data[j+1]/32768
      l+=a*a;r+=b*b;m+=(a+b)**2*.25
      peak=Math.max(peak,Math.abs(a),Math.abs(b))
    }
    const power=l+r
    return {power,balance:(r-l)/(power||1),LRdB:db(l)-db(r),
      monoDB:db(2*m/(power||1)),peakDB:db(peak*peak),clamped:peak>=Math.round(.99*32767)/32768}
  }
  const phrase=measure(frame(start),data.length/2)
  const entire=measure(0,data.length/2)
  // Inspect a solitary launch separately. Repeated launches conceal the pan
  // curve of the first letter when their tails overlap.
  const fine=[]
  for(let ms=0;ms<duration;ms+=5){
    const w=measure(frame(probe+ms),frame(probe+ms+5))
    fine.push({ms,power:w.power,balance:w.balance})
  }
  const gate=Math.max(...fine.map(x=>x.power))*.001
  const active=fine.filter(x=>x.power>gate)
  assert(active.length>=4&&phrase.power>0,'Insufficient audible frames')
  let largest=0
  for(let j=1;j<active.length;j++)if(active[j].ms-active[j-1].ms===5)
    largest=Math.max(largest,Math.abs(active[j].balance-active[j-1].balance))
  const bands=[0,35,85,155,245,400].slice(1).map((end,i)=>{
    const begin=[0,35,85,155,245][i],a=active.filter(t=>t.ms>=begin&&t.ms<end)
    const e=a.reduce((z,w)=>z+w.power,0)
    return e?round(a.reduce((z,w)=>z+w.balance*w.power,0)/e):null
  })
  return {balance:round(phrase.balance),leftMinusRightDB:round(phrase.LRdB),
    monoDB:round(phrase.monoDB),peakDB:round(entire.peakDB),clamped:entire.clamped,
    bands,largest5msStep:round(largest),activeWindows:active.length}
}
function follows(channel,side){
  const values=channel.bands.filter(x=>x!==null).map(x=>side*x)
  return values.length>=3&&values[0]>0&&values.at(-1)>values[0]+.02&&
    values.slice(1,-1).some(x=>x>values[0]+.005&&x<values.at(-1)-.005)&&channel.largest5msStep<.22
}
run(async({go,p,br,errors,requests})=>{
  await go('&dpi=1')
  const rows=[]
  for(let e=0;e<12;e++){
    const i=e>>1,k=e&1,key=stem(i,k)
    const clips=await p.evaluate(async({i,k,text,probe,start,from,to,duration})=>{
      const notes=TEST.score(text,i,k),clips=[]
      for(const side of [-1,1,0]){
        let t=start
        const shot=(ms,j,q)=>[ms,i,k,'shot',j,q.kind,q.interval,q.cue,...(side?[side*from,side*to,duration]:[])]
        const events=[shot(probe,0,notes[0])]
        for(const [j,q] of notes.entries()){
          events.push(shot(t,j,q))
          if(j<notes.length-1)t+=q.gap
        }
        const seconds=(t+800)/1000
        clips.push({seconds,pcm:await TEST.soundtrack(events,seconds,2)})
      }
      return clips
    },{i,k,text,probe,start,from,to,duration})
    const [left,right,implicit]=clips.map(({seconds,pcm})=>{
      const b=Buffer.from(pcm,'base64')
      assert.equal(b.length,Math.ceil(seconds*rate)*4,key+' expected two PCM16 channels')
      return analyze(new Int16Array(b.buffer,b.byteOffset,b.length/2))
    })
    const checks={
      directed:left.balance<-.02&&right.balance>.02&&implicit.balance<-.02,
      continuous:follows(left,-1)&&follows(right,1),
      foldDown:[left,right,implicit].every(x=>x.monoDB>=-4.5),
      unclipped:[left,right,implicit].every(x=>!x.clamped)
    }
    const ok=Object.values(checks).every(Boolean)
    rows.push({key,left,right,implicit,checks,ok})
    console.log(key,left.leftMinusRightDB,right.leftMinusRightDB,implicit.leftMinusRightDB,left.bands,right.bands,
      left.largest5msStep,right.largest5msStep,ok?'OK':Object.keys(checks).filter(k=>!checks[k]).join(','))
  }
  const report={browser:br.version(),text,rate,channels:2,format:'PCM16 interleaved LR',probe,start,from,to,duration,
    method:'每款以相同初始种子分别渲染左行、右行与省略声像参数三组。80 ms 单独发首字以观察移动，880 ms 开始按原节奏连续发射，不含装填和落稳声。',
    balance:'连续段 (R²−L²)/(R²+L²)，正为右，负为左。左右镜像及默认左向的绝对偏移须大于 0.02。leftMinusRightDB 是左相对右的能量差。',
    motion:'首字后按 0、35、85、155、245、400 ms 分段，忽略低于最响 5 ms 窗口 30 dB 的弱尾，按能量加权。左右两种轨迹须从指定方向向外移动超过 0.02，并出现中间值。连续 5 ms 窗间的最大平衡变化须低于 0.22。此项是能量轨迹检查。',
    foldDown:'连续段 (L+R)/2 能量相对两声道平均能量不低于 −4.5 dB。全段 PCM 峰值检查是否触达输出钳位，不代表硬件扬声器或耳机的实测结果。',
    rows,errors,requests,passed:rows.every(x=>x.ok)&&!errors.length&&!requests.length}
  fs.writeFileSync(path.join(test,'stereo-check.json'),JSON.stringify(report,null,1)+'\n')
  assert(report.passed)
}).catch(err=>{console.error(err);process.exitCode=1})

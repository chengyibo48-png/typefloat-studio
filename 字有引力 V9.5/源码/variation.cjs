// node variation.cjs             Compare the matching 4.36 s previews made by listen.cjs.
// node variation.cjs --selftest Compare V9.4 with itself, without writing a report.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {gallery,test,out}=require('./paths.cjs')
const rate=44100, duration=3072, lag=Math.round(rate*.005), fftSize=4096
const oldDir=path.join(gallery,'上版试听'), newDir=path.join(gallery,'试听')
const self=process.argv.includes('--selftest')
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const old=read(path.join(oldDir,'ears.json')), current=path.join(test,'ears.json')
const next=self?old:read(fs.existsSync(current)?current:path.join(out,'验收','ears.json'))
const avg=a=>a.reduce((sum,x)=>sum+x,0)/a.length, round=x=>+x.toFixed(5)
const metrics=['adjacent','skipOne','highDB','burstPct']
const means=rows=>Object.fromEntries(metrics.map(k=>[k,round(avg(rows.map(x=>x[k])))]))

// Fraction of onset power from 3 to 8 kHz. Taper the outer 4 ms, then zero-pad.
function highPower(x){
  const a=new Float64Array(fftSize), b=new Float64Array(fftSize)
  for(let i=0;i<x.length;i++){
    const taper=Math.min(1,Math.min(i,x.length-1-i)/(rate*.004))
    a[i]=x[i]*(.5-.5*Math.cos(Math.PI*taper))
  }
  for(let i=1,j=0;i<fftSize;i++){
    let m=fftSize>>1
    for(;j&m;m>>=1) j^=m
    j^=m
    if(i<j)[a[i],a[j]]=[a[j],a[i]]
  }
  for(let n=2;n<=fftSize;n*=2)for(let k=0;k<n/2;k++){
    const cos=Math.cos(-2*Math.PI*k/n),sin=Math.sin(-2*Math.PI*k/n)
    for(let i=k;i<fftSize;i+=n){
      const j=i+n/2, u=a[j]*cos-b[j]*sin, v=a[j]*sin+b[j]*cos
      a[j]=a[i]-u; b[j]=b[i]-v; a[i]+=u; b[i]+=v
    }
  }
  let all=0, band=0
  for(let i=1;i<=fftSize/2;i++){
    const hz=i*rate/fftSize,p=(a[i]**2+b[i]**2)*(i===fftSize/2?.5:1)
    all+=p
    if(hz>=3000&&hz<8000)band+=p
  }
  return 10*Math.log10(Math.max(1e-15,band/all))
}
function onset(wav,ms){
  const at=Math.round(ms*rate/1000), x=new Float64Array(duration)
  for(let i=0;i<duration;i++)x[i]=wav.readInt16LE(44+2*(at+i))/32768
  const dc=avg(x), e=new Float64Array(duration+1)
  let peak=0
  for(let i=0;i<x.length;i++){
    x[i]-=dc
    e[i+1]=e[i]+x[i]*x[i]
    if(i+1>=lag)peak=Math.max(peak,e[i+1]-e[i+1-lag])
  }
  assert(e[duration]/duration>1e-7,'Near silent onset, cannot compare at '+ms+' ms')
  return {x,e,highDB:highPower(x),burstPct:100*peak/e[duration]}
}
// Zero-mean onset windows. For each lag normalize using only overlapping energies.
function similarity(a,b){
  let best=-1
  for(let d=-lag;d<=lag;d++){
    const i=Math.max(0,d),j=Math.max(0,-d),n=duration-Math.abs(d)
    const norm=Math.sqrt((a.e[i+n]-a.e[i])*(b.e[j+n]-b.e[j]))
    if(norm<1e-15)continue
    let sum=0
    for(let k=0;k<n;k++)sum+=a.x[i+k]*b.x[j+k]
    best=Math.max(best,sum/norm)
  }
  return Math.min(1,best)
}
function measure(dir,{key,fx}){
  const wav=fs.readFileSync(path.join(dir,key+'.wav'))
  assert.equal(wav.toString('ascii',0,4),'RIFF')
  assert.equal(wav.toString('ascii',36,40),'data')
  assert.deepEqual([wav.readUInt16LE(20),wav.readUInt16LE(22),wav.readUInt32LE(24),wav.readUInt16LE(34),wav.length],[1,1,rate,16,44+rate*4.36*2])
  const events=fx.filter(x=>x[3]==='shot')
  assert.deepEqual(events.map(x=>x[4]),[0,1,2,3,4,5,6])
  const windows=events.slice(0,6).map(([ms],i)=>{
    assert((events[i+1][0]-ms)*rate/1000>=duration,'Overlapping event windows')
    return onset(wav,ms)
  })
  const compare=step=>windows.slice(step).map((z,i)=>similarity(windows[i],z))
  const pairs=compare(1), alternate=compare(2)
  return {adjacent:round(avg(pairs)),skipOne:round(avg(alternate)),pairs:pairs.map(round),
    highDB:round(avg(windows.map(w=>w.highDB))),burstPct:round(avg(windows.map(w=>w.burstPct)))}
}
assert.equal(old.length,12)
assert.deepEqual(old.map(r=>r.key),next.map(r=>r.key))
const rows=old.map((r,i)=>({key:r.key,before:measure(oldDir,r),after:measure(self?oldDir:newDir,next[i])}))
const before=means(rows.map(r=>r.before)), after=means(rows.map(r=>r.after))
const report={
  method:'今天就到这里！的前六个字。按各版本事件时刻截取前 3072 个采样，约 69.66 毫秒。每款等权，排除感叹号。低于 −70 dBFS RMS 的片段不参与比较并报错。',
  adjacent:'五对相邻起音的平均归一化波形相关，去直流，允许前后 5 毫秒偏移。越高表示波形越相似。pairs 为逐对读数。',
  skipOne:'四对隔一个字的平均相关，检查两种声音交替重复。',
  highDB:'3 至 8 kHz 占起音总能量的比值，逐字转 dB 后取平均。数值越负，该频带占比越低。',
  burstPct:'起音内最强连续 5 毫秒的能量占比，逐字取平均，单位为百分比。越高表示能量越集中。',
  note:'测量包含前字余音。音高、瞬态和混响都能改变相关值。不能据此判断自然度、舒适度或听者偏好。',
  before,after,rows
}
for(const {key,before:a,after:b} of rows)console.log(key,...metrics.map(k=>a[k]+' → '+b[k]))
console.log({before,after})
if(self){
  assert.deepEqual(before,after)
  const tone=f=>Float64Array.from({length:duration},(_,i)=>Math.sin(2*Math.PI*f*i/rate))
  assert(highPower(tone(4000))>-.01&&highPower(tone(400))< -60)
  const buf=Buffer.alloc(44+2*duration)
  assert.throws(()=>onset(buf,0),/Near silent/)
  function pulse(scale,offset){
    for(let i=0;i<duration;i++)buf.writeInt16LE(Math.round(scale*Math.sin((i-offset)*.61)*Math.exp(-((i-offset)**2)/200)),44+2*i)
    return onset(buf,0)
  }
  const a=pulse(10000,901),b=pulse(5000,1080)
  assert(similarity(a,b)>.99999&&Math.abs(a.highDB-b.highDB)<.01&&Math.abs(a.burstPct-b.burstPct)<.01)
  console.log('Self-check passed. No report written.')
}else fs.writeFileSync(path.join(test,'variation.json'),JSON.stringify(report,null,1)+'\n')

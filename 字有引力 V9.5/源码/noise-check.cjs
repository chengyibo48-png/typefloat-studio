// node noise-check.cjs             Run after listen.cjs final (no browser needed here).
// node noise-check.cjs --selftest  Old recordings and synthetic controls only, no writes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const self=process.argv.includes('--selftest')
const out=path.resolve(process.env.TF_OUT||path.join(__dirname,'..')),test=path.join(__dirname,'test')
const oldDir=path.join(out,'展示','上版立体声'),newDir=path.join(out,'展示','立体声')
const rate=44100,N=1024,hop=N/4,at=t=>Math.round(t*rate/1000)
const avg=a=>a.reduce((sum,v)=>sum+v,0)/a.length,r=x=>+x.toFixed(7)
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const fields=['lowPct','bodyPct','presencePct','edgePct','airPct','flatness','upperFlatness','attackEdgePct']
const thresholds=[250,1000,3000,8000].map(hz=>Math.ceil(hz*N/rate))
const band=Array.from({length:N/2+1},(_,k)=>thresholds.filter(x=>x<=k).length)
const table=fn=>Float64Array.from({length:N},(_,i)=>fn(i))
const windowFn=table(i=>.5-.5*Math.cos(2*Math.PI*i/N))
const cos=table(i=>Math.cos(2*Math.PI*i/N)),sin=table(i=>-Math.sin(2*Math.PI*i/N))
const perm=table(i=>parseInt(i.toString(2).padStart(Math.log2(N),'0').split('').reverse().join(''),2))
const re=table(()=>0),im=table(()=>0),power=new Float64Array(N/2+1)

// Complex FFT of L + iR. Adding the powers of reflected bins cancels the
// cross-term, so channels never cancel as they might in a mono downmix.
function spectrum(pcm,pos){
  for(let i=0;i<N;i++){
    re[perm[i]]=pcm[2*(pos+i)]*windowFn[i]
    im[perm[i]]=pcm[2*(pos+i)+1]*windowFn[i]
  }
  for(let n=2;n<=N;n*=2)for(let k=0;k<n/2;k++){
    const c=cos[k*N/n],s=sin[k*N/n]
    for(let i=k;i<N;i+=n){
      const j=i+n/2,u=c*re[j]-s*im[j],v=s*re[j]+c*im[j]
      re[j]=re[i]-u;im[j]=im[i]-v;re[i]+=u;im[i]+=v
    }
  }
  for(let i=1;i<N/2;i++)
    power[i]=re[i]**2+im[i]**2+re[N-i]**2+im[N-i]**2
  power[N/2]=re[N/2]**2+im[N/2]**2
}
// A relative numerical floor preserves gain invariance, including weak tails.
function texture(lo,hi){
  let sum=0,log=0
  for(let j=lo;j<hi;j++)sum+=power[j]
  if(!sum)return [0,0]
  const mean=sum/(hi-lo)
  for(let j=lo;j<hi;j++)log+=Math.log(Math.max(1e-15,power[j]/mean))
  return [sum,Math.exp(log/(hi-lo))*sum]
}
function analyze(pcm,shoot,end){
  const energy=[0,0,0,0,0]
  const attacks=shoot.slice(0,6).map(()=>[0,0])
  let full=0,textureSum=0,upper=0,upperSum=0
  for(let pos=shoot[0];pos+N<=end;pos+=hop){
    spectrum(pcm,pos)
    const center=pos+N/2
    const cut=shoot.findIndex(x=>center>=x&&center<x+at(65))
    for(let j=1;j<=N/2;j++){
      const bin=band[j],p=power[j]
      energy[bin]+=p
      if(cut>=0&&cut<6){
        attacks[cut][0]+=p
        if(bin===3)attacks[cut][1]+=p
      }
    }
    const [w,f]=texture(Math.ceil(120*N/rate),thresholds[3])
    const [v,g]=texture(thresholds[1],thresholds[3])
    full+=w;textureSum+=f;upper+=v;upperSum+=g
  }
  assert(full&&upper&&attacks.every(([p])=>p>0),'Silent shot or insufficient windows')
  const total=energy.reduce((x,y)=>x+y,0)
  const values=[...energy.map(v=>100*v/total),textureSum/full,upperSum/upper,
    100*avg(attacks.map(([p,h])=>h/p))]
  return Object.fromEntries(fields.map((k,i)=>[k,r(values[i])]))
}
function measure(dir,{key,fx}){
  const b=fs.readFileSync(path.join(dir,key+'.wav'))
  assert.equal(b.toString('ascii',0,4),'RIFF')
  assert.equal(b.toString('ascii',36,40),'data')
  assert.deepEqual([b.readUInt16LE(20),b.readUInt16LE(22),b.readUInt32LE(24),b.readUInt16LE(34),b.length],
      [1,2,rate,16,44+4*Math.ceil(rate*4.36)])
  const pcm=new Int16Array(b.buffer,b.byteOffset+44,(b.length-44)/2),len=pcm.length/2
  const shots=fx.filter(x=>x[3]==='shot')
  assert.deepEqual(shots.map(x=>x[4]),[0,1,2,3,4,5,6],key)
  const shoot=shots.map(x=>at(x[0])),land=at(fx.find(x=>x[3]==='land')[0])
  assert(shoot.every((x,i)=>x>=0&&(!i||x-shoot[i-1]>=at(65)))&&land<=len)
  const end=Math.min(land,shoot[6]+at(300))
  let last=len-1,peak=0
  while(last>=0&&!pcm[last*2]&&!pcm[last*2+1])last--
  for(let i=pcm.length-2*at(100);i<pcm.length;i++)peak=Math.max(peak,Math.abs(pcm[i]))
  return {...analyze(pcm,shoot,end),windowMs:[shoot[0],end].map(x=>r(1000*x/rate)),
    silentTailMs:r(1000*(len-last-1)/rate),last100msPeakPCM:peak}
}
function summary(rows){
  const result=Object.fromEntries(fields.map(k=>[k,r(avg(rows.map(row=>row[k])))]))
  result.silent100msCount=rows.filter(x=>!x.last100msPeakPCM).length
  result.shortestSilentTailMs=Math.min(...rows.map(x=>x.silentTailMs))
  return result
}
const old=read(path.join(oldDir,'ears.json')),recent=path.join(test,'ears.json')
const next=self?old:read(fs.existsSync(recent)?recent:path.join(out,'验收','ears.json'))
assert.equal(old.length,12)
assert.deepEqual(old.map(x=>x.key),next.map(x=>x.key))
const rows=old.map((src,j)=>{
  const before=measure(oldDir,src),after=self?before:measure(newDir,next[j])
  const change=Object.fromEntries(fields.map(k=>[k,r(after[k]-before[k])]))
  console.log(src.key,...['edgePct','flatness','upperFlatness','attackEdgePct'].map(k=>k+' '+before[k]+' → '+after[k]))
  return {key:src.key,before,after,change}
})
const before=summary(rows.map(x=>x.before)),after=summary(rows.map(x=>x.after))
const report={
  text:'今天就到这里！',rate,fftSamples:N,hopSamples:hop,
  method:'按各自 ears.json，从首字到叹号后 300 毫秒或落稳事件，以较早者为准。每帧加 Hann 窗，左右声道功率相加，排除直流频点。汇总时十二款等权。',
  bands:'lowPct、bodyPct、presencePct、edgePct、airPct 分别为 250 Hz 以下、250–1000 Hz、1–3 kHz、3–8 kHz、8 kHz 以上的能量百分比。attackEdgePct 另取前六个字事件后 65 毫秒内的帧中心，逐字求 3–8 kHz 占比再等权平均。change 是本版减上版，占比的差值为百分点。',
  texture:'flatness 为 120 Hz 至 8 kHz、upperFlatness 为 1 至 8 kHz 的短时谱平坦度。逐帧计算功率几何均值与算术均值之比，按对应频段能量加权。越接近 1，能量在频点上越均匀，越接近 0 越集中。',
  tail:'silentTailMs 为双声道连续精确为零的结尾时长。last100msPeakPCM 是最后 100 毫秒内两声道绝对样本最大值，单位为 16 位 PCM 整数。',
  limits:'平坦度与频段占比不随整体增益等比变化。纸声、水声、气流和混响也会增加平坦度。低值可能来自突出纯音，高频占比低也可能表示变闷。两者均不能单独证明底噪减少或听感改善。静音只代表本次离线文件的结尾，不测播放设备噪声。',
  before,after,rows
}
console.log({before,after})
if(self){
  // Independent controls: a tone, deterministic broadband noise, reversed
  // polarity and a six-decibel amplitude change, with no quantization.
  let state=42
  const noise=Float64Array.from({length:rate},()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32)-.5)
  const readTest=(src,gain,sign)=>{
    const pair=Float64Array.from({length:2*rate},(_,j)=>src[j>>1]*gain*(j%2?sign:1))
    return analyze(pair,[0,120,240,360,480,600,720].map(at),rate)
  }
  const broad=readTest(noise,1,1)
  assert.deepEqual(broad,readTest(noise,.5,1))
  assert.deepEqual(broad,readTest(noise,1,-1))
  const tone=readTest(Float64Array.from(noise,(_,i)=>Math.sin(i*2*Math.PI*4000/rate)),1,-1)
  assert(tone.edgePct>99.99&&tone.flatness<.001&&broad.flatness>.3)
  console.log('Self-test passed. No files written.')
}else{
  fs.mkdirSync(test,{recursive:true})
  fs.writeFileSync(path.join(test,'noise-check.json'),JSON.stringify(report,null,1)+'\n')
}

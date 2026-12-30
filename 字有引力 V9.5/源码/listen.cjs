// Export the mixed effects from the real control path.
const fs=require('fs'),path=require('path'),{run,show}=require('./lab.cjs'),{test,gallery}=require('./paths.cjs')
const spec=require('./series.json'),assert=require('assert/strict')
const stem=(i,k)=>'0'+(i+1)+'AB'[k]+'-'+spec[i].name+'-'+spec[i].skins[k].name
function wav(pcm,hz=44100,channels=1){
 const h=Buffer.alloc(44)
 h.write('RIFF',0);h.writeUInt32LE(pcm.length+36,4)
 h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(channels,22)
 h.writeUInt32LE(hz,24);h.writeUInt32LE(hz*2*channels,28);h.writeUInt16LE(2*channels,32);h.writeUInt16LE(16,34)
 h.write('data',36);h.writeUInt32LE(pcm.length,40)
 return Buffer.concat([h,pcm])
}
function fold(pcm){
 const b=Buffer.alloc(pcm.length/2)
 for(let j=0;j<b.length;j+=2)b.writeInt16LE(Math.round((pcm.readInt16LE(2*j)+pcm.readInt16LE(2*j+2))*.5),j)
 return b
}
function summarize(pcm,fx,channels=1){
 if(channels===2){
   const s=summarize(fold(pcm),fx)
   let pk=0,count=0
   for(let j=0;j<pcm.length;j+=2){
     const v=Math.abs(pcm.readInt16LE(j)/32768)
     if(v>.9899)count++
     pk=Math.max(pk,v)
   }
   return {...s,channels,peak:+(20*Math.log10(Math.max(pk,1e-6))).toFixed(2),limit:count}
 }
 const db=v=>+(20*Math.log10(Math.max(1e-6,v))).toFixed(2)
 const samples=new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length/2)
 let peak=0,sum=0,limit=0,high=0
 for(let j=0;j<samples.length;j++){
    const v=samples[j]/32768
    peak=Math.max(peak,Math.abs(v));sum+=v*v
    if(Math.abs(v)>.9899)limit++
    if(j>0)high+=Math.abs(v-samples[j-1]/32768)
 }
 const beginnings=fx.filter(q=>q[3]==='shot').map(q=>{
   const at=Math.round(q[0]*44.1)
   let n=at
   while(n<at+1800&&Math.abs(samples[n]||0)<134)n++
   return +((n-at)/44.1).toFixed(2)
 })
 return {peak:db(peak),rms:db(Math.sqrt(sum/samples.length)),limit,first:beginnings,edge:+(high/samples.length*1e3).toFixed(3)}
}
if(require.main===module)run(async({p,go,use,step})=>{
 const list=[],aud=path.join(gallery,'试听'),all=[]
 const wide=path.join(gallery,'立体声')
 for(const dir of [aud,wide])fs.mkdirSync(dir,{recursive:true})
 await go('&dpi=1')
 for(let i=0;i<6;i++)for(let k of [0,1]){
    await use(i,k)
    const fx=await p.evaluate(()=>{
       TEST.fresh();const z=TEST.inspect().now-83
       TEST.fill('今天就到这里！',800)
       for(let j=0;j<119;j++)TEST.step(1000/120,false)
       TEST.down(true);TEST.step(77,false);TEST.down(false);TEST.tap('trigger')
       let t=0
       while(TEST.inspect().state!=='empty'&&t++<580)TEST.step(1000/120,false)
       return TEST.inspect().fx.map(([ms,...args])=>[ms-z,...args])
    })
    assert.equal(fx.filter(q=>q[3]==='shot').length,7)
    const str=await p.evaluate(fx=>TEST.soundtrack(fx,4.36,2),fx)
    const pair=Buffer.from(str,'base64'),pcm=fold(pair)
    assert.equal(pair.length,4*Math.ceil(44100*4.36))
    fs.writeFileSync(path.join(wide,stem(i,k)+'.wav'),wav(pair,44100,2))
    const stats=summarize(pair,fx,2)
    show([i,k,stats.peak,stats.rms,stats.limit,Math.max(...stats.first)])
    fs.writeFileSync(path.join(aud,stem(i,k)+'.wav'),wav(pcm))
    list.push({key:stem(i,k),...stats,fx})
    all.push(pcm.subarray(Math.round((fx.find(a=>a[3]==='shot')[0]-45)*44.1)*2,Math.round((fx.find(a=>a[3]==='shot')[0]+522)*44.1)*2),Buffer.alloc(4410*2))
 }
 fs.writeFileSync(path.join(test,'ears.json'),JSON.stringify(list,null,2))
 fs.writeFileSync(path.join(test,'twelve.wav'),wav(Buffer.concat(all)))
 assert(list.every(s=>s.limit===0&&s.peak>-26))
}).catch(e=>{console.error(e);process.exitCode=1})
module.exports={wav,summarize,stem,fold}

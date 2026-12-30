// Preserve both original WAVs for playback and download. Only the comparison
// path is level-matched. The new-only sampler keeps the original stereo mix.
const fs=require('node:fs'),path=require('node:path'),{test,out,gallery}=require('./paths.cjs')
const {wav}=require('./listen.cjs'),{weight}=require('./soundcheck.cjs')
const names=['信封擦过纸面，橡皮印轻落','低声轮轨，蒸汽缓缓散开','气泡升起，水珠轻轻破开','水母收伞，深水回响','毡垫回弹，书页掠过','笔尖滑过蓝图，纸边抬起','快门帘轻启，余声渐远','皮腔换气，布衬吸住尾音','两层绸面错开，花瓣舒展','竹管交替轻叩，扇面拂过','纸盆起伏，木箱低鸣','磁带轻颤，膜片回弹']
const rate=44100
// Match perceived level at output. Both editions retain their original stereo field.
// K-weight each ear separately, then gate by combined energy in 400 ms windows.
// This preserves an off-centre source and avoids cancelling side information.
function integrated(pcm,channels,first=0){
 const frames=pcm.length/(2*channels)-first,hop=rate/10
 const energy=new Float64Array(Math.floor(frames/hop))
 for(let c=0;c<channels;c++){
   const input=new Float64Array(frames)
   for(let n=0,offset=(first*channels+c)*2;n<frames;n++,offset+=2*channels)input[n]=pcm.readInt16LE(offset)/32768
   const y=weight(weight(input),true)
   for(let i=0;i<energy.length;i++){
     let sum=0
     for(let j=i*hop;j<(i+1)*hop;j++)sum+=y[j]*y[j]
     energy[i]+=sum/hop*(channels===1?2:1)
   }
 }
 const mean=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length)
 const db=n=>10*Math.log10(Math.max(1e-12,n))-.691
 const blocks=[]
 for(let i=3;i<energy.length;i++){
    const v=mean(energy.subarray(i-3,i+1))
    if(db(v)>=-70)blocks.push(v)
 }
 if(!blocks.length)throw Error('Silent comparison track')
 const gate=.1*mean(blocks)
 return db(mean(blocks.filter(v=>v>=gate)))
}
function readTake(folder,key,events,channels){
 const audio=fs.readFileSync(path.join(gallery,folder,key+'.wav'))
 if(audio.toString('ascii',0,4)!=='RIFF'||audio.readUInt16LE(20)!==1||audio.readUInt16LE(22)!==channels||
    audio.readUInt32LE(24)!==rate||audio.readUInt16LE(34)!==16||audio.toString('ascii',36,40)!=='data'||
    audio.readUInt32LE(40)!==audio.length-44)throw Error(key+' needs '+channels+'ch 44.1kHz PCM16')
 const pcm=audio.subarray(44),frames=pcm.length/(channels*2),duration=frames/rate
 const stamp=name=>events.filter(a=>a[3]===name).map(a=>Math.round(a[0]))
 const shots=stamp('shot'),land=stamp('land')[0]
 if(shots.length!==7||!land||duration<=land/1000||!Number.isInteger(frames))throw Error(key)
 const bands=Array.from({length:132},(_,j)=>{
    const lower=Math.floor(j*frames/132),upper=Math.floor((j+1)*frames/132)
    const peak=[0,0]
    for(let n=lower;n<upper;n++)for(let c=0;c<channels;c++){
      peak[c]=Math.max(peak[c],Math.abs(pcm.readInt16LE((n*channels+c)*2)))
    }
    if(channels===1)peak[1]=peak[0]
    return peak.map(m=>Math.max(3,Math.min(100,Math.round(Math.sqrt(m/16384)*100))))
 })
 return {pcm,duration,channels,shots,land,bands,src:'data:audio/wav;base64,'+audio.toString('base64')}
}
// All times below are sample frames. Both ears use exactly the same fade.
function stereoClip(take,begin,end,gain,fade){
 const {pcm,channels}=take,frames=end-begin,result=Buffer.alloc(frames*4)
 for(let j=0;j<frames;j++){
   const amp=gain*Math.min(1,j/fade,(frames-1-j)/fade)
   const offset=(j+begin)*channels*2
   result.writeInt16LE(Math.round(amp*pcm.readInt16LE(offset)),j*4)
   result.writeInt16LE(Math.round(amp*pcm.readInt16LE(offset+2*(channels-1))),j*4+2)
 }
 return result
}
function build(){
 const ears=JSON.parse(fs.readFileSync([path.join(test,'ears.json'),path.join(out,'验收','ears.json')].find(x=>fs.existsSync(x))))
 const old=JSON.parse(fs.readFileSync(path.join(gallery,'上版立体声','ears.json')))
 if(old.length!==12||ears.length!==12)throw Error('Expected 12 takes per edition')
 const parts=[],compare=[]
 const tracks=ears.map(({key,fx},i)=>{
   const [id,model,skin]=key.split('-')
   const takes=[readTake('上版立体声',key,old.find(t=>t.key===key).fx,2),readTake('立体声',key,fx,2)]
   const {duration,land}=takes[1]
   if(takes[0].duration!==duration)throw Error('Mismatched length for '+key)
   const start=(Math.min(...takes.map(t=>t.shots[0]))-64)/1000
   const begin=Math.floor(start*rate),end=Math.min(Math.round(duration*rate),Math.floor((land/1000+.585)*rate))
   parts.push(stereoClip(takes[1],begin,end,1,882),Buffer.alloc(8820*4))
   // Only attenuate the louder take. Independently match the firing and full ranges.
   const gains=[begin,0].map(first=>{
      const levels=takes.map(t=>integrated(t.pcm,t.channels,first))
      return levels.map(level=>10**((Math.min(...levels)-level)/20))
   })
   // Two-skin A/B sequence. Each pair uses the same order as the player.
   if(i===3||i===8){
     // Keep both tails when the two editions settle on different frames.
     // Measure after trimming and fading, over the exact audio heard here.
     const stop=Math.min(Math.round(duration*rate),Math.floor((Math.max(land,takes[0].land)/1000+.585)*rate))
     const levels=takes.map(t=>integrated(stereoClip(t,begin,stop,1,441),2))
     for(let k=0;k<2;k++){
       const gain=10**((Math.min(...levels)-levels[k])/20)
       compare.push(stereoClip(takes[k],begin,stop,gain,441),Buffer.alloc((k===0?7056:19404)*4))
     }
   }
   const photo=fs.readFileSync(path.join(__dirname,'data','thumb'+(i>>1)+(i%2)+'.webp')).toString('base64')
   return {id,model,skin,desc:names[i],start,duration,gains,img:'data:image/webp;base64,'+photo,takes:takes.map(({pcm,...take})=>take)}
 })
 for(const [name,chunks] of [['两款新旧听比',compare],['十二款出字试听',parts]]){
   const audio=Buffer.concat(chunks)
   fs.writeFileSync(path.join(gallery,name+'.wav'),wav(audio,rate,2))
   console.log(name,'stereo',audio.length/(rate*4),'s')
 }
 const page=fs.readFileSync(path.join(__dirname,'listening.html'),'utf8').replace('__LIB__',()=>JSON.stringify(tracks))
 fs.writeFileSync(path.join(out,'声音图鉴.html'),page)
}
if(require.main===module)build()
module.exports={integrated}

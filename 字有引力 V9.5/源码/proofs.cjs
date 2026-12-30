// Package only the reference stills and short mechanical sounds. Never open
// a previous edition in write mode. Rebuilds work from the packaged copies.
const fs=require('node:fs'),path=require('node:path'),{gallery,test,out}=require('./paths.cjs')
const reference=path.join(gallery,'原版'),long=path.join(gallery,'长文')
function energy(wav){
 const b=fs.readFileSync(wav)
 if(b.toString('ascii',0,4)!=='RIFF'||b.readUInt32LE(24)!==44100||b.readUInt16LE(22)!==2||b.readUInt16LE(34)!==16)throw Error(wav)
 let s=0
 for(let i=44;i<b.length;i+=2)s+=Math.pow(b.readInt16LE(i),2)
 return Math.sqrt(s/((b.length-44)/2))
}
module.exports=function proofs(audit){
 fs.mkdirSync(reference,{recursive:true});fs.mkdirSync(long,{recursive:true})
 const prev=path.join(path.dirname(out),'字有引力 V8','展示')
 const volume=audit.map(({id})=>energy(path.join(gallery,'立体声',id+'.wav')))
 const details=require('./finishes.json'),inks=require('./read-palettes.json')
 return audit.map(({id},j)=>{
   const keep=path.join(reference,id)
   const cards=path.join(gallery,'字卡')
   fs.mkdirSync(cards,{recursive:true})
   const tmp=path.join(test,'paper-'+j+'.png'),card=path.join(cards,id+'.png')
   if(fs.existsSync(tmp))fs.copyFileSync(tmp,card)
   if(!fs.existsSync(card))throw Error('请先执行 node keepsakes.cjs final')
   for(const [dir,ext] of [['摄影棚','.png'],['试听','.wav']]){
     const src=path.join(prev,dir,id+ext)
     if(!fs.existsSync(keep+ext))fs.copyFileSync(src,keep+ext,fs.constants.COPYFILE_EXCL)
   }
   const fn=path.join(long,id+'.png'),s=path.join(test,'read-1158-'+j+'.png')
   if(fs.existsSync(s))fs.copyFileSync(s,fn)
   if(!fs.existsSync(fn))throw Error('请先执行 node reframe.cjs final print')
   const a=volume[j&~1],b=volume[j|1]
   if(!id.startsWith(inks[j].code)||!a||!b)throw Error(id)
   return {id,...details[j],ink:inks[j],gain:[Math.min(1,b/a),Math.min(1,a/b)]}
 })
}

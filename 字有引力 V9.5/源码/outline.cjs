// Compare occupancy directly using alpha from the V8.1 and V9 Cycles stills.
// Do not register or rescale the images. 50% opacity includes edge pixels.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run}=require('./lab.cjs'),{test}=require('./paths.cjs')
run(async({p,base,errors,requests})=>{
 await p.goto(new URL('精修对照.html',base).href)
 const imgs=new Map()
 for(const f of ['原版','摄影棚']){
   const dir=path.join(require('./paths.cjs').gallery,f)
   for(const k of fs.readdirSync(dir).filter(n=>n.endsWith('.png'))){
     imgs.set(new URL('展示/'+f+'/'+k,base).href,path.join(dir,k))
   }
 }
 await p.exposeFunction('readLocal',url=>{
    if(!imgs.has(url))throw Error('unlisted still')
    return 'data:image/png;base64,'+fs.readFileSync(imgs.get(url)).toString('base64')
 })
 const rows=await p.evaluate(async()=>{
   let result=[]
   for(const {id} of plates){
     const w=1728,h=1080,c=document.createElement('canvas')
     c.width=w;c.height=h
     const g=c.getContext('2d',{willReadFrequently:true})
     async function mask(dir){
       const img=new Image()
       img.src='展示/'+dir+'/'+id+'.png'
       await img.decode()
       const blob=await window.readLocal(img.src)
       const local=new Image();local.src=blob;await local.decode()
       if(local.naturalWidth!==w||local.naturalHeight!==h)throw Error('Frame size mismatch for '+dir+'/'+id)
       g.clearRect(0,0,w,h);g.drawImage(local,0,0)
       const buf=g.getImageData(0,0,w,h).data;let left=w,right=0,top=h,bottom=0
       const alpha=new Uint8Array(w*h)
       let area=0
       for(let i=0;i<w*h;i++){
         if(buf[(i<<2)+3]<128)continue
         alpha[i]=1;area++
         const a=i%w,b=i/w|0
         if(a<left)left=a;if(a>right)right=a;if(b<top)top=b;if(b>bottom)bottom=b
       }
       return {alpha,area,box:[left,top,right,bottom]}
     }
     const a=await mask('原版'),b=await mask('摄影棚');let intersect=0
     for(let i=0;i<a.alpha.length;i++)intersect+=a.alpha[i]&b.alpha[i]
     result.push({id,coverageV81:a.area,coverageV9:b.area,overlap:+(intersect/(a.area+b.area-intersect)).toFixed(6),boundsV81:a.box,boundsV9:b.box,edgeMax:Math.max(...a.box.map((v,j)=>Math.abs(v-b.box[j])))})
   }
   return result
 })
 fs.writeFileSync(path.join(test,'outline.json'),JSON.stringify({reference:'V8.1',edition:'V9',rows,errors,requests},null,1))
 console.log(rows.map(v=>[v.id.slice(0,3),v.overlap,v.edgeMax]))
 assert.equal(rows.length,12);assert(rows.every(r=>r.overlap>.89))
}).catch(e=>{console.error(e);process.exitCode=1})

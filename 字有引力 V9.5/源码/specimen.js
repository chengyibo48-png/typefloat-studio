import {model} from './loader'
import {chamber} from './chamber'
// Static glass print and seven individual reliefs, prepared from the exact browser type and window.
export function extract(i,k){
 let id=76517+i*19
 const old=Math.random
 Math.random=()=>((id=(id*16807)%2147483647)/2147483647)
 try{
   const m=model(i,k),water=chamber(m),text='今天就到这里！'
   water.fill(text,0)
   const letters=[]
   for(let glyph of water.assembly().children){
     const meshes=glyph.children.map(mesh=>{
       const pos=mesh.geometry.getAttribute('position')
       const arr=Int16Array.from(pos.array,x=>Math.round(x*16000))
       let str='',q=new Uint8Array(arr.buffer)
       for(let u=0;u<q.length;u+=16384)str+=String.fromCharCode(...q.subarray(u,u+16384))
       if(mesh.geometry.getIndex())throw Error('Expected unindexed outline mesh')
       return [mesh.material.color.getHexString(),btoa(str)]
     })
     letters.push({meshes,samples:[]})
   }
   const result={text,letters}
   function plate(){
     for(const o of m.body.children){
       const c=o.material?.map?.image
       if(!c)continue
       if(c.width===256)result.counter=c.toDataURL().split(',')[1]
       else result.print=c.toDataURL().split(',')[1]
     }
   }
   for(let t=1;t<=180;t++){
     water.update(t*1000/30,1/30,1,0,false,false)
     if(t===38)plate()
     let j=0
     for(let glyph of water.assembly().children){
        letters[j++].samples.push([...glyph.position.toArray(),glyph.rotation.z,glyph.scale.x].map(v=>+v.toFixed(5)))
     }
   }
   water.update(6080,1/30,0,0,false,false)
   for(const o of m.body.children){
     const c=o.material?.map?.image
     if(c?.width===256)result.zero=c.toDataURL().split(',')[1]
   }
   if(!result.print||!result.zero||!result.counter||letters.length!==7)throw Error('Glass source absent')
   return result
 }finally{Math.random=old}
}

// Load each delivered GLB independently of the interactive build; no application geometries or textures.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {run,show}=require('./lab.cjs'),{test,out}=require('./paths.cjs')
const bundle=require('esbuild').buildSync({nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),stdin:{contents:"import * as T from 'three'; import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'; import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';export {T,GLTFLoader,RoomEnvironment}",resolveDir:__dirname},globalName:'TH',format:'iife',bundle:true,write:false,minify:true}).outputFiles[0].text
run(async({p,errors,requests})=>{
 const files=fs.readdirSync(path.join(out,'模型')).filter(f=>f.endsWith('.glb')).sort()
 assert.equal(files.length,12)
 await p.addScriptTag({content:bundle})
 await p.evaluate(()=>{
   const {T,GLTFLoader,RoomEnvironment}=TH
   const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.02,160)
   r.setSize(960,608);r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=.9
   const pm=new T.PMREMGenerator(r),room=new RoomEnvironment()
   scene.environment=pm.fromScene(room,.034).texture;scene.environmentIntensity=.6
   room.dispose();pm.dispose()
   scene.add(new T.HemisphereLight(0xfff4dc,0x568abf,.62))
   for(const [color,intensity,x,y,z] of [[0xffefd8,1.72,-5,7,4],[0x99ddff,.77,5,4,2],[0xfaeee1,2.5,2,7,-4]]){
      const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)
   }
   const sheet=document.createElement('canvas'),g=sheet.getContext('2d')
   sheet.width=1512;sheet.height=840;g.fillStyle='#b7c6ca';g.fillRect(0,0,1512,840)
   window.imagePNG=()=>sheet.toDataURL('image/png').split(',')[1]
   window.loadScene=async([binary,num,name])=>{
     const buf=Uint8Array.from(atob(binary),q=>q.charCodeAt(0)).buffer
     const gltf=await new GLTFLoader().parseAsync(buf,'')
     const m=gltf.scene,clip=gltf.animations[0],mix=new T.AnimationMixer(m)
     scene.add(m)
     mix.clipAction(clip).play()
     const trig=m.getObjectByName('Trigger')
     const geos=new Set(),mats=new Set(),maps=new Set()
     const glyphs=gltf.parser.json.nodes.filter(v=>v.name.startsWith('Glyph '))
     let meshes=0,glass=0,letterParts=0
     const chars=glyphs.length
     const expected= glyphs.reduce((sum,q)=>sum+gltf.parser.json.meshes[q.mesh].primitives.length,0)
     if(glyphs.map(q=>q.name.split(' | ')[1]).join('')!=='今天就到这里！')throw Error('Sample text mismatch')
     m.traverse(o=>{
       if(!o.isMesh)return
       meshes++
       if(o.name.startsWith('Glyph'))letterParts++
       if(o.material.transparent||o.material.transmission>0)glass++
       geos.add(o.geometry);mats.add(o.material)
       for(let v of Object.values(o.material))if(v?.isTexture)maps.add(v)
     })
     if(letterParts!==expected)throw Error('missing primitive')
     if(![...maps].every(v=>v.image.width>0&&v.image.height>0))throw Error('unreadable texture')
     mix.setTime(0)
     const rest=trig.quaternion.clone()
     mix.setTime(44/30);const angle=trig.quaternion.angleTo(rest)
     mix.setTime(37/30)
     m.updateMatrixWorld(true)
     const box=new T.Box3().setFromObject(m,true),center=box.getCenter(new T.Vector3())
     cam.position.copy(center).add(new T.Vector3(-10,6,36));cam.up.set(.048,1,0);cam.lookAt(center)
     cam.updateMatrixWorld()
     const b=new T.Box3(),v=new T.Vector3()
     m.traverse(o=>{
       if(!o.isMesh)return
       const pos=o.geometry.attributes.position
       for(let n=0;n<pos.count;n++)b.expandByPoint(v.fromBufferAttribute(pos,n).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse))
     })
     const half=Math.max((b.max.x-b.min.x)/2/960*608,(b.max.y-b.min.y)/2)*1.074
     const a=b.getCenter(new T.Vector3())
     cam.left=a.x-half*960/608;cam.right=a.x+half*960/608;cam.top=a.y+half;cam.bottom=a.y-half
     cam.updateProjectionMatrix()
     r.render(scene,cam)
     g.save()
     const x=(num%4)*378,y=Math.floor(num/4)*280
     const fill=g.createLinearGradient(x,y,x+280,y+250);fill.addColorStop(0,'#fdf8eb');fill.addColorStop(1,'#deeaef')
     g.fillStyle=fill;g.fillRect(x,y,376,278)
     g.imageSmoothingQuality='high';g.save();g.shadowBlur=12;g.shadowOffsetY=9;g.shadowColor='#11334842';g.drawImage(r.domElement,x,y,376,238.13);g.restore()
     g.font='bold 16px Microsoft YaHei';g.fillStyle='#102636';g.fillText(name.replaceAll('-','  '),x+18,y+258)
     g.font='bold 13px Consolas';g.fillStyle='#58727a';g.fillText('GLB / 038',x+279,y+258)
     g.restore()
     const events=[]
     for(const frame of [45,60,74,93,130,165,178]){
       mix.setTime((frame-1)/30);m.updateMatrixWorld(true)
       m.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('invalid transform')})
       r.render(scene,cam)
       events.push(r.info.render.calls)
     }
     mix.stopAllAction();mix.uncacheRoot(m);scene.remove(m)
     maps.forEach(v=>{v.dispose();v.image?.close?.()})
     geos.forEach(v=>v.dispose());mats.forEach(v=>v.dispose())
     return {name,meshes,chars,letterParts,glass,textures:maps.size,trigRadians:+angle.toFixed(4),duration:+clip.duration.toFixed(4),draws:events}
   }
 })
 const result=[]
 for(const [j,f] of files.entries()){
   const bin=fs.readFileSync(path.join(out,'模型',f)).toString('base64')
   const stats=await p.evaluate(a=>loadScene(a),[bin,j,f.slice(0,-4)])
   show(stats);result.push(stats)
   assert(stats.glass>0&&stats.chars===7&&stats.trigRadians>.05&&stats.textures>0&&stats.draws.every(x=>x>50))
 }
 assert.equal(errors.length+requests.length,0)
 fs.writeFileSync(path.join(test,'importglb.png'),Buffer.from(await p.evaluate(()=>imagePNG()),'base64'))
 fs.writeFileSync(path.join(test,'importglb.json'),JSON.stringify(result,null,1))
}).catch(e=>{console.error(e);process.exitCode=1})

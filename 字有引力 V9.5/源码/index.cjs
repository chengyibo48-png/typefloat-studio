// Assemble the annotated showroom and blind identification exercise. Both run via file://.
const fs=require('fs'),path=require('path'),{test,out,gallery}=require('./paths.cjs')
const series=require('./series.json'),notes=require('./notes.json')
const read=f=>fs.readFileSync(f,'utf8')
function report(name){
 const here=path.join(test,name+'.json')
 return JSON.parse(read(fs.existsSync(here)?here:path.join(out,'验收',name+'.json')))
}
const audit=report('audit'),ears=report('ears')
const logo=read(path.join(__dirname,'template.html')).match(/<svg id="mark"[\s\S]*?<\/svg>/)[0]
const thumbs=[],samples=[]
const minRMS=Math.min(...ears.map(s=>s.rms))
for(const [i,m] of series.entries())for(const [k,s] of m.skins.entries()){
 const n=i*2+k,id='0'+(i+1)+'AB'[k]+'-'+m.name+'-'+s.name
 if(audit[n].id!==id||ears[n].key!==id||!notes[n].source.url.startsWith('https://'))throw Error('Mismatch for '+id)
 const location=path.join(__dirname,'data','thumb'+i+k+'.webp')
 thumbs.push('data:image/webp;base64,'+fs.readFileSync(location).toString('base64'))
 samples.push({id,name:s.name,gain:+Math.pow(10,(minRMS-ears[n].rms)/20).toFixed(6)})
 for(const [folder,fmt] of Object.entries({剪影:'png',立体声:'wav',试听:'wav',机关:'wav',背面:'png',摄影棚:'png',细节:'jpg'}))fs.accessSync(path.join(gallery,folder,id+'.'+fmt))
 for(const fmt of ['glb','blend'])fs.accessSync(path.join(out,'模型',id+'.'+fmt))
}
function write(src,name,obj){
 const page=read(path.join(__dirname,src)).replace('__LOGO__',()=>logo).replace('__LIB__',()=>JSON.stringify(obj).replace(/</g,'\\u003c'))
 if(page.includes('__LOGO__')||page.includes('__LIB__')||!page.includes('</html>'))throw Error(src)
 fs.writeFileSync(path.join(out,name+'.html'),page,'utf8')
 console.log(name,Buffer.byteLength(page))
}
const from=path.join(require('./paths.cjs').film,'sequence','take.json')
const take=JSON.parse(read(fs.existsSync(from)?from:path.join(out,'验收','录制','sequence.json')))
const timeline=take.times.map(t=>{
  const frames=type=>take.actions.filter(v=>v.index===t.i&&v.skin===t.k&&v.event===type).map(v=>v.frame-t.offset)
  const shots=frames('out')
  if(shots.length!==7||take.fps!==30||take.len!==1296)throw Error('Take format changed')
  return {offset:t.offset,press:frames('press')[0],begin:frames('begin')[0],land:t.land,shots}
})
write('folio.html','图鉴',{series,notes,thumbs,audit,timeline,details:require('./finishes.json')})
write('proof.html','精修对照',{plates:require('./proofs.cjs')(audit),thumbs})
if(!process.argv.includes('gallery'))write('challenge.html','辨认挑战',{labels:series.map(m=>m.name),samples})

// Keep shipped evidence lean. Scratch captures, developer pages, caches and frame
// sequences are not runtime dependencies. Run after the full regression suite.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {out,test,film}=require('./paths.cjs')
const dest=path.join(out,'验收'),recordings=path.join(dest,'录制')
const names='acoustic-after acoustic-before audit backs bounds duocheck ears float framing handbook importglb joints journeys loading logic metrics monitor native-back native-front outline pace proof quizcheck salvo-1158 salvo-390 smoke switches sync thresholds touch verify standalone keepsakes catalogue showlight-play showlight-phone sentence-qa hearcheck orbitcheck expression variation spatial-path stereo-check articulation'.split(' ')
const data={}
for(const name of names){
  const file=name+'.json',local=path.join(test,file)
  const item=JSON.parse(fs.readFileSync(fs.existsSync(local)?local:path.join(dest,file),'utf8'))
  data[name]=item
  for(const field of ['errors','requests','external'])if(field in item){
     assert.equal(Array.isArray(item[field])?item[field].length:item[field],0,name+' '+field)
  }
}
const check=(arr,n,assertion)=>{assert.equal(arr.length,n);assert(arr.every(assertion))}
check(data.audit,12,a=>a.zeroArea===0&&a.uv>0&&a.channels>0&&a.images>0)
check(data.importglb,12,a=>a.chars===7&&a.trigRadians>0)
check(data.journeys.rows,100,a=>a.ok)
check(data.touch,48,a=>a.pass)
check(data.switches,24,a=>a.sound&&a.dial&&a.drag&&a.pick==='sound')
check(data.joints.results,36,a=>a.index===100&&!a.spikes)
check(data.bounds,264,a=>a.margin>0)
check(data.logic.memoryDelta,12,a=>!a[0]&&!a[1])
check(data.framing.zooms,72,a=>a.drift<2)
check(data.framing.data,48,a=>a.card&&a.wait&&a.sent&&a.drift<2&&a.restored)
check(data.pace.rows,12,a=>a.ordered&&a.tones===100)
check(data.monitor,12,a=>a.muted&&!a.silence&&a.fx===6)
check(data.metrics.measure,16,a=>a.frames>0)
check(data.sync,7,a=>a.minCorrelation>.72&&a.delay.every(d=>Math.abs(d)<40))
assert.equal(data.sync.reduce((a,b)=>a+b.launches,0),180)
check(data.loading.rows,36,q=>q.shown>0&&(q.quiet?q.during===0:q.during>0))
check(data.thresholds.rows,144,q=>q.ok)
for(const width of [1158,390])check(data['salvo-'+width],36,a=>a.pass)
assert.equal(data.float.summary.max,0)
assert.equal(data.logic.cases.length,120)
assert.equal(data.smoke.movies.length,7)
assert.deepEqual(data.smoke.orbitFilm,[1136,848,33.6])
check(data.keepsakes.rows,12,q=>q.identical&&q.dimensions[0]===1080&&q.original===require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(out,'展示','字卡',data.audit[q.j].id+'.png'))).digest('hex'))
assert(data.standalone.shortcut&&data.standalone.focus==='stage'&&data.standalone.isolatedFiles===1&&!data.standalone.debug&&!data.standalone.extra.length)
assert.equal(data.metrics.bytes[1],fs.statSync(path.join(out,'互动预览.html')).size)
assert.equal(data.proof.views.length,12)
assert.equal(data.outline.rows.length,12)
assert.equal(data.quizcheck.scoring,true)
assert.equal(data.duocheck.checked.length,6)
assert.equal(data.backs.length,60)
assert.equal(data.handbook.length,16)
assert.equal(data['native-front'].length+data['native-back'].length,24)
assert.equal(data.ears.length,12)
check(data.catalogue.report,20,a=>!a.crop&&!a.y&&a.min>=44&&a.fit&&a.names.length===a.n)
for(const k of ['play','phone'])check(data['showlight-'+k].rows,12,a=>a.flight&&a.mark&&a.cleared)
check(data.handbook,16,q=>q.menu.cards===6&&q.sub.cards===2&&q.hot===q.e%2)
check(data.hearcheck.rows,12,x=>x.duration>4&&x.starts>0)
assert.equal(data['sentence-qa'].passed,true)
check(data['sentence-qa'].rows,12,x=>x.shots.length===3)
assert(data.articulation.passed)
check(data.sync,7,a=>a.sourceChannels===2&&a.decodedChannels===2&&a.stereo.sideCorrelation>.72)
assert(data['stereo-check'].passed&&data['spatial-path'].passed)
check(data['spatial-path'].rows,36,r=>r.pass&&r.shots.length===7)
assert(data.expression.passed)
check(data.expression.rows,12,r=>r.ok)
check(data.variation.rows,12,r=>Number.isFinite(r.after.adjacent)&&Number.isFinite(r.after.highDB))
assert(data.orbitcheck.passed)
check(data.orbitcheck.rows,12,r=>r.pass && r.text.lines<=3 && r.motion.after.count===0)
const keep={}
for(const id of ['master0','master1','master2','master3','master4','master5','sequence']){
   const tmp=path.join(film,id,'take.json'),file=id+'.json'
   const buf=fs.readFileSync(fs.existsSync(tmp)?tmp:path.join(recordings,file))
   const v=JSON.parse(buf.toString('utf8'))
   assert(v.fps===30&&v.len===(id==='sequence'?1296:540))
   keep[file]=buf
}
console.log('Verified',Object.keys(data).length,'reports and',Object.keys(keep).length,'recordings.')
if(process.argv.includes('save')){
   fs.mkdirSync(recordings,{recursive:true})
   for(const [key,report] of Object.entries(data)){
      if(key==='acoustic-before'&&fs.existsSync(path.join(dest,key+'.json')))continue
      fs.writeFileSync(path.join(dest,key+'.json'),JSON.stringify(report,null,1)+'\n')
   }
   for(const [file,buf] of Object.entries(keep))fs.writeFileSync(path.join(recordings,file),buf)
   console.log('Saved',dest)
}

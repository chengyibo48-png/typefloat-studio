// Regenerate the film audio without changing its recorded frame-accurate event log.
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const {run}=require('./lab.cjs'),{film}=require('./paths.cjs'),{wav,summarize}=require('./listen.cjs')
const names=process.argv.slice(2).filter(s=>/^(master[0-5]|sequence)$/.test(s))
run(async ({go,p})=>{
 await go('&dpi=.8')
 for(const name of names.length?names:['sequence',...Array.from({length:6},(_,i)=>'master'+i)]){
  const dir=path.join(film,name), log=path.join(dir,'take.json')
  const t=JSON.parse(fs.readFileSync(log,'utf8'))
  t.channels=process.argv.includes('mono')?1:2
  const rendered=Buffer.from(await p.evaluate(a=>TEST.soundtrack(...a),[t.fx,t.len/t.fps,t.channels]),'base64')
  const bytes=Math.round(t.len*44100/t.fps)*t.channels*2
  assert(rendered.length===bytes||rendered.length===Math.ceil(t.len/t.fps*44100)*t.channels*2)
  const pcm=rendered.subarray(0,bytes)
  assert.equal(pcm.length,bytes)
  t.sound=summarize(pcm,t.fx,t.channels)
  assert(!t.sound.limit&&t.sound.first.length===(name==='sequence'?84:16))
  const track=wav(pcm,44100,t.channels)
  assert.equal(track.readUInt16LE(22),t.channels)
  fs.writeFileSync(path.join(dir,'voice.wav'),track)
  fs.writeFileSync(log,JSON.stringify(t,null,1))
  console.log(name,t.sound.peak)
 }
}).catch(e=>{console.error(e);process.exitCode=1})


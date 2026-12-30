const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs')
const pack=process.argv.includes('final')?path.join(require('./paths.cjs').out,'互动预览.html'):path.resolve(__dirname,'test/trial.html')
const base=pathToFileURL(pack).href
const show=s=>console.log(JSON.stringify(s))
async function run(job){
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run','--mute-audio','--disable-background-timer-throttling']})
 try{
  const errors=[],requests=[]
  const p=await br.newPage({viewport:{width:1158,height:901},offline:true})
  p.on('pageerror',e=>{console.log('ERROR',e);errors.push(e.message)})
  p.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(-680));errors.push(e.text())}})
  p.on('request',r=>{if(/https?:/.test(r.url().slice(0,8)))requests.push(r.url())})
  const go=async(q='')=>{await p.goto(base+'?qa=1&clock=1'+q,{timeout:85000});await p.waitForFunction(()=>window.ready,{},{timeout:85000})}
  const step=async (ms=1,count=1)=>p.evaluate(([ms,count])=>{for(let j=0;j<count;j++)TEST.step(ms/count);return TEST.inspect().now},[ms,count])
  const snap=async v=>p.screenshot({path:path.join(__dirname,'test/'+v+'.png'),timeout:30000})
  const state=async()=>p.evaluate(()=>TEST.inspect())
  const point=async name=>((await state()).projected[name])
  const click=async name=>{let {x,y}=await point(name);await p.mouse.click(x,y)}
  const use=async(i,k)=>{await p.evaluate(([i,k])=>TEST.select(i,k),[i,k]);await step(1401)}
  const load=async(text)=>{await click('grip');await p.locator('#input').fill(text,{timeout:3500});await p.locator('#ok').click({timeout:4900})}
  await job({p,br,go,step,state,snap,point,click,load,use,base,errors,requests})
  if(errors.length||requests.length)throw Error('Errors '+errors.length+'; requests '+requests.length)
 }finally{await br.close()}
}
async function pickEdition(p,id,touch=false){
 const act=touch?'tap':'click'
 await p.locator('#cards [data-model="'+(id>>1)+'"]:not([data-skin])')[act]({timeout:6000})
 await p.locator('#cards [data-model="'+(id>>1)+'"][data-skin="'+(id%2)+'"]')[act]({timeout:6000})
}
module.exports={run,base,show,pickEdition}

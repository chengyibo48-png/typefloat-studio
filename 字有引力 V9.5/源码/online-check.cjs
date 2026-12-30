// End-to-end browser check for the unmodified web distribution. No QA URL,
// app hooks or synthetic animation clock. The only substitute is a local
// clipboard sink, so exercising Copy Link cannot replace a user's clipboard.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const base=path.resolve(__dirname,'../分享/网页发布包')
const logs=path.resolve(__dirname,'test/online95')
const report={passed:false,method:'Chrome, loopback only, live clock, actual UI, isolated browser contexts, clipboard stub',
  sessions:[],server:[],screens:[],errors:[],external:[]}
const file=path.join(logs,'report.json')
const save=()=>fs.writeFileSync(file,JSON.stringify(report,null,1)+'\n')
const bin=/^\/assets\/([1-6])\.bin$/
const model=id=>1+Math.floor(id/2)
let fault=false,origin
function serve(req,res){
 const reply=(status,type,body='')=>{
    report.server.push({path:req.url,status,bytes:Buffer.byteLength(body)})
    res.writeHead(status,{'content-type':type,'cache-control':'no-store','content-length':Buffer.byteLength(body)})
    res.end(req.method==='HEAD'?undefined:body)
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return reply(405,'text/plain')
 if(req.headers.host!==new URL(origin).host)return reply(400,'text/plain')
 const pathname=new URL(req.url,origin).pathname
 if(pathname==='/favicon.ico')return reply(204,'image/x-icon')
 const index=pathname==='/'||pathname==='/index.html'
 if(!index&&!bin.test(pathname))return reply(404,'text/plain')
 if(fault&&!index)return reply(503,'text/plain','Temporary test outage')
 const target=path.join(base,index?'index.html':pathname.slice(1))
 try{
   const location=fs.realpathSync(target)
   if(!location.startsWith(fs.realpathSync(base)+path.sep))return reply(403,'text/plain')
   const body=fs.readFileSync(location)
   return reply(200,index?'text/html; charset=utf-8':'application/octet-stream',body)
 }catch{return reply(404,'text/plain')}
}
async function shot(page,name){
 await page.screenshot({path:path.join(logs,name+'.png'),timeout:30000})
 report.screens.push(name+'.png')
}
async function session(browser,name,viewport,body){
 const context=await browser.newContext({viewport,serviceWorkers:'block',locale:'zh-CN'})
 const log={name,viewport,requests:[],responses:[],failures:[],expectedFaults:[]}
 report.sessions.push(log)
 const page=await context.newPage(),copies=[]
 page.setDefaultTimeout(26000)
 await page.exposeFunction('__testClipboardSink95',value=>{copies.push(String(value))})
 await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
       writeText:value=>window.__testClipboardSink95(value)
    }})
    // Prevent any legacy fallback from touching the host clipboard.
    document.addEventListener('copy',e=>e.preventDefault(),true)
 })
 await context.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin===origin||['data:','blob:'].includes(url.protocol))return route.continue()
    report.external.push(url.origin)
    return route.abort('blockedbyclient')
 })
 const local=request=>new URL(request.url()).origin===origin
 const resource=request=>new URL(request.url()).pathname
 page.on('request',req=>{if(local(req))log.requests.push(resource(req))})
 page.on('response',r=>{if(local(r))log.responses.push([resource(r),r.status()])})
 page.on('requestfailed',req=>log.failures.push([resource(req),req.failure()?.errorText]))
 page.on('pageerror',e=>report.errors.push([name,e.message.slice(0,350)]))
 page.on('console',msg=>{
   if(msg.type()!=='error')return
   const text=msg.text().slice(0,280)
   if(name==='recovery'&&/503|ERR_INTERNET_DISCONNECTED|ERR_FAILED|Failed to fetch/.test(text))log.expectedFaults.push(text)
   else report.errors.push([name,text])
 })
 const bins=()=>log.requests.filter(s=>bin.test(s)).map(s=>Number(s.match(bin)[1]))
 const current=async()=>Number(await page.locator('body').getAttribute('data-p'))
 const ready=async(id)=>{
    await page.locator('body[data-p]').waitFor({state:'attached'})
    await page.locator('#splash').waitFor({state:'hidden'})
    await page.locator('#display').waitFor({state:'visible'})
    if(id!==undefined)await page.locator('body[data-p="'+id+'"]').waitFor({state:'attached'})
    const value=await current()
    assert(Number.isInteger(value)&&value>=0&&value<12)
    return value
 }
 const pick=async id=>{
    await page.keyboard.press('c')
    const dialog=page.locator('dialog#models[open]')
    await dialog.waitFor()
    assert.equal(await dialog.locator('#cards button').count(),6)
    const card='#cards button[data-model="'+(id>>1)+'"]'
    await dialog.locator(card+':not([data-skin])').click()
    assert.equal(await dialog.locator('#cards button').count(),2)
    await dialog.locator(card+'[data-skin="'+id%2+'"]').click()
    await dialog.waitFor({state:'hidden'})
 }
 try{
   await body({page,context,log,copies,bins,current,ready,pick})
   if(name!=='recovery'){
     assert.deepEqual(log.failures,[])
     assert(log.responses.every(([,code])=>code>=200&&code<300))
   }
   log.passed=true
   console.log(name,'OK',bins())
 }catch(e){
   log.passed=false;log.problem=e.message.slice(0,500)
   await shot(page,name+'-failure').catch(()=>{})
   throw e
 }finally{
   await context.close();save()
 }
}
async function edit(page){
 await page.keyboard.press('e')
 await page.locator('dialog#editor[open] #input').waitFor()
 return page.locator('#input')
}
async function fire(page,line){
 await page.keyboard.press('Space')
 await page.waitForFunction(text=>document.getElementById('spoken')?.textContent===text&&!document.getElementById('readText')?.hidden,line)
}
async function main(){
 fs.mkdirSync(logs,{recursive:true})
 assert(fs.existsSync(path.join(base,'index.html')),'Build the web distribution first')
 const server=http.createServer(serve)
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
 origin='http://127.0.0.1:'+server.address().port
 const start=origin+'/index.html',desktop={width:1158,height:848}
 const first='风吹过竹林，出发吧！',rest='下一句只留给自己。'
 const sharedSkin=9
 let browser,shared
 try{
   browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--no-first-run','--enable-unsafe-swiftshader']})
   report.browser=browser.version()
   await session(browser,'sender',desktop,async({page,log,copies,bins,ready,pick})=>{
     await page.goto(start,{waitUntil:'load'})
     const initial=await ready()
     await page.waitForLoadState('networkidle')
     log.first={skin:initial,requested:bins()}
     assert.deepEqual(bins(),[model(initial)],'Only the initial model may be fetched on first open')
     await shot(page,'first-open')
     const seen=new Set([model(initial)])
     log.selections=[]
     // Disable HTTP caching at the server. Reuse must happen within the page.
     for(let i=0;i<6;i++)for(const k of [0,1]){
       const id=2*i+k
       await pick(id)
       await ready(id)
       seen.add(i+1)
       log.selections.push({id,bins:bins()})
       assert.deepEqual(bins(),[...seen])
     }
     // The second skin of each family should still be remembered.
     for(let i=0;i<6;i++){
       await page.keyboard.press(String(i+1))
       await ready(2*i+1)
     }
     await pick(sharedSkin)
     await ready(sharedSkin)
     await page.waitForLoadState('networkidle')
     assert.equal(bins().length,6)
     assert.equal(new Set(bins()).size,6)
     log.cached=true
     const input=await edit(page)
     await input.fill(first+rest)
     assert.match(await page.locator('#rule').textContent(),/共\s*2\s*句/)
     await page.click('#ok')
     await fire(page,first)
     await page.keyboard.press('p')
     await page.locator('dialog#postcard[open]').waitFor()
     assert.equal(await page.getAttribute('#paper','aria-label'),first)
     await shot(page,'postcard')
     await page.click('#shareLine')
     const box=page.locator('dialog#shareBox[open]')
     await box.waitFor()
     const value=box.locator('input#linkValue[readonly]')
     shared=await value.inputValue()
     const url=new URL(shared)
     assert.equal(url.origin,origin)
     assert.match(url.hash,/^#note=[\w-]+$/,'Missing share fragment')
     assert(!url.search,'Share text should be in the fragment only')
     assert.equal(await box.locator('#sharePreview').textContent(),first)
     await shot(page,'share-link')
     await box.locator('button#copyLink').click()
     await box.locator('#shareStatus').filter({hasText:'已复制'}).waitFor()
     assert.deepEqual(copies,[shared])
     log.share={skin:sharedSkin,fragmentLength:url.hash.length,clipboardStub:true}
     for(let n=0;n<2&&await page.locator('dialog[open]').count();n++)await page.keyboard.press('Escape')
     assert.equal(await (await edit(page)).inputValue(),rest)
     assert.equal(bins().length,6)
     log.remainderKept=true
     await page.click('#cancel')
     await page.click('#help')
     await page.click('#shareToy')
     await box.waitFor()
     const sampleLink=await value.inputValue()
     assert(new URL(sampleLink).hash!==url.hash)
     assert(!(await box.locator('#sharePreview').textContent()).includes(rest))
     log.separateToyOption=true
   })
   await session(browser,'recipient',{width:390,height:844},async({page,log,bins,ready})=>{
     await page.goto(shared,{waitUntil:'load'})
     await ready(sharedSkin)
     await page.waitForLoadState('networkidle')
     assert.deepEqual(bins(),[model(sharedSkin)])
     const field=await edit(page)
     assert.equal(await field.inputValue(),first)
     assert.match(await page.locator('#rule').textContent(),/共\s*1\s*句/)
     await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.target?.id==='editor').map(a=>a.finished.catch(()=>{}))))
     await shot(page,'recipient-editor')
     await page.click('#cancel')
     await fire(page,first)
     await shot(page,'recipient-result')
     log.restored={skin:sharedSkin,oneSentenceOnly:true,first}
   })
   await session(browser,'recovery',desktop,async({page,log,context,ready,pick,current,bins})=>{
     fault=true
     await page.goto(start,{waitUntil:'load'})
     await page.locator('#tryAgain').waitFor()
     assert(log.responses.some(([resource,status])=>bin.test(resource)&&status===503))
     await shot(page,'initial-retry')
     fault=false
     await page.click('#tryAgain')
     const prior=await ready()
     assert(log.responses.some(([name,status])=>name==='/assets/'+model(prior)+'.bin'&&status===200))
     log.retried=prior
     const target=(prior+2)%12
     const draft='断线时保留这句话。'
     await (await edit(page)).fill(draft)
     await page.click('#ok')
     await page.locator('dialog#editor').waitFor({state:'hidden'})
     await context.setOffline(true)
     await pick(target)
     await page.locator('#notice').filter({hasText:'加载失败'}).waitFor()
     assert.equal(await current(),prior)
     assert(log.failures.some(([resource])=>resource==='/assets/'+model(target)+'.bin'))
     await page.locator('#notice.on').waitFor()
     await shot(page,'offline-preserved')
     assert.equal(await (await edit(page)).inputValue(),draft)
     await page.click('#cancel')
     await context.setOffline(false)
     await pick(target)
     await ready(target)
     await fire(page,draft)
     assert.equal(bins().at(-1),model(target))
     log.offline={prior,target,keptSkin:true,keptText:true,reconnected:true}
   })
   assert.deepEqual(report.external,[])
   assert.deepEqual(report.errors,[])
   assert(report.server.every(x=>!x.path.includes('#')&&!x.path.includes('?')))
   report.passed=true
   console.log('Passed on-demand model loading, switching, sharing one sentence, retry and offline recovery.')
 }finally{
   if(browser)await browser.close()
   await new Promise(resolve=>server.close(resolve))
   save()
 }
}
main().catch(e=>{report.failure=e.message.slice(0,500);save();console.error(report.failure);process.exitCode=1})

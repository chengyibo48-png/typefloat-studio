const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{run}=require('./lab.cjs'),{out,test,gallery}=require('./paths.cjs')
const series=require('./series.json'),book=require('./collector.json')
const source=path.resolve(__dirname,'../../字有引力 V8/互动预览.html')
const target=path.join(out,'互动预览.html'),dir=path.join(gallery,'微距')
const scout=process.argv.includes('scout'),trial=process.argv.includes('trial')
const aim=[
[-.512,.187,.308,.47,.456,.465],[-.48,.095,.34,.71,.433,.46],[-.999,.234,.263,.676,.553,.496],[-.583,.217,.237,.525,.579,.49],
[-1.293,-.366,.368,.209,.543,.446],[.263,.206,.835,.487,.58,.462],[-1.281,.156,.397,.525,.381,.445],[-.285,.232,.366,.506,.412,.446],
[-.941,.299,.326,.422,.45,.442],[-.427,.258,.279,.391,.475,.436],[-.957,.154,.247,.579,.302,.442],[-.744,.243,.313,.542,.435,.465]]
const masks=[[0,0],[-1.25,.106],[-.21,-1.317],[-Math.PI,0]]
const width=864,height=540
const assert=require("node:assert/strict")
const codes=series.flatMap(({name,skins},idx)=>skins.map((s,k)=>({code:'0'+(idx+1)+'AB'[k],name:s.name,model:name,sample:s.sample,tag:book[idx*2+k].tag})))
async function record(p,file,label){
  await p.setViewportSize({width,height})
  await p.goto(pathToFileURL(file).href+'?qa=1&clock=1&dpi='+(scout?.75:trial?1:2))
  await p.waitForFunction(()=>window.ready,{}, {timeout:95000})

  const atlas=[],stats=[]
  for(let j=0;j<12;j++){
    const row=codes[j]
    const views=[aim[j].slice(0,4),[-Math.PI-.13,.116,...aim[j].slice(4)]]
    const q=await p.evaluate(({j,views,row,scout,trial,masks})=>{
      const advance=(n)=>{for(let h=0;h<n;h++)TEST.step(40,false)}
      TEST.select(j>>1,j%2);TEST.fresh();TEST.view(0,0,1);TEST.fill(row.sample,660);advance(110)
      const src=document.querySelector('#display')
      const pair=[]
      for(const [yaw,pitch,x,y] of views){
        TEST.view(yaw,pitch,1)
        TEST.step(40)
        let [ox,oy]=TEST.inspect().framing
        const clientX=ox+((x*innerWidth-ox)*2.625+ox-innerWidth*.5)/1.625
        const clientY=oy+((y*innerHeight-oy)*2.625+oy-innerHeight*.5)/1.625
        if(!scout){
          for(let t=0;t<6;t++)document.querySelector('#stage').dispatchEvent(new WheelEvent('wheel',{clientX,clientY,deltaY:-165,cancelable:true}))
          advance(20);TEST.step(40);advance(21);TEST.step(40)
        }
        let cv=document.createElement('canvas'),g=cv.getContext('2d')
        cv.width=scout||trial?384:1088;cv.height=scout||trial?240:680
        const bg=g.createLinearGradient(0,0,cv.width*.36,cv.height)
        bg.addColorStop(0,'#f4eee2');bg.addColorStop(1,'#bdcdd0')
        g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height)
        g.imageSmoothingQuality='high'
        const cut=scout?1:.63
        g.drawImage(src,src.width*((1-cut)*.5+(!scout&&j===5&&yaw>0?.119:0)),src.height*(1-cut)*.5,src.width*cut,src.height*cut,0,0,cv.width,cv.height)
        if(scout){
          g.font='10px sans-serif'
          for(let i=1;i<10;i++){
            g.fillStyle='rgba(255,255,255,.3)';g.fillRect(i*38.4,0,1,240);g.fillRect(0,i*24,384,1)
            g.fillStyle='#000';g.fillText(i,i*38.4,10);g.fillText(i,5,i*24)
          }
        }
        const s=TEST.inspect()
        pair.push({png:cv.toDataURL(scout||trial?'image/png':'image/webp',.974).split(',')[1],view:s.view,framing:s.framing,ms:s.now,tag:s.waiting?.[0],tris:s.tris})
      }
      return pair
    },{j,views,row,scout,trial,masks})
    console.log(label,row.code,q.map(a=>a.view[2]).join('/'))
    if(scout||trial)atlas.push(...q.map(v=>v.png))
    else q.forEach((v,side)=>fs.writeFileSync(path.join(dir,row.code+'-'+side+'-'+label+'.webp'),Buffer.from(v.png,'base64')))
    q.forEach(v=>delete v.png)
    if(!scout&&!trial){
      q.forEach(pic=>{assert.equal(pic.view[2],2.625);assert.equal(pic.tag,row.sample)})
      const silhouettes=await p.evaluate(views=>{
        const out=[],el=document.querySelector('#display')
        TEST.setResolution(1)
        const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
        const w=c.width=432,h=c.height=270
        for(const [yaw,pitch] of views){
          TEST.view(yaw,pitch,.79);TEST.step(40)
          g.clearRect(0,0,w,h);g.drawImage(el,0,0,w,h)
          const data=g.getImageData(0,0,w,h).data, bytes=new Uint8Array(w*h/8)
          let l=w,t=h,r=0,b=0,area=0
          for(let i=0;i<w*h;i++){
            if(data[4*i+3]<128)continue
            area++;bytes[i>>3]|=1<<(i&7)
            const x=i%w,y=i/w|0
            if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y
          }
          out.push({time:TEST.inspect().now,area,bounds:[l,t,r,b],mask:btoa(String.fromCharCode(...bytes))})
        }
        TEST.setResolution(2)
        return out
      },masks)
      stats.push({...row,shots:q,silhouettes})
    }
  }
  if(scout||trial){
    const data=await p.evaluate(async atlas=>{
      const c=document.createElement('canvas'),g=c.getContext('2d');c.width=1536;c.height=1440
      for(let i=0;i<atlas.length;i++){
        const img=new Image();img.src='data:image/png;base64,'+atlas[i]
        await img.decode();g.drawImage(img,i%4*384,Math.floor(i/4)*240)
      }
      return c.toDataURL().split(',')[1]
    },atlas)
    fs.writeFileSync(path.join(test,'macro-'+label+'.png'),Buffer.from(data,'base64'))
  }
  return stats
}
const beforePath=path.join(test,'macro-81.json'),afterPath=path.join(test,'macro-9.json')
function save(f,value){fs.writeFileSync(f,JSON.stringify(value,null,2))}
function compile(){
  const a=JSON.parse(fs.readFileSync(beforePath)),b=JSON.parse(fs.readFileSync(afterPath))
  let results=[]
  for(let j=0;j<12;j++){
    const old=a[j],current=b[j]
    assert(old.shots.some((v,s)=>v.tris!==current.shots[s].tris),'No model change in '+old.code)
    let macro=[]
    for(let s=0;s<2;s++){
      for(let k of ['ms','tag','view','framing'])assert.deepEqual(old.shots[s][k],current.shots[s][k],old.code+' '+k)
      const {ms,tag,view,framing,tris}=current.shots[s]
      const img=v=>fs.readFileSync(path.join(dir,old.code+'-'+s+'-'+v+'.webp'))
      assert(!img('81').equals(img('9')),'Identical images '+old.code+' '+s)
      macro.push({ms,tag,view,framing,triangles:[old.shots[s].tris,tris]})
    }
    const silhouettes=old.silhouettes.map((v,k)=>{
      const e=current.silhouettes[k]
      assert.equal(e.time,v.time);assert(v.area>1000&&e.area>1000)
      const left=Buffer.from(v.mask,'base64'),right=Buffer.from(e.mask,'base64')
      let delta=0
      for(let n=0;n<left.length;n++)for(let x=left[n]^right[n];x;x&=x-1)delta++
      const iou=(v.area+e.area-delta)/(v.area+e.area+delta)
      return {view:['front','near-side','underside','back'][k],area:[v.area,e.area],differentPixels:delta,
        bounds:[v.bounds,e.bounds],edgeMax:Math.max(...v.bounds.map((n,i)=>Math.abs(n-e.bounds[i]))),iou:+iou.toFixed(6)}
    })
    results.push({id:old.code,macro,silhouettes})
  }
  const all=results.flatMap(r=>r.silhouettes)
  const summary={pairs:24,samples:all.length,overlapMin:Math.min(...all.map(x=>x.iou)),maxEdgeShift:Math.max(...all.map(x=>x.edgeMax))}
  save(path.join(test,'macrobook.json'),{summary,macro:{width,height,dpi:2,output:[1088,680],zoom:2.625,clock:'manual'},alpha:{resolution:[432,270],zoom:.79,threshold:128,angles:masks},results})
  console.log(summary)
  const template=fs.readFileSync(path.join(__dirname,'macrobook.html'),'utf8')
  fs.writeFileSync(path.join(out,'微距对照.html'),template.replace('/*SKINS*/[]',()=>JSON.stringify(codes)))
}
async function review(p){
  await p.setViewportSize({width:1196,height:840})
  await p.goto(pathToFileURL(path.join(out,'微距对照.html')).href+'?model=0&skin=1')
  await p.waitForLoadState('load')
  assert.equal(await p.locator('#skin').innerText(),codes[1].name)
  await p.locator('#prev').click()
  const r=await p.locator('#split').boundingBox()
  await p.mouse.move(r.x+r.width/2,r.y+r.height/2)
  await p.mouse.down();await p.mouse.move(r.x+r.width*.31,r.y+r.height/2,{steps:7});await p.mouse.up()
  assert(Math.abs(Number(await p.locator('#split').inputValue())-31)<1)
  await p.screenshot({path:path.join(test,'macro-desktop.png'),fullPage:true})
  const result=await p.evaluate(async()=>{
    const $=id=>document.getElementById(id)
    let n=0
    for(const el of document.querySelectorAll('.tile')){
      el.click()
      for(const id of ['front','rear']){
        $(id).click()
        await Promise.all([$('old').decode(),$('fresh').decode()])
        if($('old').naturalWidth!==1088||$('fresh').naturalWidth!==1088)throw Error('incorrect crop')
        n++
      }
    }
    return n
  })
  assert.equal(result,24)
  await p.setViewportSize({width:375,height:780})
  await p.locator('#next').click()
  await p.screenshot({path:path.join(test,'macro-mobile.png')})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert((await p.locator('#open').getAttribute('href')).includes('model=0&skin=0&back=1'))
  const html=fs.statSync(target)
  const files=fs.readdirSync(dir).filter(name=>/-9\.webp$/.test(name)).map(name=>fs.statSync(path.join(dir,name)))
  assert.equal(files.length,24)
  assert(files.every(file=>file.mtimeMs>=html.mtimeMs),'Refresh V9 shots after a rebuild')
  await p.goto(pathToFileURL(target).href+'?qa=1&clock=1&dpi=2&model=0')
  await p.waitForFunction(()=>window.ready,{}, {timeout:95000})
  const finish=await p.evaluate(()=>TEST.inspect().finish)
  assert(finish,'Expected V9 inspection API')
  const file=path.join(test,'macrobook.json')
  const resultBook=JSON.parse(fs.readFileSync(file))
  resultBook.verification={pairs:result,finishAPI:finish,htmlSize:html.size,firstCaptureAfterBuildMs:Math.floor(Math.min(...files.map(v=>v.mtimeMs))-html.mtimeMs)}
  save(file,resultBook)
  console.log('Verified',result,'pairs, deep link, slider and mobile layout',resultBook.verification)
}
run(async({p})=>{
  if(process.argv.includes('review'))return review(p)
  if(scout||trial)return record(p,source,scout?'scout':'trial')
  fs.mkdirSync(dir,{recursive:true})
  if(process.argv.includes('publish'))return compile()
  if(!process.argv.includes('after'))save(beforePath,await record(p,source,'81'))
  if(process.argv.includes('before'))return
  save(afterPath,await record(p,target,'9'))
  compile()
  await review(p)
}).catch(e=>{console.error(e);process.exitCode=1})

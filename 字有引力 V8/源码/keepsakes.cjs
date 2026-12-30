const {run}=require('./lab.cjs'),path=require('node:path'),fs=require('node:fs'),{test}=require('./paths.cjs')
const crypto=require('node:crypto'),assert=require('node:assert/strict'),names=require('./series.json').flatMap(v=>v.skins.map(s=>s.name))
const text='今天我决定准时下班。把没写完的清单折成纸飞机，从工位飞出去，经过楼下的花店、傍晚的电车，最后停在海边。海风替我翻开那张纸，上面只剩一行字。今晚的任务，是和朋友慢慢吃一顿饭，再看一场没有截止日期的日落。'
run(async({p,go,use,step,errors,requests})=>{
 const rows=[]
 await p.setViewportSize({width:1158,height:848})
 await go('&dpi=1.25')
 const card=async j=>{
    await p.keyboard.press('p')
    await p.waitForSelector('dialog#postcard[open]',{timeout:4000})
    await p.waitForTimeout(225)
    assert.equal(await p.getAttribute('#paper','aria-label'),text)
    assert((await p.textContent('#printName')).includes(names[j]))
    const [d]=await Promise.all([p.waitForEvent('download'),p.click('#exportPrint')])
    const b=fs.readFileSync(await d.path())
    assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a')
    const w=b.readUInt32BE(16),h=b.readUInt32BE(20)
    assert.equal(w,1080);assert(h>=1288&&b.length>90000);assert(d.suggestedFilename().includes(names[j]))
    await p.click('#closePrint')
    return {width:w,height:h,hash:crypto.createHash('sha256').update(b).digest('hex'),data:b}
 }
 for(let j=0;j<12;j++){
    await use(j>>1,j%2)
    await p.evaluate(t=>{
       TEST.fill(t);TEST.step(528,false);TEST.tap('trigger')
       for(let b=0;b<581;b++)TEST.step(32,b%24===0)
       TEST.step(67)
    },text)
    await p.waitForFunction(t=>document.getElementById('spoken').textContent===t,text,{timeout:3200})
    const a=await card(j)
    fs.writeFileSync(path.join(test,'paper-'+j+'.png'),a.data)
    await use(j>>1,1-j%2)
    const b=await card(j)
    const row={j,name:names[j],switchedTo:names[j^1],bytes:a.data.length,dimensions:[a.width,a.height],original:a.hash,retained:b.hash,identical:a.hash===b.hash}
    console.log(j,row.dimensions,row.identical)
    rows.push(row);fs.writeFileSync(path.join(test,'keepsakes.json'),JSON.stringify({rows,errors,requests},null,1))
 }
 assert(rows.every(r=>r.identical))
 assert.equal(new Set(rows.map(r=>r.original)).size,12)
}).catch(e=>{console.error(e);process.exitCode=1})

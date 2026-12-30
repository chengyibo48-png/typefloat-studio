// Show both alternative palettes in the same catalogue for easy comparison.
const {run}=require('./lab.cjs'),path=require('node:path'),{gallery}=require('./paths.cjs')
run(async ({p,go,click,step,use})=>{
  await p.setViewportSize({width:916,height:848})
  await go('&dpi=1.2&model=1&skin=1')
  await use(1,1); await use(5,1)
  await step(500)
  await click('dial')
  const wait=async name=>{
    await p.locator('#cards button').last().waitFor({state:'visible'})
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('#cards img')].map(i=>i.decode()))})
    await p.screenshot({path:path.join(gallery,name+'.png'),animations:'disabled'})
  }
  await wait('选择枪械')
  await p.locator('#cards [data-model="1"]').click()
  await wait('选择皮肤')
}).catch(e=>{console.error(e);process.exitCode=1})


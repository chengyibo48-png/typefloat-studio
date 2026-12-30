const {run}=require('./lab.cjs')
run(async({p,go,state})=>{await p.setViewportSize({width:1920,height:1080});await go('&model=0&dpi=1.05');await p.evaluate(()=>{for(let i=0;i<120;i++)TEST.step(1000/60)});console.log(await state())}).catch(e=>{console.error(e);process.exitCode=1})

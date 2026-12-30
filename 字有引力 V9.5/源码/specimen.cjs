const {run}=require('./lab.cjs'),fs=require('fs'),path=require('path'),zlib=require('zlib')
const js=require('esbuild').buildSync({nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),entryPoints:[path.join(__dirname,'specimen.js')],bundle:true,globalName:'sampleArt',format:'iife',write:false,minify:true}).outputFiles[0].text
run(async({p,go})=>{
 await go('&dpi=1')
 await p.addScriptTag({content:js})
 for(let [i,name] of ['post','soda','press','luna','flora','radio'].entries())for(let k=0;k<2;k++){
   if(process.argv.includes("sea-radio")&&i!==1&&i!==5)continue
   const value=await p.evaluate(a=>sampleArt.extract(...a),[i,k])
   const payload=zlib.gzipSync(JSON.stringify(value))
   fs.writeFileSync(path.join(__dirname,'data',name+k+'.relief'),payload)
   console.log(name,k,payload.length)
 }
}).catch(e=>{console.error(e);process.exitCode=1})

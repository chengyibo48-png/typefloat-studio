const path=require('path'),fs=require('fs')
const {test}=require('./paths.cjs')
const js=path.join(test,'rig.cjs')
require('esbuild').buildSync({nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),entryPoints:[path.join(__dirname,'choreography.js')],bundle:true,platform:'node',format:'cjs',outfile:js,logLevel:'silent'})
const {performanceClip}=require(js)
for(const id of ['post','soda','press','luna','flora','radio']){
 const meta=require('./data/'+id+'.json')
 for(let k=0;k<2;k++){
   const out=performanceClip(meta,k)
   fs.writeFileSync(path.join(__dirname,'data',id+k+'.track'),JSON.stringify(out))
   console.log(id,k,Object.keys(out.keys).length,out.markers.at(-1))
 }
}

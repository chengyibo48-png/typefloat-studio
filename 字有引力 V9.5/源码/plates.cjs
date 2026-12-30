const {run}=require('./lab.cjs'),esbuild=require('esbuild'),fs=require('fs'),path=require('path')
const {gallery,test}=require('./paths.cjs'),spec=require('./series.json'),{stem}=require('./listen.cjs')
const js=esbuild.buildSync({nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),entryPoints:[path.join(__dirname,'plates.js')],write:false,bundle:true,globalName:'plates',minify:true,format:'iife'}).outputFiles[0].text
const detail=path.join(gallery,'细节'),cuts=path.join(gallery,'剪影')
for(let d of [detail,cuts])fs.mkdirSync(d,{recursive:true})
run(async({p,go})=>{
 await go('&dpi=1')
 await p.addScriptTag({content:js})
 const silhouette=[],pick=process.argv.filter(a=>/^\d+$/.test(a)).map(Number)
 for(let j=0;j<12;j++){
    if(pick.length&&!pick.includes(j))continue
    const name=stem(j>>1,j%2)
    const [data,mask]=await p.evaluate(j=>plates.photo(j),j)
    fs.writeFileSync(path.join(detail,name+'.jpg'),Buffer.from(data,'base64'))
    fs.writeFileSync(path.join(cuts,name+'.png'),Buffer.from(mask,'base64'))
    silhouette.push(mask)
    console.log(name,data.length)
 }
 if(pick.length)return
 const bin=await p.evaluate(async shots=>{
    let c=document.createElement('canvas'),g=c.getContext('2d')
    c.width=1020;c.height=276
    g.fillStyle='white';g.fillRect(0,0,1020,276)
    for(let i=0;i<12;i++){
       const im=new Image();im.src='data:image/png;base64,'+shots[i];await im.decode()
       const x=21+Math.floor(i/2)*170,y=18+(i%2)*122
       g.drawImage(im,x,y)
    }
    return c.toDataURL('image/png').split(',')[1]
 },silhouette)
 fs.writeFileSync(path.join(gallery,'轮廓测试.png'),Buffer.from(bin,'base64'))
}).catch(e=>{console.error(e);process.exitCode=1})

const fs=require('fs'),path=require('path')
const dir=require('./paths.cjs').out,names=['post','soda','press','luna','flora','radio']
const opt=process.argv.slice(2),dev=opt.includes('study'),trial=opt.includes('trial')
const file=f=>path.join(__dirname,f)
const read=f=>fs.readFileSync(file(f),'utf8')
const js=require('esbuild').buildSync({nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),entryPoints:[file(dev?'study.js':'app.js')],bundle:true,write:false,minify:!dev,charset:'utf8',target:'es2022',format:'iife'}).outputFiles[0].text
const license=fs.readFileSync(path.resolve(path.dirname(require.resolve('three')),'../LICENSE'),'utf8')
const third='Three.js r181 · https://threejs.org/\n'+license+'\nfflate 0.8.2 · https://github.com/101arrowz/fflate/blob/v0.8.2/LICENSE\n'+license.replace(/Copyright[^\n]+/,'Copyright (c) 2023 Arjun Barrett')+'\n\n'+read('采样来源.md').replaceAll('*/','* /').replaceAll('</script','<\\/script')
const body=dev?'<!doctype html><meta charset=utf-8><style>body{margin:0}#stage,canvas{width:100vw;height:100vh}canvas{filter:drop-shadow(0 15px 16px #122e3b55)}</style><div id="stage"></div>__BODY__': read('template.html')
const assets=names.map((name,i)=>{
 let p=file('data/'+name+'.bin')
 if(!fs.existsSync(p)&&(dev||trial))p=file('data/post.bin')
 return '<script type="application/octet-stream" id="part'+i+'">'+fs.readFileSync(p).toString('base64')+'</script>'
}).join('')
const thumbs=names.flatMap((id,i)=>[0,1].map(k=>{
  const path=file('data/thumb'+i+k+'.webp')
  if(!fs.existsSync(path)&&!trial&&!dev)throw Error('Run thumbs.cjs first')
  return fs.existsSync(path)?'<img alt="" src="data:image/webp;base64,'+fs.readFileSync(path).toString('base64')+'">':'<span></span>'
})).join('')
const html=body.replace('__CSS__',()=>read('stage.css')).replace('__THUMB__',()=>thumbs).replace('__BODY__',()=>assets+'<script>/*! '+third+' */\n'+js.replaceAll('</script','<\\/script')+'</script>')
const dest=dev?file('test/study.html'):trial?file('test/trial.html'):path.join(dir,'互动预览.html')
if(!dev&&!trial)fs.writeFileSync(path.join(dir,'开源许可.txt'),third)
fs.writeFileSync(dest,html);console.log('Packed',dest,html.length)

if(!dev&&!trial){
 const root=path.join(dir,'分享'),site=path.join(root,'网页发布包')
 fs.mkdirSync(path.join(site,'assets'),{recursive:true})
 const parts=names.map((name,i)=>{
   const data=fs.readFileSync(file('data/'+name+'.bin')),src='assets/'+(i+1)+'.bin'
   fs.writeFileSync(path.join(site,src),data)
   return '<script type="application/octet-stream" id="part'+i+'" data-src="'+src+'" data-size="'+data.length+'"></script>'
 }).join('')
 const web=html.replace(assets,()=>parts)
 fs.writeFileSync(path.join(site,'index.html'),web)
 fs.writeFileSync(path.join(root,'字有引力-直接试玩.html'),html)
 console.log('Static site page',Buffer.byteLength(web),'bytes; 6 model files loaded on demand')
}

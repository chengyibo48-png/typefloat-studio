// Same camera per pair. Only the backgrounds and typesetting use a second canvas.
const {run}=require('./lab.cjs'),esbuild=require('esbuild'),fs=require('fs'),path=require('path')
const {gallery,test}=require('./paths.cjs'),spec=require('./series.json')
const scenery=esbuild.buildSync({nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),entryPoints:[path.join(__dirname,'world.js')],globalName:'places',write:false,minify:true,bundle:true,format:'iife'}).outputFiles[0].text
async function paint({covers,spec,q}){
 const d=document.createElement('canvas'),ctx=d.getContext('2d')
 const w=2140,h=1490,margin=54,gw=16,gh=18,cw=(w-2*margin-3*gw)/4,ch=399,x0=margin,y0=161
 d.width=w*q;d.height=h*q;ctx.scale(q,q)
 function pen(f){ctx.fillStyle=ctx.strokeStyle=f}
 function text(s,x,y,size,c,b=700,ls=0,face='"Microsoft YaHei UI","Microsoft YaHei",sans-serif',align='left'){
   ctx.font=b+' '+size+'px '+face;ctx.letterSpacing=ls+'px';ctx.textAlign=align;pen(c);ctx.fillText(s,x,y)
 }
 function box(x,y,w,h,r,fill){pen(fill);ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
 const mono='Consolas,monospace',navy='#102432',cream='#fffaf1',faint='#9db1ba'
 box(0,0,w,h,0,navy)
 ctx.save();ctx.translate(104,84);ctx.rotate(-.495)
 pen('#f65b48');ctx.beginPath();ctx.arc(0,0,38,0,2*Math.PI);ctx.fill()
 ctx.lineWidth=4;pen('#95ece2');ctx.beginPath();ctx.ellipse(0,0,59,14,0,-.502,3.53);ctx.stroke()
 pen(cream);ctx.beginPath();ctx.moveTo(0,-23)
 for(let j=0;j<4;j++){ctx.quadraticCurveTo(2,-3,23,0);ctx.rotate(Math.PI/2)}ctx.closePath();ctx.fill()
 ctx.beginPath();ctx.arc(46,-9,8.6,0,2*Math.PI);ctx.fill();ctx.restore()
 text('字有引力',179,106,60,cream,900,3)
 text('TYPE FLOAT',491,79,26,'#84e1d5',700,4,mono)
 text('COLLECTION    /    08',493,111,17,faint,600,1,mono)
 text('一句话，十二种出场方式。',w-margin+12,99,39,cream,700,2,undefined,'right')
 const assets=await Promise.all(covers.map(async v=>{let img=new Image();img.src=v;await img.decode();return img}))
 for(let j=0;j<12;j++){
   const i=j>>1,k=j%2,col=j%4,row=Math.floor(j/4),x=x0+col*(cw+gw),y=y0+row*(ch+gh)
   const m=spec[i],s=m.skins[k]
   ctx.save();ctx.translate(x,y)
   ctx.beginPath();ctx.roundRect(0,0,cw,ch,24);ctx.clip()
   const bg=document.createElement('canvas'),dark=places.skyArt(bg,{i,skin:k},false,1030,777)
   ctx.drawImage(bg,0,0,cw,ch)
   const label='0'+(i+1)+' '+['A','B'][k],fg=dark?'#fdf9ec':navy
   box(22,21,74,32,17,dark?'#fdf9ec':navy)
   text(label,59,43.9,20,dark?navy:cream,700,1,mono,'center')
   text(m.name,109,46,22,fg,700,1)
   const art=assets[j]
   const factor=Math.min((cw-44)/art.width,257/art.height)
   const sw=art.width*factor,sh=art.height*factor
   ctx.save()
   ctx.shadowColor='#10273844';ctx.shadowBlur=q*13;ctx.shadowOffsetY=q*10
   ctx.drawImage(art,(cw-sw)*.5,192-sh*.5,sw,sh)
   ctx.restore()
   const grad=ctx.createLinearGradient(0,313,0,ch)
   grad.addColorStop(0,dark?'#14213500':'#fffdf100');grad.addColorStop(1,dark?'#142135ae':'#fffdf1cb')
   box(0,313,cw,ch-313,0,grad)
   text(s.name,26,372,32,fg,800,1.7)
   text(s.art,cw-26,371,20,fg,500,.3,undefined,'right')
   for(let a=0;a<3;a++){
     pen('#'+s.colors[[1,0,2][a]]);ctx.beginPath();ctx.arc(cw-65+16*a,35,8.7,0,Math.PI*2);ctx.fill()
     pen('#ffffff99');ctx.lineWidth=1.4;ctx.stroke()
   }
   ctx.restore()
 }
 text('点击握把装填  ·  扣下扳机逐字发射  ·  轻点枪尾切换款式',margin,1451,22,cream,500,1)
 text('06  MODELS     /     12  EDITIONS        +        WEBGL    3D',w-margin,1450,20,faint,700,1,mono,'right')
 return d.toDataURL('image/png').split(',')[1]
}
run(async({p})=>{
 await p.addScriptTag({content:scenery})
 const covers=spec.flatMap((_,i)=>[0,1].map(k=>'data:image/webp;base64,'+fs.readFileSync(path.join(test,'cover'+i+k+'.webp')).toString('base64')))
 for(let q of [1,.6]){
   const data=await p.evaluate(paint,{covers,spec,q})
   const file=q===1?path.join(gallery,'十二款总览.png'):path.join(test,'board.png')
   fs.writeFileSync(file,Buffer.from(data,'base64'));console.log(file)
   if(q!==1)fs.copyFileSync(file,path.join(gallery,'总览预览.png'))
 }
}).catch(e=>{console.error(e);process.exitCode=1})

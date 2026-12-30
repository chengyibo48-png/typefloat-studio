const {run}=require('./lab.cjs'),fs=require('fs'),path=require('path'),{test,gallery}=require('./paths.cjs')
run(async({p})=>{
 const back=process.argv.includes('back'),dir=path.join(gallery,back?'背面':'摄影棚')
 const audit=[]
 const names=fs.readdirSync(dir).filter(s=>s.endsWith('.png')).sort()
 if(names.length!==12)throw Error('Expect 12 Cycles photographs')
 await p.evaluate(()=>{
     window.sheet=document.createElement('canvas')
     sheet.width=1472;sheet.height=774
     window.g=sheet.getContext('2d')
     g.fillStyle='#acbfc9';g.fillRect(0,0,1472,774)
 })
 for(const [j,k] of names.entries()){
    const bin=fs.readFileSync(path.join(dir,k)).toString('base64')
    const row=await p.evaluate(async([j,k,bin])=>{
       const img=new Image();img.src='data:image/png;base64,'+bin
       await img.decode()
       const x=(j%4)*368,y=Math.floor(j/4)*258
       if(img.naturalWidth!==1728||img.naturalHeight!==1080)throw Error(k)
       const panel=document.createElement('canvas')
       panel.width=1728;panel.height=1080
       const ctx=panel.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0)
       const px=ctx.getImageData(0,0,1728,1080).data
       let left=1728,right=0,top=1080,bottom=0,cnt=0
       for(let pos=3;pos<px.length;pos+=4){
          if(px[pos]<100)continue
          let id=pos>>2,a=id%1728,b=Math.floor(id/1728)
          left=Math.min(left,a);right=Math.max(right,a)
          top=Math.min(top,b);bottom=Math.max(bottom,b);cnt++
       }
       const gr=g.createLinearGradient(x,y,x+366,y+240)
       gr.addColorStop(0,'#eee9dd');gr.addColorStop(.53,'#dce6e3');gr.addColorStop(1,'#bccacf')
       g.fillStyle=gr;g.fillRect(x,y,366,256);g.imageSmoothingQuality='high'
       g.save();g.shadowColor='#16283456';g.shadowBlur=11;g.shadowOffsetY=9
       g.drawImage(img,x+1,y+1,364,227.5);g.restore()
       g.font='bold 15px Microsoft YaHei';g.fillStyle='#1e3140';g.fillText(k.slice(0,-4).split('-').join('    '),x+17,y+239)
       return {name:k,padding:[left,top,1727-right,1079-bottom],coverage:+(cnt/(1728*1080)).toFixed(4)}
    },[j,k,bin])
    audit.push(row)
 }
 const data=await p.evaluate(()=>sheet.toDataURL('image/png').split(',')[1])
 fs.writeFileSync(path.join(gallery,back?'背面机关.png':'棚拍对照.png'),Buffer.from(data,'base64'))
 fs.writeFileSync(path.join(test,back?'native-back.json':'native-front.json'),JSON.stringify(audit,null,1))
 for(let a of audit)if(Math.min(...a.padding)<2||a.coverage<.12)throw Error(JSON.stringify(a))
 console.log('verified',names.length,'photographs')
}).catch(e=>{console.error(e);process.exitCode=1})

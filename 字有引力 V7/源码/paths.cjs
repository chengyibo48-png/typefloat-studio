const fs=require('fs'),path=require('path')
const out=process.env.TF_OUT?path.resolve(process.env.TF_OUT):path.basename(__dirname)==='源码'?path.resolve(__dirname,'..'):path.resolve(__dirname,'../../../字有引力 V6')
const test=path.resolve(__dirname,'test'),gallery=path.join(out,'展示')
for(const dir of [out,test,gallery,path.join(out,'模型'),path.resolve(__dirname,'data')])fs.mkdirSync(dir,{recursive:true})
module.exports={out,test,gallery}

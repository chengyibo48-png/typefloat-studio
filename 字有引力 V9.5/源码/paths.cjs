const fs=require('fs'),path=require('path')
const out=process.env.TF_OUT?path.resolve(process.env.TF_OUT):path.resolve(__dirname,'..')
const test=path.resolve(__dirname,'test'),gallery=path.join(out,'展示')
for(const dir of [out,test,gallery,path.join(out,'模型'),path.resolve(__dirname,'data')])fs.mkdirSync(dir,{recursive:true})
const film=process.env.TF_FILM?path.resolve(process.env.TF_FILM):path.join(test,'film')
module.exports={out,test,gallery,film}

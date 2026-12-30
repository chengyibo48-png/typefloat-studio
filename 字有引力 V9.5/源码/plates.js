// Inspection views of the runtime geometry. Cameras are refit per body, never a crop of a hero.
import * as T from 'three'
import {studio} from './studio'
import {spec,V,pi,model,disposeTree} from './loader'
import {chamber} from './chamber'
import {levers} from './action'
const kit=studio(document.createElement('div'),true)
const {scene,camera,r}=kit
camera.layers.enable(1)
const clay=new T.MeshStandardMaterial({roughness:.854,metalness:0,color:0xbfc7cc})
const flat=new T.MeshBasicMaterial({color:0,toneMapped:false})
const sans='"Microsoft YaHei","Microsoft YaHei UI",sans-serif',mono='Consolas, monospace'
function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
export function photo(j){
 const i=j>>1,k=j%2,m=model(i,k),d=spec[i],s=d.skins[k]
 const code='0'+(i+1)+'AB'[k],noon='#152d39',light='#e0eceb',shell='#f3f1e9'
 const paper=canvas(1920,1514),g=paper.getContext('2d')
 g.imageSmoothingQuality='high'
 function label(l,x,y,size=26,bold=700,ink=noon,f=sans,align='left'){
   g.font=bold+' '+size+'px '+f;g.fillStyle=ink;g.textAlign=align;g.fillText(l,x,y)
 }
 function box(x,y,w,h,c,rr=14){
   g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,rr);g.fill()
 }
 box(0,0,1920,1514,shell,0)
 box(43,31,103,54,noon,10)
 label(code,94,69,31,700,shell,mono,'center')
 label(d.name,170,74,41);label('/',359,73,40,400,'#788b92',mono)
 label(s.name,407,74,41)
 label(d.kind+'    ·    '+s.art,638,69,27,500)
 label('TYPE FLOAT     /     STUDY    '+('0'+(j+1)).slice(-2)+'    OF    12',1875,68,24,700,noon,mono,'right')
 const wells=m.info.well,rig=levers(m,false)
 scene.add(m.body)
 kit.lighting(i,false,k);m.body.updateMatrixWorld()
 const original={yaw:m.info.yaw,pitch:m.info.pitch,roll:m.info.roll}
 function fit(w,h,yaw,pitch,roll=0){
    Object.assign(m.info,{yaw,pitch,roll})
    const a=kit.home(m,w*.953,h*.916)
    kit.position(a.center,yaw,pitch,roll,a.span)
    Object.assign(m.info,original)
 }
 function panel(x,y,w,h,mode,caption,aim,sub=''){
    kit.resize(w,h,1.42)
    aim(w,h)
    scene.overrideMaterial=mode==='clay'?clay:null
    r.render(scene,camera)
    scene.overrideMaterial=null
    g.save();g.beginPath();g.roundRect(x,y,w,h,14);g.clip()
    const b=g.createLinearGradient(x,y,x+w*.5,y+h)
    if(mode==='clay'){b.addColorStop(0,'#fafdff');b.addColorStop(1,'#dadfe0')}
    else{b.addColorStop(0,'#fffef9');b.addColorStop(.49,'#'+s.bg[0]);b.addColorStop(1,'#'+s.bg[2])}
    box(x,y,w,h,b,0)
    g.shadowColor='#14293844';g.shadowOffsetY=12;g.shadowBlur=14
    g.drawImage(r.domElement,x,y,w,h);g.restore()
    label(caption,x+3,y+h+34,22)
    if(sub)label(sub,x+w-5,y+h+33,20,500,'#405866',sans,'right')
 }
 function headOn(w,h){
    const pitch=.026,yaw=-pi*.5
    fit(w,h,yaw,pitch)
 }
 panel(44,114,472,322,'clay','01　出字口正视',headOn)
 panel(536,114,733,322,'clay','02　正侧', (w,h)=>fit(w,h,0,0,0))
 panel(1289,114,587,322,'clay','03　背面', (w,h)=>fit(w,h,-pi-.259,.107))
 const silhouette=canvas(128,94)
 const b=new T.Box3().setFromPoints(m.sample),dim=b.getSize(new V()),center=b.getCenter(new V())
 const W=dim.x*1.046,H=W*94/128
 const ortho=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,100)
 ortho.position.copy(center).add(new V(0,0,22));ortho.lookAt(center)
 kit.resize(128,94,4)
 scene.overrideMaterial=flat;r.render(scene,ortho);scene.overrideMaterial=null
 let sg=silhouette.getContext('2d');sg.imageSmoothingQuality='high';sg.drawImage(r.domElement,0,0,128,94)
 const water=chamber(m)
 water.fill('今天就到这里！',0)
 for(let z=1;z<=27;z++){
    water.update(z*32,.032,1,0,false,false)
    rig.animate(z*32,.032,false,false,999,false,111,1)
 }
 m.body.updateMatrixWorld()
 panel(44,504,1004,410,'color','04　整机',(w,h)=>fit(w,h,original.yaw,original.pitch,original.roll),s.texture)
 const target=new V(wells.x,wells.y,wells.z+.046)
 const span=Math.max(wells.w*1.12*410/808,wells.h*1.44)
 panel(1068,504,808,410,'color','05　字仓',()=>kit.position(target,-.104,.049,-.018,span),s.style)
 const tip=m.mouths[0].getWorldPosition(new V())
 if(m.mouths.length===2)tip.lerp(m.mouths[1].getWorldPosition(new V()),.5)
 tip.x+=[.66,.76,.94,1.09,.75,.81][i];tip.z=.08
 const max=[3.43,4.12,2.92,3.87,4.81,5.35][i]
 panel(44,984,600,385,'color','06　出字结构',()=>kit.position(tip,-.976,.194,-.067,max),d.sign.split('，')[0])
 const a=m.spots.grip.clone().lerp(m.spots.trigger,.452)
 a.y-=.131
 const zoom=[3.68,3.46,3.29,3.53,4.21,3.72][i]
 function detail(){kit.position(a,-.149,.118,-.04,zoom)}
 panel(664,984,596,385,'color','07　握把与扳机',detail,'松开')
 for(let f=1;f<=9;f++)rig.animate(864+f*16,.016,true,true,144-f*16,false,144,1)
 m.body.updateMatrixWorld()
 panel(1280,984,596,385,'color','08　同机位预压',detail,'按下')
 box(44,1435,1832,2,'#99aaa9',0)
 label('字有引力     /     工艺图鉴',44,1480,24)
 label(s.sound+'      ·      首字 '+s.timing[0]+' ms      ·      四拍 '+s.timing.slice(1,5).join(' / ')+' ms',1875,1481,23,500,'#36515e',sans,'right')
 water.clear();disposeTree(m.body)
 return [paper.toDataURL('image/jpeg',.954).split(',')[1],silhouette.toDataURL('image/png').split(',')[1]]
}

export function overview(mode){
 const W=418,H=263,c=canvas(W*4,H*3),g=c.getContext('2d')
 g.fillStyle='#c2d3d3';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high'
 for(let j=0;j<12;j++){
   const i=j>>1,k=j%2,m=model(i,k)
   const {yaw,pitch,roll}=m.info
   const x=(j%4)*W,y=Math.floor(j/4)*H
   scene.add(m.body)
   kit.lighting(i,false,k)
   if(mode==='back'){m.info.yaw=-pi-.3;m.info.pitch=.14;m.info.roll=-.045}
   if(mode==='above'){m.info.yaw=.39;m.info.pitch=1.128;m.info.roll=.05}
   if(mode==='detail'){m.info.yaw=-pi*.755;m.info.pitch=-.25;m.info.roll=.075}
   kit.resize(W,H,1.4)
   const a=kit.home(m,W*.936,H*.94)
   kit.position(a.center,a.yaw,a.pitch,a.roll,a.span)
   r.render(scene,camera)
   g.fillStyle='#e4e8e5';g.fillRect(x,y,W-2,H-2)
   g.drawImage(r.domElement,x,y,W,H)
   disposeTree(m.body)
 }
 return c.toDataURL('image/jpeg',.94).split(',')[1]
}

import {studio} from './studio'
import {model,$,disposeTree} from './loader'
const stage=studio($('stage'))
stage.resize(innerWidth,innerHeight,1.55)
let m
window.draw=(i,k,yaw,pitch,roll=0,zoom=1)=>{
 if(m)disposeTree(m.body)
 m=model(i,k)
 const s=m.style
 document.body.style.background='radial-gradient(ellipse at 34% 13%,#'+s.bg[1]+',#'+s.bg[0]+' 49%,#'+s.bg[2]+')'
 stage.scene.add(m.body)
 stage.lighting(i,false)
 const a=stage.home(m,innerWidth*.89,innerHeight*.816)
 stage.position(a.center,yaw??a.yaw,pitch??a.pitch,yaw==null?a.roll:roll,a.span/zoom)
 stage.r.render(stage.scene,stage.camera)
 return stage.r.info.render
}
window.ready=true

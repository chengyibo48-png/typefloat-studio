import {$} from './loader'
import anchors from './data/landmarks.json'
const ns='http://www.w3.org/2000/svg'
// Anchor coordinates come from the exact meshes in the selector photograph.
// Keep the annotations inside the handbook. Nothing covers the model itself.
export function diagram(m,image,sound){
 const guide=$('learn')
 guide.replaceChildren()
 const box=(name,props,parent)=>{
   const q=document.createElementNS(ns,name)
   for(const k of Object.keys(props))q.setAttribute(k,props[k])
   if(parent)parent.append(q)
   return q
 }
 const w=image?.naturalWidth,h=image?.naturalHeight,location=anchors[m.i*2+m.skin]
 if(!w||!h||!location){if(image)guide.append(image.cloneNode());return}
 const svg=box('svg',{viewBox:'0 0 720 420',role:'img','aria-label':'正面部件示意图，握把装填，扳机发射，枪尾换装，小喇叭控制声音'},guide)
 const scale=Math.min(554/w,326/h),x0=341-w*scale*.5,y0=209-h*scale*.5
 box('image',{x:x0,y:y0,width:w*scale,height:h*scale,href:image.src},svg)
 const calls=[
    ['tank','字仓彩蛋',161,38,129],
    ['sound',sound?'音效开':'音效关',447,38,111],
    ['dial','切换款式',632,93,139],
    ['trigger','扣动扳机',272,379,142],
    ['grip','握把装填',593,376,146]
 ]
 for(const [key,label,x,y,width] of calls){
    const [a,b]=location[key],cx=x0+a*w*scale,cy=y0+b*h*scale
    const ink='#153346',paper='#fffff5'
    for(const [stroke,z] of [[paper,5.5],[ink,2.25]]){
       box('path',{d:'M'+x+','+y+' L'+cx+','+cy,stroke,'stroke-width':z,fill:'none','stroke-linecap':'round'},svg)
    }
    box('circle',{cx,cy,r:8,stroke:ink,'stroke-width':2.3,fill:paper},svg)
    box('circle',{cx,cy,r:4.8,fill:key==='sound'&&sound?'#00bcac':'#ef6250'},svg)
    box('rect',{x:x-width*.5,y:y-21,width,height:42,rx:21,fill:ink,stroke:paper,'stroke-width':1.6},svg)
    box('text',{x,y:y+8.75,'text-anchor':'middle',fill:paper,'font-size':24,'font-weight':700,'letter-spacing':1},svg).textContent=label
 }
}

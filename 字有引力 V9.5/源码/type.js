import * as T from 'three';
import {glyph} from './glyph.js';
const split=new Intl.Segmenter('zh-CN',{granularity:'grapheme'});
export const chars=str=>Array.from(split.segment(str),q=>q.segment);
export const lines=str=>str.split(/\r\n?|\n|\u2028|\u2029/).map(s=>s.trim()).filter(Boolean);
import spec from './series.json'
import {edge} from './faces.js'
import {pigment,rim,decorate} from './printing'
export const themes=spec.flatMap(d=>d.skins.map((s,k)=>({
  name:s.name,tint:parseInt(s.colors[7],16),dark:'#'+edge[d.index*2+k],rim:'#'+s.colors[2],swatch:s.letters.map(c=>parseInt(c,16))
})));
// All visible instances of a character share its outline buffers. Evict
// only when the page turns, never while a fired group is still on screen.
const pool=new Map();
function acquire(c,small,pal){
 const key=(small?'lo':'hi')+pal+'/'+c;
 let slot=pool.get(key);
 if(!slot){
   const mesh=glyph(c,.94,0xfc5871,small,pal);
   const bounds=new T.Box3().setFromObject(mesh).getSize(new T.Vector3());
   slot={mesh,w:Math.max(.39,bounds.x),refs:0};pool.set(key,slot)
 }
 slot.refs++;
 return slot
}
function prune(){
 if(pool.size<=22)return;
 for(const [key,p] of pool){
   if(p.refs)continue;
   p.mesh.children.forEach(m=>{m.material.dispose();m.geometry.dispose()});
   pool.delete(key);if(pool.size<=16)break
 }
}
export function layout(tokens,palette,layer=1){
 const group=new T.Group();
 const units=tokens.map((c,i)=>{
   if(!c.trim())return {i,w:.46,blank:true};
   const base=acquire(c,tokens.length>7,palette),o=base.mesh.clone();
   o.children.forEach(m=>{m.material=m.material.clone();m.layers.set(layer)});
   group.add(o);return {i,w:base.w,base,mesh:o}
 });
 const rows=units.length<=6?1:2,cols=Math.ceil(units.length/rows),gap=.164;
 let width=0;
 for(let row=0;row<rows;row++){
   const line=units.slice(row*cols,(row+1)*cols);
   const rowW=line.reduce((v,q)=>v+q.w,0)+gap*(line.length-1);
   width=Math.max(width,rowW);let x=-rowW/2;
   for(const q of line){
     q.x=x+q.w/2;q.y=((rows-1)/2-row)*1.31;x+=q.w+gap
   }
 }
 const visible=units.filter(q=>!q.blank);
 function tint(p){
  for(const q of visible){
   const hex=parseInt(pigment(p,q.i,layer),16);
   const [side,cream,face]=q.mesh.children;
   side.material.color.set(themes[p].dark);
   cream.material.color.set(layer===0?'#'+rim[p]:(p===2||p===3?themes[p].dark:'#fff6dc'));face.material.color.setHex(hex);
   decorate(face.material,p,layer===1);
   // Paper absorbs the strip light. Keep the stem and the red overprint
   // distinct when the three-dimensional type is still travelling.
   if(layer===0&&(p===4||p===5||p===9)){
     face.material.clearcoat=p===9?.083:.025
     face.material.specularIntensity=p===9?.31:.145
   }
   face.material.emissive.setHex(hex);face.material.emissiveIntensity=layer===1?.21:.082;face.material.roughness=[.33,.52,.14,.22,.55,.52,.36,.41,.45,.45,.31,.2][p]
  }
 }
 tint(palette);
 return {group,units:visible,width,rows,tint,height:rows===2?2.31:1,
   dispose(){
    group.removeFromParent();
    for(const q of visible){q.base.refs--;q.mesh.children.forEach(m=>m.material.dispose())}
    prune()
   }}
}

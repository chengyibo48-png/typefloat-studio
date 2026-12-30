import * as T from 'three';
import {longForm} from './edition'
import {finish,pigment,rim} from './printing'
import {edge,block,cssFont,stroke,readFont,readStroke} from './faces';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {layout,themes,chars} from './type.js';
export function parseMessage(text){
 const clean=chars(text),tokens=[];
 let spaces=0;
 for(const c of clean){
   if(!c.trim()){spaces++;continue}
   tokens.push({c,spaces,mark:/^[。，！、？；：,.?!…~—;:]/u.test(c)});spaces=0
 }
 return tokens
}
// A single atlas for a whole long message. Its alpha contours are sliced in
// local Z, like stacked layers of enamel, with one draw for all instances.
function atlas(tokens,palette,layer){
 const print=!layer&&longForm(tokens.length)
 const texels=144,cols=Math.ceil(Math.sqrt(tokens.length));
 const c=document.createElement('canvas');c.width=c.height=texels*cols;
 const ctx=c.getContext('2d');
 ctx.textBaseline='alphabetic';ctx.textAlign='center';ctx.lineJoin='round';
 ctx.fillStyle='#ffffff';
 const group=new T.Group();
 const units=tokens.map(({c:token},i)=>{
   const emoji=/[\p{Extended_Pictographic}\uFE0F\u20E3\u{1F1E6}-\u{1F1FF}]/u.test(token);
   ctx.font=print&&!emoji?readFont(palette,111):cssFont(palette,111,emoji);
   const m=ctx.measureText(token),x=(i%cols+.5)*texels,y=(Math.floor(i/cols)+.5)*texels;
   const bw=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,bh=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
   const size=Math.min(1.07,109/Math.max(1,bw,bh));
   ctx.save();ctx.translate(x,y);ctx.scale(size*block[palette],size);
   const dx=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,dy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
   if(!emoji){ctx.strokeStyle='#888';ctx.lineWidth=print?readStroke[palette]*111+1.05:stroke[palette]*111+5;ctx.strokeText(token,dx,dy);
   ctx.strokeStyle='#fff';ctx.lineWidth=(print?readStroke:stroke)[palette]*111;ctx.strokeText(token,dx,dy)}
   ctx.fillText(token,dx,dy);ctx.restore();
   const mesh=new T.Object3D();mesh.visible=false;mesh.name='字芯 · '+token;
   return {i,mesh,emoji,w:Math.min(1.05,Math.max(.39,bw*block[palette]*size/108))}
 });
 const map=new T.CanvasTexture(c);map.anisotropy=4;map.generateMipmaps=true;
 const slabs=[];
 for(const depth of [-.069,-.028,.013,.054,.095]){
   const plane=new T.PlaneGeometry(1.26,1.26);
   plane.translate(-.064*depth,.28*depth,depth);slabs.push(plane)
 }
 const geo=mergeGeometries(slabs);slabs.forEach(g=>g.dispose());
 const coords=new Float32Array(tokens.length*2);
 for(let i=0;i<units.length;i++){coords[i*2]=i%cols;coords[i*2+1]=cols-Math.floor(i/cols)-1}
 geo.setAttribute('cell',new T.InstancedBufferAttribute(coords,2));
 const proof=new T.InstancedBufferAttribute(new Float32Array(units.length*4),4)
 proof.setUsage(T.DynamicDrawUsage);geo.setAttribute('proof',proof)
 const mat=new T.ShaderMaterial({
   uniforms:{stamp:{value:map},columns:{value:cols},edgeColor:{value:new T.Color('#'+edge[palette])},rimColor:{value:new T.Color('#'+(layer?edge:rim)[palette])},styleIndex:{value:palette}},
   side:T.DoubleSide,toneMapped:false,alphaToCoverage:true,
   vertexShader:`attribute vec4 proof;varying vec4 inked;varying vec2 gp;attribute vec2 cell; uniform float columns; varying vec2 coord;
     varying vec3 ink;varying float level;varying float v;
     void main(){
       gp=position.xy;coord=(uv+cell)/columns;v=uv.y;
       ink=instanceColor;inked=proof;level=position.z;
       gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
     }`,
   fragmentShader:finish+`varying vec4 inked;varying vec2 gp;uniform float styleIndex;uniform vec3 rimColor;uniform vec3 edgeColor; uniform sampler2D stamp; varying vec2 coord; varying vec3 ink; varying float level;varying float v;
    void main(){
      vec4 pix=texture2D(stamp,coord);
      if(pix.a<.16||(inked.a>.99&&level<.08))discard;
      vec3 col=level>.08?mix(ink*.85,ink*1.15+vec3(.04),v):
        level>.03?mix(ink,edgeColor,.27):edgeColor;
      if(level>.08)col=pix.g<.73?rimColor:tfFace(col,gp,styleIndex);
      if(inked.a>0.){
        // Keep the lit relief in flight. A thin inked face takes over once
        // each character lands. Deep bevels do not close fine counters.
        vec3 settled=inked.rgb;
        if(level<.08)settled=mix(settled,edgeColor,.36);
        if(pix.g<.73)settled=mix(settled,rimColor,.19);
        col=mix(col,settled,inked.a);
      }
      if((inked.a<0.||max(abs(pix.r-pix.g),abs(pix.b-pix.r))>.06)&&level>.08)col=pow(pix.rgb,vec3(2.2));
      gl_FragColor=vec4(col,smoothstep(.17,mix(.64,.85,max(0.,inked.a)),pix.a));
      #include <colorspace_fragment>
    }`
 });
 const stamps=new T.InstancedMesh(geo,mat,units.length);
 stamps.name='聚合字芯';stamps.frustumCulled=false;stamps.layers.set(layer);
 stamps.instanceMatrix.setUsage(T.DynamicDrawUsage);
 group.add(stamps);
 function tint(p){
   const color=new T.Color();
   for(const u of units)stamps.setColorAt(u.i,color.set('#'+pigment(p,u.i,layer)));
   stamps.instanceColor.needsUpdate=true
 }
 tint(palette);
 function sync(){
   let active=0,dirty=false;
   for(const q of units){
     const a=q.emoji?-1:q.dry||0
     if(a!==q.prevDry||q.ink!==q.prevInk){
        const c=q.ink
        proof.setXYZW(q.i,c?.r||0,c?.g||0,c?.b||0,a)
        q.prevInk=c;q.prevDry=a;dirty=true
     }
     const m=q.mesh;
     if(!m.visible)continue;
     m.updateMatrix();stamps.setMatrixAt(q.i,m.matrix);
     active++
   }
   // The order of instances stays fixed even after individual letters
   // have left the chamber, to preserve the UV offset of each stamp.
   if(active<units.length){
    const off=new T.Matrix4().makeScale(0,0,0);
    for(const q of units)if(!q.mesh.visible)stamps.setMatrixAt(q.i,off)
   }
   if(dirty)proof.needsUpdate=true
   stamps.visible=active>0;stamps.instanceMatrix.needsUpdate=true;
 }
 return {group,units,tint,sync,dispose(){
   group.removeFromParent();stamps.dispose();geo.dispose();mat.dispose();map.dispose()
 }}
}
export function letterSet(tokens,palette,layer,flat=false){
 if(!flat&&tokens.length<=12&&tokens.every(q=>/^[\p{Script=Han}\p{L}\p{N}。，！、？；：,.?!~—;:]+$/u.test(q.c))){
   try{
     const real=layout(tokens.map(q=>q.c),palette,layer);
     real.sync=()=>{};return real
   }catch{
     // Some fonts contain self-intersecting outlines. The raster path
     // remains usable even if triangulating one of those outlines fails.
   }
 }
 return atlas(tokens,palette,layer)
}

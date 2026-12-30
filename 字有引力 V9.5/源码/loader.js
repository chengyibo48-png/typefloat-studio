import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import spec from './series.json'
import collection from './collector.json'
import {polish} from './polish.js'
import {reflected,lightWeight,reflectedFragment} from './sheen.js'
export {spec}
export const col=s=>new T.Color('#'+s)
export const colorN=s=>parseInt(s,16)
export const clamp=T.MathUtils.clamp, sat=n=>clamp(n,0,1), mix=T.MathUtils.lerp
export const V=T.Vector3, pi=Math.PI, tau=pi*2
export const E=x=>.5-.5*Math.cos(pi*sat(x))
export const $=id=>document.getElementById(id)
export function texture(canvas,srgb=true){
 const map=new T.CanvasTexture(canvas)
 if(srgb)map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
const grains=new Map()
function grain(type){
 if(grains.has(type))return grains.get(type)
 let seed=901199
 const rnd=()=>((seed=(Math.imul(214013,seed)+2531011)>>>0)>>>8)/16777216
 const W=256,p=new Uint8Array(W*W*4)
 const cp=Math.cos,sp=Math.sin
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
    const u=x*tau/W,v=y*tau/W,k=(y*W+x)*4,noise=rnd()-.5
    let h=noise*.6
    if(type==='silver'||type==='steel'||type==='anodized'||type==='brass'||type==='bronze')
       h=.218*sp(v*71+.29*cp(u*3))+.156*cp(v*29+.18*sp(u*9))+.314*sp(v*48+sp(2*u-v))+.312*noise
    if(type==='wood'||type==='bamboo'){
       const f=v*11+.66*sp(2*u+.86*cp(v))+.32*sp(5*u+v)+1.92*cp(2*v+u)
       const reed=v*23+.63*sp(u+v)+.49*sp(2*u+3*v)+.117*sp(5*u+v)
       h=type==='bamboo'? .336*sp(reed)+.187*sp(reed*2+.49*sp(3*v))+.102*cp(71*v+sp(u*2))+.173*noise
         : .357*sp(f)+.264*sp(2*f+.414*sp(f*3))+.198*cp(5*v+.48*sp(u))+.11*cp(3*f)+noise*.243
    }
    if(['mesh','linen','silk','canvas'].includes(type)){
      const a=cp(16*u),b=cp(16*v),c=sp(8*u)*sp(8*v)
      h=.18*(a+b)+.33*c*(a-b)-.47*a*b+.09*noise
    }
    if(type==='paper')h=.153*sp(23*u+1.359*sp(9*v))*cp(13*v+8*u)+noise*.524+.227*sp(67*v+4*u+cp(u*7-v*5))*cp(9*u+v)
    if(type==='cork')h=noise*.38-.75*Math.pow(Math.max(0,cp(19*u+sp(11*v))*sp(21*v+3*cp(7*u))),7)
    if(type==='pearl')h=.16*sp(13*u+sp(v*5))*cp(8*v)+.61*noise
    if(['suede','leather','wrinkle','rubber'].includes(type)){
      h=sp(15*u+1.51*cp(7*v+u)+.85*sp(u*9))*cp(22*v+.7*cp(u*5+v*17))*.51+.69*noise
    }
    p[k]=clamp(128+119*h,0,255);p[k+3]=255
 }
 for(let i=0;i<W*W;i++){
   const x=i%W,y=Math.floor(i/W)
   p[i*4+1]=clamp(128+(p[((x+1)%W+y*W)*4]-p[((x+255)%W+y*W)*4])*.54,0,255)
   p[i*4+2]=clamp(128+(p[(x+((y+1)%W)*W)*4]-p[(x+((y+255)%W)*W)*4])*.54,0,255)
 }
 const t=new T.DataTexture(p,W,W);t.wrapS=t.wrapT=T.RepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 t.userData.permanent=true;grains.set(type,t);return t
}
function surface(mat,kind,pal,part,woven,lighting){
 const textile=['mesh','linen','silk','canvas'].includes(kind),wood=kind==='bamboo'||kind==='wood'
 const hand=['rubber','suede','leather','wrinkle','paper','anodized','silicone'].includes(kind)
 const metal=mat.metalness>.55
 const feel=kind==='mesh'?.678:kind==='silk'?.281:textile?.472:wood?(kind==='bamboo'?.261:.449):hand?(kind==='anodized'?.153:kind==='silicone'?.118:.263):metal?.122:.051
 const repeat=textile?.857:wood?.457:hand?1.131:.796
 const recipe=collection[pal].surfaces[part]
 const tex=grain(part==='cork'?'cork':part==='pearl'?'pearl':wood||textile||hand?kind:metal?'steel':'plain')
 const anisotropy=kind==='silk'?1:kind==='bamboo'?.207:metal?.316:0
 const role=part==='shell'?1:part==='rim'?.319:part==='detail'?.13:0
 const key=part==='keyRed'||part==='keyHoney'
 const strands=pal===3&&['bell','pearl','accent','detail','pool'].includes(part)
 const lamp=[[-5.6,7,5],[-3,5,6],[-4,6,5],[0,5,4],[-4,7,4],[3,5,6],[-6.6,7,4],[3.3,6,5],[-5.2,5,6],[-3,7,4],[5.2,7,6],[5.3,6,4]][pal]
 mat.customProgramCacheKey=()=> 'tf9-craft-1'
 mat.onBeforeCompile=s=>{
  const uniforms={tfStyle:pal,tfShell:role,tfWeft:woven?1:0,tGrain:tex,strength:feel,tiles:repeat,tfAniso:anisotropy,tfTint:strands?1:key?2:part==='calf'?3:0}
  for(const [name,value] of Object.entries(uniforms))s.uniforms[name]={value}
  s.uniforms.tfPolish=polish
  s.uniforms.tfEnergy=lighting
  s.uniforms.tfHue={value:lighting.ink}
  s.uniforms.tfWeight={value:lightWeight(part,metal)}
  s.uniforms.tfLamp={value:new V(...lamp).normalize()}
  s.uniforms.tiles.value*=recipe?.[2]??1
  s.uniforms.tfAccent={value:recipe?1:0}
  s.uniforms.tfFibre={value:part==='pearl'?1:part==='wick'?2:part==='lime'?3:part==='felt'?4:part==='foldEdge'?5:part==='yarn'?6:0}
  s.vertexShader='varying vec3 tfModel; varying vec2 fiberUV; varying vec3 tfp; varying vec3 tfn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntfp=position;tfn=normal;fiberUV=uv;tfModel=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec3 tfModel; uniform vec4 tfEnergy; uniform vec3 tfHue; uniform float tfWeight; varying vec2 fiberUV; uniform vec3 tfLamp; uniform float tfWeft,tfPolish,tfAccent,tfFibre; varying vec3 tfp; varying vec3 tfn; uniform sampler2D tGrain; uniform float strength,tiles,tfStyle,tfShell,tfAniso,tfTint;\n'+s.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\n'+
      `vec3 ax=abs(tfn);
      vec2 st=(ax.z>=ax.y&&ax.z>=ax.x)?tfp.xy:(ax.x>ax.y?tfp.zy:tfp.xz);
      vec2 fiber=mix(st*tiles,fiberUV,tfWeft);
      float nearField=1.-smoothstep(.011,.048,max(length(dFdx(fiber)),length(dFdy(fiber))));
      float scrutiny=tfPolish*nearField*(.34+.66*tfAccent);
      vec3 detailT=texture2D(tGrain,fiber,.19-.46*scrutiny).rgb-.5;
      if(scrutiny>.005){
        vec3 fine=texture2D(tGrain,fiber*2.37+vec2(.34,.68),.14).rgb-.5;
        detailT+=(fine*.275+detailT*.176)*scrutiny;
      }
      vec3 tfView=normalize(vViewPosition),tfN=normalize(vNormal);
      float tfR=pow(clamp(1.-abs(dot(tfN,tfView)),0.,1.),1.79);
      float tfRough=0.;
      diffuseColor.rgb*=1.+detailT.r*strength;
      if(tfFibre==1.){
        vec3 nacre=.5+.5*cos(vec3(1.7,3.3,.6)+tfR*8.2+detailT.r*(.32+scrutiny*.69));
        diffuseColor.rgb+=nacre*(.033+.17*tfR);
        tfRough+=.081*detailT.r;
      }else if(tfFibre==2.)diffuseColor.rgb+=vec3(.014,.073,.066)*tfR;
      else if(tfFibre==3.)diffuseColor.rgb+=vec3(.073,.112,.014)*tfR;
      else if(tfFibre==4.)diffuseColor.rgb*=.77+.16*tfR;
      else if(tfFibre==5.)diffuseColor.rgb*=1.014+.094*tfR;
      else if(tfFibre==6.)diffuseColor.rgb*=1.+.119*detailT.r;
      vec2 gradUV=fwidth(st);
      if(tfTint==1.){
         float sheen=pow(clamp(1.-abs(dot(tfN,tfView)),0.,1.),2.);
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.113,.806,.903),.309*sheen);
         diffuseColor.rgb+=vec3(.021,.003,.033)*(1.-sheen);
      }else if(tfTint==2.){
         float cap=smoothstep(.43,.94,tfn.y)*exp(-1.16*dot(tfp.xz,tfp.xz));
         tfRough-=cap*.113;
      }else if(tfTint==3.){
         tfRough+=.083*(1.-tfR);
         diffuseColor.rgb*=.928+tfR*.145;
      }
      if(tfShell>0.){
        float x=tfp.x,y=tfp.y;
        if(tfStyle==3.){
          float wave=sin(4.3*x+2.2*cos(3.4*y)+3.*tfp.z);
          diffuseColor.rgb+=tfShell*(vec3(.049,.217,.253)*tfR+vec3(.028,.004,.046)*(.5+.5*wave));
        }else if(tfStyle==2.){
          diffuseColor.rgb*=1.+.044*cos(y*4.3+x*.618)*tfShell;
          diffuseColor.rgb+=tfR*tfShell*vec3(.012,.067,.046);
        }else if(tfStyle==5.){
          // Analytically widen thin blue lines under minification.
          vec2 a=max(gradUV*4.,.009);
          vec2 d=abs(fract(st*4.+.5)-.5);
          vec2 ink=(1.-smoothstep(.009-a*.49,.017+a*.49,d))*min(vec2(1.),.032/a);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.036,.128,.441),.239*max(ink.x,ink.y)*tfShell);
        }else if(tfStyle==4.){
          float a=min(.32,max(gradUV.x,gradUV.y)*13.);
          float ht=1.-smoothstep(.16-a,.216+a,length(fract(st*16.)-.5));
          float focal=1.-smoothstep(.27,.76,max(gradUV.x,gradUV.y)*16.);
          diffuseColor.rgb*=1.-mix(.097,ht,focal)*tfShell*.105;
        }else if(tfStyle==9.){
          float brush=sin(74.*y+.273*cos(x*4.+y));
          diffuseColor.rgb*=1.+.027*tfShell*brush*(1.-smoothstep(1.,3.12,fwidth(y)*74.));
        }else if(tfStyle==8.){
          diffuseColor.rgb+=tfShell*tfR*vec3(.119,.031,.009);
        }else if(tfStyle==11.){
          float scan=sin(y*83.+x*3.)*.5+.5;
          diffuseColor.rgb+=tfShell*(tfR*vec3(.095,.035,.272)+vec3(.017,.068,.116)*scan*.16*(1.-smoothstep(1.,3.14,fwidth(y)*83.)));
        }else if(tfStyle==0.){
          diffuseColor.rgb+=tfShell*tfR*vec3(.072,.044,.023);
        }else if(tfStyle==1.){
          float edge=pow(.5+.5*sin(x*3.5+sin(y*2.1)),11.);
          diffuseColor.rgb+=tfShell*(vec3(.092,.181,.213)*tfR+vec3(.35,.17,.057)*edge*.036);
        }else if(tfStyle==6.){
          diffuseColor.rgb+=tfShell*tfR*vec3(.025,.062,.084);
          tfRough+=.027*tfShell;
        }else if(tfStyle==7.){
          float warm=smoothstep(-.87,.88,sin(x*1.2+y*2.1));
          diffuseColor.rgb+=tfShell*mix(vec3(.021,.001,.003),vec3(.063,.019,.006),warm);
        }else if(tfStyle==10.){
          diffuseColor.rgb+=tfShell*vec3(.025,.007,.002)*cos(y*1.751+x*.72);
        }
      }`)
    .replace('#include <opaque_fragment>',reflectedFragment+'\n#include <opaque_fragment>')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+tfRough+strength*detailT.r*.336,.095,1.);')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      // Reconstruct the U/V slopes on the actual rotated surface. Never
      // add a texture-space vector directly to the view-space normal.
      vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
      vec2 tx=dFdx(fiber),ty=dFdy(fiber);
      vec3 r0=cross(py,normal),r1=cross(normal,px);
      vec3 tu=r0*tx.x+r1*ty.x,tv=r0*tx.y+r1*ty.y;
      float det=dot(px,r0);
      float metric=max(1.e-20,max(dot(tu,tu),dot(tv,tv)));
      float fade=1.-smoothstep(.082,.47,max(length(tx),length(ty)));
      vec3 surfaceSlope=sign(det)*(tu*detailT.g+tv*detailT.b)*inversesqrt(metric);
      normal=normalize(normal-surfaceSlope*(strength*fade*.544));
      if(tfAniso>.01){
         vec3 strand=tu*inversesqrt(max(dot(tu,tu),1.e-20));
         vec3 halfLamp=normalize(tfView+mat3(viewMatrix)*tfLamp);
         float ribbon=pow(max(0.,1.-pow(abs(dot(strand,halfLamp)),2.)),17.);
         float intensity=tfAniso*(.05+.16*tfR)*ribbon*max(dot(tfN,halfLamp),.12)*(1.+.29*scrutiny);
         diffuseColor.rgb+=intensity*mix(vec3(.56,.49,.44),diffuseColor.rgb,.48);
      }`)
 }
}
function film(hex,m,pal){
 const front=m==='window'
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false,
   uniforms:{tint:{value:col(hex)},veil:{value:front?.099:m==='lens'?.18:.34},
     optic:{value:front?0:m==='lens'&&pal===6?1:pal===2||pal===3?2:3},tfPolish:polish},
   vertexShader:'varying vec3 pn;varying vec3 eye; varying vec3 p; void main(){p=position;pn=normalMatrix*normal;vec4 pos=modelViewMatrix*vec4(position,1.);eye=-pos.xyz;gl_Position=projectionMatrix*pos;}',
   fragmentShader:`uniform vec3 tint;uniform float veil,optic,tfPolish;varying vec3 pn;varying vec3 eye;varying vec3 p;
   void main(){
     vec3 v=normalize(eye),n=normalize(pn),dir=reflect(-v,n);
     float f=pow(clamp(1.-dot(n,v),0.,1.),2.76);
     float u=p.x*.246-p.y*.193+dir.x*.81+dir.y*.49;
     float d=abs(fract(u*.65)-.5);
     float broad=1.-smoothstep(.015,.145,d);
     float seam=1.-smoothstep(.003,.018+fwidth(d),abs(d-.066));
     float a=veil*(.114+.69*broad+.37*seam)+.39*f;
     vec3 face=mix(tint,vec3(.98,1.,1.),.48+f*.39);
     if(optic==1.){
        vec2 q=dir.yz+vec2(.04,.42);
        float edge=length(q*vec2(1.,.73));
        float one=1.-smoothstep(.014,.089,abs(edge-.63));
        float two=1.-smoothstep(.009,.037,abs(edge-.73));
        face=mix(vec3(.084,.147,.28),vec3(.21,.82,.97),one);
        face+=vec3(.55,.15,.76)*two;
        a=.083+.233*f+(.166+.062*tfPolish)*(one+two);
     }else if(optic==2.){
        float lip=smoothstep(.37,.87,f);
        face=mix(tint,vec3(.82,1.,.99),.39+.57*lip);
        a=.049+.27*f+lip*(.12+.084*tfPolish)+.084*broad+.063*seam;
     }else if(optic==0.)a=min(.195,a);
     gl_FragColor=vec4(face,clamp(a,0.,.82));
     #include <colorspace_fragment>
   }`
 })
 return mat
}
function matFor(k,[hex,metal,rough,coat,type,em,alpha],pal,woven,lighting){
 if(['lens','window','clear','glaze'].includes(k))return film(hex,k,pal)
 const config={vertexColors:true,color:col(hex),roughness:rough,metalness:metal}
 if(em){config.emissive=col(hex);config.emissiveIntensity=em}
 if(alpha<1){config.transparent=true;config.opacity=alpha;config.depthWrite=false}
 const mat=coat>.2?new T.MeshPhysicalMaterial({...config,clearcoat:coat,clearcoatRoughness:Math.max(.09,rough*.6)}):new T.MeshStandardMaterial(config)
 if(k!=='screen'&&k!=='glow'&&k!=='strip')surface(mat,type,pal,k,woven,lighting)
 mat.name=k
 return mat
}
function load(i){
 const el=$('part'+i)
 let bytes=el.workingData
 if(!bytes){
   const file=atob(el.textContent.trim())
   bytes=new Uint8Array(file.length)
   for(let j=0;j<bytes.length;j++)bytes[j]=file.charCodeAt(j)
 }
 const raw=gunzipSync(bytes)
 const size=new DataView(raw.buffer,raw.byteOffset).getUint32(0,true)
 const meta=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+size)))
 return {meta,start:size+4,raw}
}
export function disposeTree(root){
 const ds=new Set()
 root.traverse(o=>{
   if(o.geometry)ds.add(o.geometry)
   if(o.material){
     for(const m of Array.isArray(o.material)?o.material:[o.material]){
       ds.add(m)
       for(const k of ['map','normalMap','emissiveMap','alphaMap','roughnessMap','bumpMap'])
         if(m[k]&&!m[k].userData.permanent)ds.add(m[k])
     }
   }
   if(o.isInstancedMesh)ds.add(o)
 })
 for(const o of ds)o.dispose()
 root.removeFromParent()
}
export function model(i,skin){
 const {meta:{info,joints,groups,pairedAO},raw,start}=load(i)
 const arms={},rest={},materials={},lighting=reflected(i*2+skin)
 for(const [id,[parent,loc]] of Object.entries(joints)){
   const o=new T.Group();o.name=id
   arms[id]=o;o.position.fromArray(loc)
   if(parent){o.position.sub(new V().fromArray(joints[parent][1]));arms[parent].add(o)}
   rest[id]=o.position.clone()
 }
 const body=arms.Frame, plan=spec[i],style=plan.skins[skin]
 let cursor=start
 const sample=[]
 function read(C,n){const data=new C(raw.buffer,raw.byteOffset+cursor,n);cursor+=C.BYTES_PER_ELEMENT*n;return data}
 for(const [joint,m,layer,count,num,hasWeft] of groups){
   const pos=read(Int16Array,count*3),nor=read(Int8Array,count*3),first=read(Uint8Array,count)
   const both=pairedAO&&layer===-1,second=both?read(Uint8Array,count+count%2):null
   const ao=both&&skin?second:first,texels=hasWeft?read(Int16Array,count*2):null,idx=read(Uint16Array,num)
   if(layer>=0&&layer!==skin)continue
   const vert=new Float32Array(pos.length),colors=new Uint8Array(pos.length)
   for(let k=0;k<count;k++){
     let j=k*3
     vert[j]=pos[j]/3000;vert[j+1]=pos[j+1]/3000;vert[j+2]=pos[j+2]/3000
     colors[j]=colors[j+1]=colors[j+2]=ao[k]
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(vert,3))
   g.setAttribute('normal',new T.BufferAttribute(nor,3,true))
   g.setAttribute('color',new T.BufferAttribute(colors,3,true))
   if(texels){
     const uv=new Float32Array(texels.length)
     for(let k=0;k<texels.length;k++)uv[k]=texels[k]/2048
     g.setAttribute('uv',new T.BufferAttribute(uv,2))
   }
   g.setIndex(new T.BufferAttribute(idx,1))
   const materialKey=m+(texels?'/woven':'')
   const mat=materials[materialKey]??=matFor(m,info.materials[skin][m],i*2+skin,!!texels,lighting)
   const mesh=new T.Mesh(g,mat);mesh.name=m
   if(m==='water')mesh.visible=false
   if(m==='window')mesh.renderOrder=12
   if(m==='strip')mesh.renderOrder=13
   arms[joint].add(mesh)
   const step=3*Math.max(1,Math.floor(count/75)),loc=joints[joint][1]
   for(let k=0;k<vert.length;k+=step)sample.push(new V(vert[k]+loc[0],vert[k+1]+loc[1],vert[k+2]+loc[2]))
 }
 const bounds=new T.Box3().setFromPoints(sample)
 const center=bounds.getCenter(new V())
 const extent=bounds.getSize(new V())
 const pick=new T.Group()
 const spots={}
 for(const [key,j,x,y,z,w,h,d,angle] of info.proxies){
   const obj=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}))
   obj.name='Hit/'+key;obj.userData.hit=key;obj.position.set(x,y,z);obj.rotation.z=angle;obj.layers.set(3);pick.add(obj)
   if(!spots[key]||key==='dial'&&d>.5)spots[key]=new V(x,y,z+d/2)
 }
 Object.assign(spots,{trigger:new V(...info.trigger),grip:new V(...info.grip.slice(0,3)),dial:new V(...info.dial)})
 body.add(pick)
 if(info.sound)spots.sound=new V(...info.sound)
 const mouths=info.outlets.map(([name,x,y,z])=>{
   const o=new T.Object3D();o.name='Mouth'
   o.position.set(x,y,z).sub(new V().fromArray(joints[name][1]));arms[name].add(o)
   return o
 })
 return {body,info,arms,rest,materials,lighting,pick,spots,mouths,sample,extent,center,i,skin,plan,style}
}

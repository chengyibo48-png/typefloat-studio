import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import spec from './series.json'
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
    if(type==='paper')h=.181*sp(23*u+1.359*sp(9*v))*cp(13*v+8*u)+noise*.624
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
function surface(mat,kind,pal,part,woven){
 const textile=['mesh','linen','silk','canvas'].includes(kind),wood=kind==='bamboo'||kind==='wood'
 const hand=['rubber','suede','leather','wrinkle','paper','anodized','silicone'].includes(kind)
 const metal=mat.metalness>.55
 const feel=kind==='mesh'?.678:kind==='silk'?.281:textile?.472:wood?(kind==='bamboo'?.261:.449):hand?(kind==='anodized'?.153:kind==='silicone'?.118:.263):metal?.122:.051
 const repeat=textile?.857:wood?.457:hand?1.131:.796
 const tex=grain(wood||textile||hand?kind:metal?'steel':'plain')
 const anisotropy=kind==='silk'?1:kind==='bamboo'?.207:metal?.316:0
 const role=part==='shell'?1:part==='rim'?.319:part==='detail'?.13:0
 const key=part==='keyRed'||part==='keyHoney'
 const strands=pal===3&&['bell','pearl','accent','detail','pool'].includes(part)
 mat.customProgramCacheKey=()=> 'tf8-grain-3'
 mat.onBeforeCompile=s=>{
  const uniforms={tfStyle:pal,tfShell:role,tfWeft:woven?1:0,tGrain:tex,strength:feel,tiles:repeat,tfAniso:anisotropy,tfTint:strands?1:key?2:part==='calf'?3:0}
  for(const [name,value] of Object.entries(uniforms))s.uniforms[name]={value}
  s.vertexShader='varying vec2 fiberUV; varying vec3 tfp; varying vec3 tfn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntfp=position;tfn=normal;fiberUV=uv;')
  s.fragmentShader='varying vec2 fiberUV; uniform float tfWeft; varying vec3 tfp; varying vec3 tfn; uniform sampler2D tGrain; uniform float strength,tiles,tfStyle,tfShell,tfAniso,tfTint;\n'+s.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\n'+
      `vec3 ax=abs(tfn);
      vec2 st=(ax.z>=ax.y&&ax.z>=ax.x)?tfp.xy:(ax.x>ax.y?tfp.zy:tfp.xz);
      vec2 fiber=mix(st*tiles,fiberUV,tfWeft);
      vec3 detailT=texture2D(tGrain,fiber).rgb-.5;
      vec3 tfView=normalize(vViewPosition),tfN=normalize(vNormal);
      float tfR=pow(clamp(1.-abs(dot(tfN,tfView)),0.,1.),1.79);
      float tfRough=0.;
      diffuseColor.rgb*=1.+detailT.r*strength;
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
         vec3 halfLamp=normalize(tfView+vec3(-.54,.76,.53));
         float ribbon=pow(max(0.,1.-pow(abs(dot(strand,halfLamp)),2.)),17.);
         float intensity=tfAniso*(.044+.148*tfR)*ribbon*max(dot(tfN,halfLamp),.12);
         diffuseColor.rgb+=intensity*mix(vec3(.56,.49,.44),diffuseColor.rgb,.48);
      }`)
 }
}
function film(hex,m){
 const front=m==='window'
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false,
   uniforms:{tint:{value:col(hex)},veil:{value:front?.134:m==='lens'?.27:.55}},
   vertexShader:'varying vec3 pn;varying vec3 eye; varying vec3 p; void main(){p=position;pn=normalMatrix*normal;vec4 pos=modelViewMatrix*vec4(position,1.);eye=-pos.xyz;gl_Position=projectionMatrix*pos;}',
   fragmentShader:'uniform vec3 tint;uniform float veil;varying vec3 pn;varying vec3 eye;varying vec3 p;\n'+
   'void main(){vec3 v=normalize(eye);vec3 n=normalize(pn);float X=1.-max(0.,dot(n,v));float f=pow(abs(X),2.2);'+
   'vec3 dir=reflect(-v,n);float u=p.x*.46-p.y*.33+dir.x*1.32+dir.y*.59;float y=abs(fract(u*.55)-.5);'+
   'float line=1.-smoothstep(.024,.069,y);float sheen=1.-smoothstep(.017,.16,abs(y-.047));'+
   'float scan=.5+.5*sin(p.y*31.+p.x*4.);float caustic=.5+.5*sin(p.x*8.-p.y*5.+dir.x*3.);'+
   'float a=veil*(.21+.44*sheen+.41*line)+.62*f;vec3 face=mix(tint,vec3(.97,1.,1.),.53+f*.28);'+
   'face+=vec3(.02,.09,.12)*scan*.12+vec3(.1,.03,.08)*caustic*.07;gl_FragColor=vec4(face,a);\n#include <colorspace_fragment>\n}'
 })
 return mat
}
function matFor(k,[hex,metal,rough,coat,type,em,alpha],pal,woven){
 if(['lens','window','clear','glaze'].includes(k))return film(hex,k)
 const config={vertexColors:true,color:col(hex),roughness:rough,metalness:metal}
 if(em){config.emissive=col(hex);config.emissiveIntensity=em}
 if(alpha<1){config.transparent=true;config.opacity=alpha;config.depthWrite=false}
 const mat=coat>.2?new T.MeshPhysicalMaterial({...config,clearcoat:coat,clearcoatRoughness:Math.max(.09,rough*.6)}):new T.MeshStandardMaterial(config)
 if(k!=='screen'&&k!=='glow'&&k!=='strip')surface(mat,type,pal,k,woven)
 mat.name=k
 return mat
}
function load(i){
 const file=atob($('part'+i).textContent.trim())
 const bytes=new Uint8Array(file.length)
 for(let j=0;j<bytes.length;j++)bytes[j]=file.charCodeAt(j)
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
 const arms={},rest={},materials={}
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
   const mat=materials[materialKey]??=matFor(m,info.materials[skin][m],i*2+skin,!!texels)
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
 return {body,info,arms,rest,materials,pick,spots,mouths,sample,extent,center,i,skin,plan,style}
}

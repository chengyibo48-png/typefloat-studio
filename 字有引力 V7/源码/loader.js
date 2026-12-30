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
       h=.45*sp(v*71+.3*cp(u*3))+.4*cp(v*26+.1*sp(u*9))+.28*noise
    if(type==='wood'||type==='bamboo'){
       const f=v*13+.73*sp(2*u+.86*cp(v))+.42*sp(7*u+v)+2.41*cp(2*v+u)
       h=.45*sp(f)+.32*sp(2*f+.6*sp(f*3))+.17*cp(4*f)+noise*.24
    }
    if(['mesh','linen','silk','canvas'].includes(type)){
      const a=cp(16*u),b=cp(16*v),c=sp(8*u)*sp(8*v)
      h=.18*(a+b)+.33*c*(a-b)-.47*a*b+.09*noise
    }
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
function surface(mat,kind,pal,part){
 const textile=['mesh','linen','silk','canvas'].includes(kind),wood=['bamboo','wood'].includes(kind)
 const hand=['rubber','suede','leather','wrinkle','paper','anodized'].includes(kind)
 const metal=mat.metalness>.55
 const feel=kind==='mesh'?.94:textile?.58:wood?(kind==='bamboo'?.298:.59):hand?.33:metal?.154:.063
 const repeat=textile?.82:wood?.47:hand?1.14:.79
 const tex=grain(wood||textile||hand?kind:metal?'steel':'plain')
 mat.customProgramCacheKey=()=> 'tf7-surface-3'
 mat.onBeforeCompile=s=>{
  s.uniforms.tfStyle={value:pal};s.uniforms.tfShell={value:part==='shell'?1:part==='rim'?.64:part==='detail'?.44:0}
  s.uniforms.tGrain={value:tex};s.uniforms.strength={value:feel};s.uniforms.tiles={value:repeat}
  s.vertexShader='varying vec3 tfp; varying vec3 tfn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntfp=position;tfn=normal;')
  s.fragmentShader='varying vec3 tfp; varying vec3 tfn; uniform sampler2D tGrain; uniform float strength;uniform float tiles;uniform float tfStyle;uniform float tfShell;\n'+s.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\n'+
      'vec3 ax=abs(tfn); vec2 st=(ax.z>=ax.y&&ax.z>=ax.x)?tfp.xy:(ax.x>ax.y?tfp.zy:tfp.xz);'+
      `vec3 detailT=texture2D(tGrain,st*tiles).rgb-.5;diffuseColor.rgb*=1.+detailT.r*strength;
      if(tfShell>0.){
        float x=tfp.x,y=tfp.y;
        float viewR=pow(clamp(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),1.79);
        if(tfStyle==3.){
          float wave=sin(4.3*x+2.2*cos(3.4*y)+3.*tfp.z);
          diffuseColor.rgb+=tfShell*(vec3(.037,.193,.221)*viewR + vec3(.056,.006,.079)*(.5+.5*wave));
        }else if(tfStyle==2.){
          diffuseColor.rgb*=1.+.073*cos(y*4.3+x*.618)*tfShell;
        }else if(tfStyle==5.){
          vec2 t=abs(fract(st*4.)-.5);float ink=smoothstep(.472,.495,max(t.x,t.y));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.036,.128,.441),.154*ink*tfShell);
        }else if(tfStyle==4.){
          float halftone=1.-smoothstep(.171,.249,length(fract(st*17.)-.5));
          diffuseColor.rgb*=1.-halftone*tfShell*.119;
        }else if(tfStyle==9.){
          float brush=sin(102.*y+1.43*cos(x*8.+y));
          diffuseColor.rgb*=1.+.047*tfShell*brush;
        }else if(tfStyle==8.){
          diffuseColor.rgb+=tfShell*viewR*vec3(.157,.067,.012);
        }else if(tfStyle==11.){
          float scan=sin(y*94.+x*3.)*.5+.5;
          diffuseColor.rgb+=tfShell*(viewR*vec3(.108,.032,.352)+vec3(.02,.12,.19)*scan*.21);
        }else if(tfStyle==0.){
          float registerLine=1.-smoothstep(.018,.055,abs(fract(x*2.7+y*.31)-.5));
          diffuseColor.rgb+=tfShell*vec3(.56,.25,.12)*registerLine*.11;
        }else if(tfStyle==1.){
          float chrome=pow(.5+.5*sin(x*7.2+sin(y*3.1)),18.);
          diffuseColor.rgb+=tfShell*(vec3(.18,.36,.42)*viewR+vec3(.48,.19,.08)*chrome*.18);
        }else if(tfStyle==6.){
          float rib=abs(sin(y*21.+sin(x*4.))); 
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.34,.47),rib*tfShell*.16);
        }else if(tfStyle==7.){
          float heat=smoothstep(-.55,.55,sin(x*3.2+y*5.1));
          diffuseColor.rgb+=tfShell*mix(vec3(.28,.02,.12),vec3(.94,.23,.05),heat)*.11;
        }else if(tfStyle==10.){
          float wave=.5+.5*sin(x*15.+sin(y*5.));
          diffuseColor.rgb+=tfShell*vec3(.72,.19,.09)*wave*.1;
        }
      }`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+strength*detailT.r*.49,.068,1.);')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(detailT.gb,0.)*strength*.53);')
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
function matFor(k,[hex,metal,rough,coat,type,em,alpha],pal){
 if(['lens','window','clear','glaze'].includes(k))return film(hex,k)
 const config={vertexColors:true,color:col(hex),roughness:rough,metalness:metal}
 if(em){config.emissive=col(hex);config.emissiveIntensity=em}
 if(alpha<1){config.transparent=true;config.opacity=alpha;config.depthWrite=false}
 const mat=coat>.2?new T.MeshPhysicalMaterial({...config,clearcoat:coat,clearcoatRoughness:Math.max(.09,rough*.6)}):new T.MeshStandardMaterial(config)
 if(k!=='screen'&&k!=='glow'&&k!=='strip')surface(mat,type,pal,k)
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
 for(const [joint,m,layer,count,num] of groups){
   const pos=read(Int16Array,count*3),nor=read(Int8Array,count*3),first=read(Uint8Array,count)
   const both=pairedAO&&layer===-1,second=both?read(Uint8Array,count+count%2):null
   const ao=both&&skin?second:first,idx=read(Uint16Array,num)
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
   g.setIndex(new T.BufferAttribute(idx,1))
   const mat=materials[m]??=matFor(m,info.materials[skin][m],i*2+skin)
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
 // Precision detail pass. These are functional-looking service accents rather
 // than a generic decal layer. They sit on the transparent text chamber and
 // vary by mechanism family, so each gun keeps a different visual rhythm.
 const tank=info.proxies.find(q=>q[0]==='tank')
 if(tank){
   const [,joint,x,y,z,w,h,d,angle]=tank,detail=new T.Group();detail.name='AestheticDetail'
   const base=z+d*.5+.018
   const tone=(hex,opacity=.72)=>new T.MeshStandardMaterial({color:col(hex),emissive:col(hex),emissiveIntensity:.16,metalness:.58,roughness:.24,transparent:true,opacity})
   const c0=style.colors[2],c1=style.colors[3],c2=style.colors[4]
   if(i===0){
     const r=Math.min(w,h)*.43
     for(let j=0;j<3;j++){const q=new T.Mesh(new T.TorusGeometry(r+j*.037,.013,8,40),tone([c0,c1,c2][j],.7));q.position.set(x,y,base+.006*j);q.rotation.z=angle;detail.add(q)}
   }else if(i===1){
     for(let j=0;j<7;j++){const q=new T.Mesh(new T.SphereGeometry(Math.min(w,h)*(.018+.004*(j%2)),10,8),tone(j%2?c1:c2,.78));q.position.set(x-w*.34+j*w*.113,y+h*.23*Math.sin(j*1.8),base);detail.add(q)}
   }else if(i===2){
     for(let j=0;j<9;j++){const q=new T.Mesh(new T.BoxGeometry(w*.034,h*.08,.022),tone(j%3?c1:c0,.8));q.position.set(x-w*.35+j*w*.087,y-h*.34,base);q.rotation.z=angle;detail.add(q)}
   }else if(i===3){
     for(let j=0;j<4;j++){const q=new T.Mesh(new T.TorusGeometry(Math.min(w,h)*(.22+j*.07),.012,8,32),tone(j%2?c1:c2,.66));q.position.set(x,y,base+.004*j);q.scale.y=.54;q.rotation.z=angle;detail.add(q)}
   }else if(i===4){
     for(let j=0;j<6;j++){const q=new T.Mesh(new T.TorusGeometry(Math.min(w,h)*(.21+j*.055),.014,8,28),tone(j%2?c0:c1,.63));q.position.set(x,y,base+.003*j);q.scale.y=.34;q.rotation.z=angle+j*.08;detail.add(q)}
   }else{
     for(let j=0;j<8;j++){const q=new T.Mesh(new T.BoxGeometry(w*.026,h*(.12+.045*(j%3)),.02),tone(j%2?c1:c2,.76));q.position.set(x-w*.36+j*w*.103,y,base);q.rotation.z=angle;detail.add(q)}
   }
   detail.position.set(0,0,0);body.add(detail)
 }
 const mouths=info.outlets.map(([name,x,y,z])=>{
   const o=new T.Object3D();o.name='Mouth'
   o.position.set(x,y,z).sub(new V().fromArray(joints[name][1]));arms[name].add(o)
   return o
 })
 return {body,info,arms,rest,materials,pick,spots,mouths,sample,extent,center,i,skin,plan,style}
}

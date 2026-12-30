import * as T from 'three'
import spec from './series.json'
// Flying text has its own inks for the backdrop. Inside the darker glass the relief needs a lighter colour.
const inks=[
 ['EF4B45','F6A72A','13C2AE','FF6181','2BC6CE','FFBA28'],
 ['FFCD6D','FFA176','F9E19D','FFF5C7','FFB96C','FDE4AB'],
 ['FF893D','FFF267','40EADA','FFFFE5','FFA834','75EB8F'],
 ['A6FFE4','FFAB92','FFF1C4','77EEE7','FFB699','DAFFEF'],
 ['1F2C38','D64330','1C2732','283B39','C1332D','28262A'],
 ['1D4395','153B7E','CC3660','095497','1A3770','17608C'],
 ['F7FBEE','B0E8FA','FFE7BC','F4F0DF','A0F0FF','FFE7BB'],
 ['FFF0D1','FFD488','FFA752','FFE3BD','FAD478','FFF2D1'],
 ['B21C42','E55E6A','A52C4A','E25E52','CE3A53','CA3141'],
 ['19534A','167B69','123C38','328566','237258','0D5147'],
 ['FFF1BA','FFD269','EE6A49','FFF6BF','FFD370','FF9468'],
 ['FFD489','FFB16B','FFF1C8','FFC479','FFDDA5','FF996A']
]
const tones=spec.flatMap(s=>s.skins.map(k=>k.letters))
export const pigment=(pal,slot,inside)=>(inside?tones:inks)[pal][slot%6]
export const rim=['FFF8DD','FFEBB2','08556B','CCFFF3','FFFAEA','FFF9DB','C7E3E7','FFC573','FFF4D7','FFFFEF','AC5730','EC9943']
export const finish=`
float tfDust(vec2 st){
 vec3 p=fract(vec3(st.xyx)*vec3(.1031,.11369,.13787));
 p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);
}
vec3 tfFace(vec3 ink,vec2 p,float job){
  float x=p.x,y=p.y;
  float aa=clamp(length(fwidth(p))*17.,0.,1.);
  float crisp=1.-smoothstep(.49,1.,aa);
  float grain=tfDust(floor((p+1.)*146.));
  float gleam=1.-smoothstep(.005,.029,abs(y-.217+.114*x));
  vec3 warm=vec3(1.,.718,.241);
  vec3 face=ink*(.974+.14*y);
  if(job==0.){
     face*=.94+.114*smoothstep(.08,.11,y+x*.119);
     face+=.112*gleam*vec3(1.,.82,.63);
  }else if(job==1.){
     float band=1.-smoothstep(.006,.018,abs(abs(y)-.332));
     face=mix(face*(.94+.28*y),warm,.27*band);
     face*=1.+crisp*(.09*sin(144.*x)+.061*(grain-.5));
  }else if(job==2.){
     float l=1.-smoothstep(.02,.11,length((p-vec2(-.213,.251))*vec2(.77,1.63)));
     face*=.776+.331*smoothstep(-.3,.3,y);
     face+=l*.42+.053*gleam;
  }else if(job==3.){
     face=mix(face,vec3(.22,.87,1.),(1.-smoothstep(-.5,.06,y))*.39);
     face+=vec3(.085,.31,.34)*pow(.5+.5*cos(x*13.+y*5.),7.)*(.59-y);
  }else if(job==4.){
     vec2 d=fract(vec2(x+.33*y,y-.33*x)*13.)-.5;
     float printDot=1.-smoothstep(.114,.268,length(d));
     face=face*(.88+.19*grain*crisp)+crisp*printDot*vec3(.221,.142,.084);
  }else if(job==5.){
     vec2 grid=abs(fract((p+.031)*7.6)-.5);
     float line=smoothstep(.399,.473,max(grid.x,grid.y));
     face+=crisp*line*vec3(.073,.106,.16);
  }else if(job==6.){
     float roll=sin(9.1*y-2.1*x);
     face=face*(.82+.24*roll+.121*y)+gleam*vec3(.24,.31,.33);
     face*=1.+crisp*.057*cos(y*146.);
  }else if(job==7.){
     float vignette=1.-.40*dot(p,p);
     face*=vignette*(1.+.2*y+.127*crisp*(grain-.5));
     face+=warm*(.049+.093*gleam);
  }else if(job==8.){
     float dust=smoothstep(.968,.993,grain);
     float satin=.53+.47*sin(x*18.+y*9.+sin(8.*y));
     face=face*(.88+.18*satin)+warm*(.37*crisp*dust+.05*satin);
  }else if(job==9.){
     float tooth=tfDust(floor(vec2(x*21.,y*97.+1.918*sin(4.*x))));
     face*=.79+.42*smoothstep(-.16,.381,y);
     face+=crisp*(.102*smoothstep(.79,.96,tooth)+.023*grain);
  }else if(job==10.){
     face*=.89+.19*smoothstep(-.13,-.084,y);
     face=mix(face,warm,.29*gleam);
     face*=1.+crisp*.066*sin(x*105.);
  }else{
     float stripe=smoothstep(.36,.451,abs(fract((y+.053)*6.)-.5));
     face=mix(face,vec3(.97,.42,.11),.24*(1.-smoothstep(-.38,.13,y)));
     face=face*(1.-.31*stripe*crisp)+gleam*vec3(.35,.24,.12);
  }
  return max(face,vec3(.001));
}
`
// Light only the moving face. The first and last frames retain the base ink.
export const glint=`
vec3 tfSweep(vec3 ink,vec2 p,float id,float u){
  if(u<=.001||u>=.999)return ink;
  float x=p.x,y=p.y;
  float v=u*1.74-.87;
  float wave=x+.36*y;
  vec3 lamp=vec3(1.,.65,.22);
  float wet=.30;
  if(id<.5){wave=y-.23*x;wet=.41;}
  else if(id<1.5){wave=x-.33*y;lamp=vec3(1.,.47,.06);}
  else if(id<2.5){wave=y+.51*x*x;lamp=vec3(.47,1.,.8);wet=.51;}
  else if(id<3.5){wave=length(p)*1.7-.5;lamp=vec3(.31,.92,1.);wet=.64;}
  else if(id<4.5){return ink*mix(.43,1.,smoothstep(.18,.92,u));}
  else if(id<5.5){wave=x;lamp=vec3(.38,.027,.22);wet=.42;}
  else if(id<6.5){wave=1.64*length(p)-.52;lamp=vec3(.44,.87,1.);wet=.81;}
  else if(id<7.5){wave=-x;lamp=vec3(1.,.28,.04);wet=.83;}
  else if(id<8.5){wave=x+.39*sin(4.*y);wet=.29;}
  else if(id<9.5){wave=.63*y-x;lamp=vec3(.58,.69,.26);wet=.26;}
  else if(id<10.5){wave=x+.39*y*y;lamp=vec3(1.,.48,.06);wet=.68;}
  else{wave=floor(y*7.)/7.;lamp=vec3(1.,.71,.24);wet=.85;}
  float a=1.-smoothstep(.034,.193,abs(wave-v));
  return ink+lamp*a*wet*(4.*u*(1.-u));
}
`
export function decorate(mat,pal,inGlass){
 const motion={value:0}
 if(!inGlass)mat.userData.sweep=motion
 mat.customProgramCacheKey=()=> 'print-v8.0'
 mat.onBeforeCompile=s=>{
   s.uniforms.tfJob={value:pal};s.uniforms.tfMotion=motion
   s.uniforms.tfBright={value:inGlass?.68:1}
   s.vertexShader='varying vec2 glyphP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nglyphP=position.xy;')
   s.fragmentShader='varying vec2 glyphP;\nuniform float tfJob;uniform float tfBright;uniform float tfMotion;\n'+finish+glint+'\n'+s.fragmentShader
     .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,tfSweep(tfFace(diffuseColor.rgb,glyphP,tfJob),glyphP,tfJob,tfMotion),tfBright);')
 }
}

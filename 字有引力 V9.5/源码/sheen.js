import {Vector4, Color} from 'three'
// One field for the whole toy, including nested articulated parts. The wave
// is evaluated in the common frame, never in each object's UV coordinates.
const colours=[0xffde89,0xffb43b,0xbaffba,0x66fff1,0xffb049,0x73caff,
 0x85eaff,0xff8850,0xffb080,0xffda71,0xffcb65,0xff9936]
export function reflected(p){
 return {value:new Vector4(),ink:new Color(colours[p])}
}
export function lightWeight(key,metal){
 if(/^(screen|trigger|dark|black|hole|white|water|cream|audioInlay|signal|seam|felt|ink|paper|wavelength)/.test(key))return 0
 if(/^(silk|petal|bambooTube|bell|pearl|rim|gold|accent|fibre|wood|walnut|coat|cabin|brightBrass|wick|grille)/.test(key))return 1
 return metal?.86:key==='shell'?.76:.38
}
export const reflectedFragment=`
if(tfEnergy.y>.002 && tfWeight>.0){
  float e=tfEnergy.y, tick=tfEnergy.x, bend=tfEnergy.z, lift=tfEnergy.w;
  vec3 pos=tfModel;
  float x=pos.x,y=pos.y,z=pos.z;
  float phase=x*.231-y*.125+z*.09;
  float shift=tick*.28+.41*bend+.23*lift;
  float mask=1.;
  if(tfStyle<1.5){
    // Postal lights pass successive brass fittings. Night mail adds lamp pinpoints.
    phase=tfStyle<.5?x*.203-y*.149:x*.278+.04*y;
    if(tfStyle>.5)mask=.55+.45*pow(.5+.5*cos(y*21.+x*2.),4.);
  }else if(tfStyle<3.5){
    // Crossing refracted wavefronts.
    float swell=sin(x*2.+y*3.+shift*6.)*.16+sin(z*4.-y*3.+tick)*.081;
    phase=tfStyle<2.5?y*.49+x*.144+swell:x*.34-.24*y+swell;
    shift*=.64;
  }else if(tfStyle<5.5){
    phase=tfStyle<4.5?x*.36:y*.49+.071*x;
    mask=.41+.59*smoothstep(.1,.37,fract((x+y)*3.));
  }else if(tfStyle<7.5){
    phase=tfStyle<6.5?.32*x+.116*z:.167*x+.209*y;
    mask=.32+.68*abs(dot(normal,normalize(vec3(.26,.86,.43))));
  }else if(tfStyle<9.5){
    // Folds pick up light in sequence, pivoting around the two fan roots.
    float fan=atan(x-1.13,max(.25,y+.64));
    phase=x> -1.85 && y>0.?fan*.778:x*.29+(tfStyle<8.5?.22:.08)*y;
    if(tfStyle>8.5)phase+=.031*sin(x*4.+y*8.);
  }else{
    phase=x*(tfStyle>10.5?.44:.25)+length(pos.yz-vec2(.268,0.))*.129;
    mask=.5+.5*pow(abs(cos(4.8*x+shift*3.)),3.);
  }
  float d=abs(fract(phase+shift+.038*dot(tfN,vec3(.5,1.,.48)))-.5);
  float sheen=1.-smoothstep(.015,.176,d);
  float thread=1.-smoothstep(.002,.038,abs(d-.096));
  vec3 foil=mix(tfHue,vec3(1.,.978,.845),.35+.47*thread);
  outgoingLight+=foil*(.35*sheen+.226*thread)*e*tfWeight*mask*(.31+.64*tfR+.47*metalnessFactor);
}
`


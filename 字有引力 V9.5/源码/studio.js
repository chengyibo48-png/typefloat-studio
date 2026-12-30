import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {V,pi,clamp,mix} from './loader.js'
export function studio(stage,preserve=false){
 const scene=new T.Scene()
 const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:preserve})
 r.domElement.id='display';stage.append(r.domElement)
 r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=.855
 const pre=new T.PMREMGenerator(r),room=new RoomEnvironment()
 const box=new T.PlaneGeometry(1,1)
 function card(x,y,z,w,h,col,strength){
    const m=new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(strength),side:T.DoubleSide})
    const mesh=new T.Mesh(box,m);mesh.scale.set(w,h,1);mesh.position.set(x,y,z);mesh.lookAt(0,0,0);room.add(mesh)
 }
 card(-2.8,1.7,3.8,.64,4.1,0xfff2d6,4.2)
 card(-2.12,1.6,4,.115,3.6,0xfffcf2,3.7)
 card(-1.1,-1.88,-3.8,4.9,.27,0xafdafe,2.9)
 card(1.9,.12,-3.22,.32,4.82,0xffffef,3.6)
 card(3.5,2.07,1.2,.45,4.3,0xbce8ff,3.1)
 card(1,3,2.77,5,.36,0xffead3,7.9)
 const env=pre.fromScene(room,.021);scene.environment=env.texture;scene.environmentIntensity=.48
 room.dispose();pre.dispose()
 const key=new T.DirectionalLight(0xfff2e1,1.84),fill=new T.DirectionalLight(0xd3eeff,.83),rim=new T.DirectionalLight(0xffe9ca,2.01)
 key.position.set(-4,8,6);fill.position.set(6,1,3);rim.position.set(3,5,-6)
 const soft=new T.HemisphereLight(0xfffbee,0xb2d8ff,.23)
 scene.add(key,fill,rim,soft)
 const camera=new T.PerspectiveCamera(26,1,.14,180)
 let width=0,height=0
 function resize(w,h,dpr=Math.min(1.75,Math.max(1.26,devicePixelRatio))){
   width=w;height=h;camera.aspect=w/h
   r.setPixelRatio(dpr);r.setSize(w,h,false)
 }
 function lighting(i,night,skin=0){
    const d=i*2+skin
    const [a,b,c,x,y,z,intensity,envGain]=[
     [0xfff0d4,0xc9efff,0xffc283,-5.4,7,5,1.83,.468],[0xffd898,0x9ed7f9,0xffaf36,-3,5,6,1.63,.374],
     [0xfff9e9,0xffc8a4,0x65d8c8,-4,6,5,1.81,.501],[0xffe4c2,0xff9b7f,0x54c6bb,0,5,4,1.42,.36],
     [0xffe3b4,0xfffbec,0xffeff5,-4,7,4,2.03,.397],[0xe6eeff,0xc2eff3,0x8acfff,3,5,6,1.97,.495],
     [0xd9efff,0xc4e6ff,0x85ceff,-6,7,4,1.69,.347],[0xffdda3,0xffdfce,0xff8c4d,3,6,5,1.72,.403],
     [0xffdccb,0xffefe4,0xffc479,-5,5,6,1.94,.517],[0xffefd4,0xbefdec,0x9affdb,-3,7,4,1.76,.402],
     [0xffc487,0xffe6c7,0xffa34a,5,7,6,1.91,.446],[0x4b3f7f,0x2a234f,0xffb65b,5,6,4,1.47,.312]
    ][d]
    // Reflection cards, ceiling and bounce follow each material brief.
    // A cool narrow strip on the silver lens, a grazing band on silk,
    // a low window on the walnut horn. The backdrop remains independent.
    const [az,tilt,lx,ly,lz,px,py,pz,amount,edge,exposure]=[
      [-.344,.096,5,1.6,4.7,4.2,6,-5,.82,2.29,.842],
      [.612,-.078,5,2.3,3.4,4.1,1.7,-6,.691,2.739,.857],
      [-.431,-.129,4,1,5.5,3,6.4,-4,.741,2.51,.861],
      [1.201,.164,-4,1.1,5.4,6.1,2.4,-4,.847,3.49,.894],
      [.082,.181,5,2.6,5,-2,4.8,-6,.697,1.792,.836],
      [-.715,-.051,-5,2.4,4,-4,2.1,-6,.738,2.5,.821],
      [1.628,-.182,4,1.5,6,6.2,3.1,-4,.713,2.799,.852],
      [-1.086,.16,-6,1.4,4.2,-5,2.8,-4.5,.724,2.946,.858],
      [.577,.162,6,2.9,3.74,5,5.45,-6,.618,2.438,.854],
      [-.196,-.221,4,1.8,4.8,5.8,2.5,-6,.701,2.68,.864],
      [-.814,.082,-7,.5,5.4,-4,4.1,-6,.856,2.332,.844],
      [.467,-.139,-5,.85,3.4,-3.9,1.1,-6,.811,3.15,.868]
    ][d]
    const [offset,bounce,stripe,across]=[
     [-.062,.12,.97,1.07],[.14,-3.15,1.08,1.035],[-.14,-.4,1.1,.986],
     [.174,-3.34,1.15,1.066],[-.095,1.24,.98,1.082],[.135,-1.83,1.07,1.02],
     [-.17,-.62,1.17,1.095],[.196,.4,1.08,1.12],[-.135,.13,1.14,1.04],
     [.118,1.03,.99,1.072],[.17,-2.3,1.1,1.042],[-.138,-.76,1.11,1.06]
    ][d]
    scene.environmentRotation.set(tilt*.87,az+offset,.046)
    r.toneMappingExposure=exposure
    soft.color.set(a);soft.groundColor.set(b);soft.intensity=skin?.244:.202
    key.intensity=night?intensity*.75:intensity;key.color.set(night?0xbedaff:a)
    fill.intensity=night?.56:amount;fill.color.set(night?0x86eafa:b)
    rim.intensity=night?3.72:edge;rim.color.set(night?0xffabc8:c)
    scene.environmentIntensity=envGain*(night?.697:1)
    key.position.set(x*across,y,z);fill.position.set(lx,ly+bounce,lz);rim.position.set(px,py,pz)
    key.intensity*=1.026;fill.intensity*=.944;rim.intensity*=stripe
   if(d===3){fill.color.set(0xff9b7f);rim.color.set(0x54c6bb)}
    if(d===10)fill.color.set(0xffebcd)
 }
 function position(center,yaw,pitch,roll,span,x=width/2,y=height/2,magnification=1){
    camera.zoom=magnification
    const a=Math.cos(pitch)
    const back=new V(Math.sin(yaw)*a,Math.sin(pitch),Math.cos(yaw)*a)
    camera.position.copy(center).addScaledVector(back,span/(2*Math.tan(camera.fov*pi/360)))
    camera.up.set(0,1,0).applyAxisAngle(back,roll)
    camera.lookAt(center)
    camera.setViewOffset(width,height,width*.5-x,height*.5-y,width,height)
    camera.updateMatrixWorld()
 }
 function home(m,w,h,direction=m.info){
    const {yaw,pitch,roll}=direction
    const q=new V()
    let span=10,center=m.center.clone()
    for(let j=0;j<3;j++){
       position(center,yaw,pitch,roll,span)
       const rect=new T.Box2()
       for(const p of m.sample)rect.expandByPoint(q.copy(p).project(camera))
       const size=rect.getSize(new T.Vector2()),mid=rect.getCenter(new T.Vector2())
       const x=new V().setFromMatrixColumn(camera.matrixWorld,0),y=new V().setFromMatrixColumn(camera.matrixWorld,1)
       center.addScaledVector(x,mid.x*.5*span*camera.aspect).addScaledVector(y,mid.y*.5*span)
       span*=Math.max(size.x*.5*width/w,size.y*.5*height/h)
    }
    return {center,yaw,pitch,roll,span}
 }
 function screen(p){const q=p.clone().project(camera);return {x:(1+q.x)*width/2,y:(1-q.y)*height/2}}
 // Synchronously expose one clean product view to 2D canvas. Using the same renderer avoids
 // a second WebGL context. The original frame, viewport, lights and camera are restored before paint.
 function portrait(piece,active,night){
   const W=1040,H=632,saveCamera=camera.clone(),dpi=r.getPixelRatio(),ow=width,oh=height
   const temp=new T.Scene(),out=document.createElement('canvas')
   out.width=W;out.height=H
   try{
     lighting(piece.i,false,piece.skin)
     for(let o of scene.children)if(o.isLight)temp.add(o.clone())
     temp.environment=scene.environment;temp.environmentIntensity=scene.environmentIntensity
     temp.environmentRotation.copy(scene.environmentRotation)
     temp.add(piece.body)
     width=W;height=H
     r.setDrawingBufferSize(W,H,1);r.setViewport(0,0,W,H)
     const b=home(piece,W*.971,H*.956)
     position(b.center,b.yaw,b.pitch,b.roll,b.span)
     r.render(temp,camera)
     out.getContext('2d').drawImage(r.domElement,0,0)
     return out
   }finally{
     temp.remove(piece.body)
     lighting(active.i,night,active.skin)
     camera.copy(saveCamera);camera.updateMatrixWorld()
     width=ow;height=oh
     r.setDrawingBufferSize(ow,oh,dpi);r.setViewport(0,0,ow,oh)
     r.render(scene,camera)
   }
 }
 return {scene,r,camera,lighting,resize,home,position,screen,portrait}
}

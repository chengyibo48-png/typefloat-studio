import * as T from 'three'
import {$,clamp,V,mix,E,sat,spec,model,disposeTree,pi} from './loader'
import {loadPart,readyPart,incoming,broken,invitations} from './delivery'
import {studio} from './studio'
import {chamber} from './chamber'
import {makeFlight,score} from './flight'
import {particles} from './jet'
import {levers} from './action'
import {sound,soundtrack} from './foley'
import {entry} from './entry'
import {sentenceLines} from './sentence'
import {postcards} from './card'
import {buttons} from './buttons'
import {controls} from './controls'
import {orbit as orbitMotion} from './orbital'
const query=new URLSearchParams(location.search)
const qa=!$('part0').dataset.src&&query.has('qa'),manual=qa&&query.has('clock')
const clockStart=performance.now()
import {inspection} from './polish.js'
function start(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const kit=studio($('toy'),manual), {camera,r,scene,position,screen}=kit
 const quality=inspection(r,$('stage'),qa&&query.has('dpi'))
 const audio=sound(),flight=makeFlight(scene,reduced,$('effects'))
 r.info.autoReset=false;camera.layers.enable(1)
 let m,rig,water,jet,orbit,home,state='ready',batch=null,asked=null,preview=false,holding=false,pre=false,pressed=false
 let queued=false,turn=0,showUntil=0,toastUntil=0,slip=0,age=0,change=-1000,ym=0
 let events=[],fx=[],samples=[],dryRun=false
 let firstPaint=0,firstModel=0,firstGlyph=0,costs=[0,0,0,0,0]
 const stamp=()=>qa?performance.now():0
 let w=innerWidth,h=innerHeight,portrait,small,top,bottom,bar,compact,marginX,fireWidth,fireX,night=false,fit=1,camX,camY,camZ,boxW,boxH
 let east=false,wasBack=null,lastStory=-1000,lastTap=-1000
 const reveals=['飞越云层','列车过桥','小鱼摆尾','水母升空','检阅头版','三角尺滑轨','月食','落日换片','蝶舞山茶','纸鹤展翅','长波调频','双轮走带']
 const secret=()=>reveals[m.i*2+m.skin]
 const rearYaw=-Math.PI-.319
 const rear=()=>Math.cos(yaw)<0
 let yaw=0,pitch=0,zoom=1,needZoom=1,dx=0,dy=0,pull=0,positionAt=null,needs=true,came=0,smooth=0
 // Focal length and film shift are independent of the orbit. Scaling about a CSS
 // point this way keeps that pixel fixed at every depth, including the glass.
 let shiftX=0,shiftY=0,wantX=0,wantY=0,originX=0,originY=0,shownZoom=1
 let now=0,prior=0,lastDraw=-1000,live=0,freeze=false,sustained=0
 let waiting=[],serial=0,schedule=0
 let entryUI,ui,inputs,cards
 const choice=Array(6).fill(0)
 const world=v=>screen(v)
 const spot=key=>screen(m.body.localToWorld(m.spots[key].clone()))
 const focus=()=>$('stage').focus({preventScroll:true})
 const blocked=()=>entryUI?.active()||ui?.open()||cards?.active()
 function mark(event,obj={}){
   if(qa)events.push({event,at:now,wall:performance.now(),index:m.i,skin:m.skin,serial,...obj})
 }
 // Freeze a separate projected path at every launch. A later camera turn or
 // skin change must not drag an already flying sound across the listener.
 const pan=x=>Number.isFinite(x)?clamp((x/Math.max(w,1)-.5)*(reduced?.76:1.38),-.62,.62):0
 const atPart=key=>pan(spot(m.spots[key]?key:'tank').x)
 const partSound=(tag,from,to=from,duration=220)=>noise(tag,0,'',150,'',atPart(from),atPart(to),duration)
 function noise(...args){if(qa)fx.push([now,m.i,m.skin,...args]);audio.play(m.i,m.skin,...args)}
 function tell(s,ms=1640){
   $('notice').textContent=s;$('notice').classList.toggle('on',!!s);toastUntil=now+ms
 }
 function updateLights(){
   kit.lighting(m.i,night,m.skin)
   ui.paint();needs=true
 }
 function theme(){night=!night;updateLights();noise('click');focus()}
 function fitView(){
   w=innerWidth;h=innerHeight;compact=matchMedia('(max-width:619px) and (min-height:500px)').matches
   portrait=h>w*1.115||compact
   small=w<710||h<503
   const railLeft=w*(compact?.965:.927)
   bar={left:railLeft,top:compact?h-44:h*.5}
   top=Math.round($('brand').getBoundingClientRect().bottom+12)
   bottom=Math.max(22,Math.round(h-(compact?h-44:document.querySelector('footer').getBoundingClientRect().top)+(compact?11:6)))
   marginX=compact?0:Math.max(0,w*.934-bar.left+16)
   fireWidth=Math.min(.51*w,bar.left-.401*w-14)
   fireX=.401*w+fireWidth*.5
   flight.edge(bar.left)
   const dpr=qa&&query.has('dpi')?+query.get('dpi'):Math.min(1.73,Math.max(devicePixelRatio,1.24),Math.sqrt(2850000/(w*h)))
   quality.size(w,h,dpr)
   if(r.domElement.width!==Math.floor(w*dpr)||r.domElement.height!==Math.floor(h*dpr)||camera.aspect!==w/h)kit.resize(w,h,dpr)
   boxH=h-top-bottom
   boxW=Math.min(w*(portrait?.904:w<820?.764:.752),compact?w:bar.left-32)
   const ht=boxH*(portrait?.677:.872)
   originX=.5+(portrait?0:-.012)-marginX*.45/w
   originY=(top+boxH*.495)/h
   home=kit.home(m,boxW,ht)
   home.reverse=kit.home(m,boxW*.985,ht,{yaw:rearYaw,pitch:.166,roll:home.roll})
   home.pivot=new V()
   if(!isFinite(yaw))yaw=home.yaw
   if(!isFinite(pitch))pitch=home.pitch
   updateLights();needs=true
   if(entryUI?.active())entryUI.layout()
 }
 function hints(on=true){showUntil=on?now+3900:0;if(!on)$('clues').hidden=true}
 function pose(dt){
   const centerX=east?.278*w:fireX
   let l=now-came
   if(positionAt){
     const f=E((now-positionAt.t)/positionAt.duration)
     yaw=mix(positionAt.yaw,positionAt.to??home.yaw,f);pitch=mix(positionAt.pitch,positionAt.height??home.pitch,f)
     zoom=mix(positionAt.zoom,1,f);needZoom=zoom
     shiftX=wantX=mix(positionAt.sx,0,f);shiftY=wantY=mix(positionAt.sy,0,f)
     if(f>=1)positionAt=null
   }
   if(wasBack!==rear()){
     wasBack=rear()
     const turn=$('flip')
     if(turn){
       turn.setAttribute('aria-pressed',String(wasBack))
       turn.setAttribute('aria-label',wasBack?'返回正面':'翻面看机关')
       turn.title=wasBack?'返回正面 · B':'翻面看机关 · B'
       const label=turn.querySelector('span');if(label)label.textContent=wasBack?'正面':'翻面'
     }
     const moveTip=$('moveTip');if(moveTip)moveTip.textContent=wasBack?'点背面看机关':'拖动旋转'
   }
   const ret=preview?1:0
   if(preview&&batch?.pullIn){
      pull=reduced?1:E((now-batch.since)/batch.pullIn)
   }else if(Math.abs(pull-ret)>.0003){
     pull=mix(pull,ret,1-Math.exp(-Math.min(.075,dt)*(ret?9.83:7.65)))
     if(Math.abs(pull-ret)<.001)pull=ret
   }else pull=ret
   const glide=reduced?1:1-Math.exp(-dt*22)
   zoom=mix(zoom,needZoom,glide)
   shiftX=mix(shiftX,wantX,glide);shiftY=mix(shiftY,wantY,glide)
   if(Math.abs(zoom-needZoom)<.00001)zoom=needZoom
   const x=mix((originX+shiftX)*w,portrait?originX*w:centerX,pull),y=mix((originY+shiftY)*h,top+boxH*(portrait?.738:.512),pull)
   const ratio=portrait?Math.min(.902,boxH*.464/Math.min(boxH*.677,boxW*m.extent.y/m.extent.x)):Math.min(.814,(east?Math.min(fireWidth,.479*w):fireWidth)/boxW)
   const switchIn=reduced?0:1-E((now-change)/396)
   const useZoom=shownZoom=mix(zoom,ratio,pull)
   const arc=E((.503-Math.cos(yaw))/1.036)
   const pivot=home.pivot.lerpVectors(home.center,home.reverse.center,arc)
   const span=mix(home.span,home.reverse.span,arc)*(1+switchIn*.112)
   camX=x;camY=y;camZ=span/useZoom
   position(pivot,yaw+switchIn*.187,pitch,home.roll+switchIn*.056,span,x,y,useZoom)
   let shadow=$('shadow'),amt=home.span/camZ
   shadow.style.width=boxW*amt*.913+'px';shadow.style.left=x+'px'
   shadow.style.top=y+Math.min(boxH*.374,boxW*m.extent.y/m.extent.x*.49)*amt+'px'
 }
 function stopStory(){
   rig.settleStory(now)
   if(audio.on&&now-lastStory<1080){audio.stop('story');lastStory=-1000}
 }
 function flip(){
   if(blocked())return
   stopStory()
   const seeBack=positionAt?positionAt.to!==rearYaw:!rear()
   const to=seeBack?rearYaw:home.yaw
   positionAt={sx:shiftX,sy:shiftY,yaw:to+Math.atan2(Math.sin(yaw-to),Math.cos(yaw-to)),to,height:seeBack?.166:home.pitch,pitch,zoom,t:now,duration:reduced?1:595}
   live=now+1220;hints(false);$('hover').hidden=true
   if(state==='ready'||state==='empty'){
      flight.clear();preview=false
   }
   if(!batch)tell(seeBack?'轻点背面 · '+secret():'',2180)
   if(!reduced)rig.push(seeBack?.116:-.105)
   needs=true;focus();noise('click');mark('turn',{back:seeBack})
 }
 function reset(){
   stopStory()
   positionAt={sx:shiftX,sy:shiftY,yaw:home.yaw+Math.atan2(Math.sin(yaw-home.yaw),Math.cos(yaw-home.yaw)),pitch,zoom,t:now,duration:reduced?1:337}
   if(state==='empty'||state==='ready'){flight.clear();cards.hide();preview=false}
   live=now+855;hints(true);needs=true;focus()
 }
 function handoff(){
   positionAt=null
   if(!preview||batch)return
   // Adopt the actual visible framing. A separate archive still backs P.
   preview=false;pull=0
   zoom=needZoom=shownZoom
   shiftX=wantX=camX/w-originX;shiftY=wantY=camY/h-originY
   flight.clear();cards.hide()
 }
 function rotate(x,y){
   stopStory()
   positionAt=null;yaw-=x;pitch=clamp(pitch+y,-1.413,1.413)
   dx=x;dy=y
   water.swing(x,y);rig.push(x);orbit?.push(x,y)
   needs=true;live=now+900;hints(false)
 }
 function still(){water.swing(-dx*1.15,-dy*1.15);dx=dy=0;needs=true}
 function zoomTo(ratio,pinch=false,point=null,previous=point){
   if(!Number.isFinite(ratio)||ratio<=0||batch)return
   stopStory()
   handoff()
   const old=needZoom,min=.424
   let z=clamp(old*ratio,min,2.625)
   if(ratio<1&&old>1.0001&&z<1.006)z=1
   if(ratio>1&&old<.9999&&z>.994&&Math.abs(wantX)+Math.abs(wantY)<.003)z=1
   const px=point?point.x/w:originX+wantX,py=point?point.y/h:originY+wantY
   const ox=previous?previous.x/w:px,oy=previous?previous.y/h:py
   const scale=z/old
   let sx=px-originX+(originX+wantX-ox)*scale
   let sy=py-originY+(originY+wantY-oy)*scale
   if(!pinch&&ratio<1&&old>1){
     // Restore the original composition when backing out of a detail,
     // including when the wheel's destination changed between steps.
     const back=clamp((z-1)/(old-1),0,1)
     sx=wantX*back;sy=wantY*back
   }else if(!pinch&&z<1&&ratio<1){
     const retreat=sat((z-min)/(old-min||.01))
     sx=wantX*retreat;sy=wantY*retreat
   }
   const bx=.38+Math.min(.405,z*boxW/w*.32),by=.36+Math.min(.275,z*boxH/h*.154)
   wantX=clamp(sx,-bx,bx);wantY=clamp(sy,-by,by)
   needZoom=z
   if(pinch||reduced){zoom=z;shiftX=wantX;shiftY=wantY}
   needs=true;live=now+759;hints(false)
 }
 function clearModel(){
   if(!m)return
   water.clear();jet.dispose();orbit=null;disposeTree(m.body)
 }
 function spawn(i,k,first=false){
   clearModel()
   m=model(i,k);choice[i]=k
   rig=levers(m,reduced);rig.monitor(audio.on,now-900);water=chamber(m);jet=particles(m,scene,w<710);orbit=orbitMotion(m,reduced)
   shiftX=shiftY=wantX=wantY=0
   scene.add(m.body);yaw=m.info.yaw;pitch=m.info.pitch;zoom=needZoom=1;positionAt=null
   fitView();change=first?-1000:now;live=now+1250;needs=true
   pose(0);m.body.updateMatrixWorld()
 }
 function apply(i,k){
   const same=m.i===i,keepBack=rear()
   const view=[yaw,pitch,zoom,needZoom,shiftX,shiftY,wantX,wantY]
   const preserveResult=preview&&same
   if(!preserveResult){flight.clear();cards.clear();preview=false}
   else flight.reprint(i*2+k,now)
   audio.stop();spawn(i,k)
   if(same){[yaw,pitch,zoom,needZoom,shiftX,shiftY,wantX,wantY]=view;rig.flip(now);change=-1000}
   else{pull=0;if(keepBack){yaw=rearYaw;pitch=.166}}
   lastStory=lastTap=-1000
   water.fill(waiting[0],now)
   state=waiting.length?'ready':'empty'
   queued=holding=pressed=false
   tell(m.plan.name+'  ·  '+m.style.name,1260)
   noise(same?'skin':'pick')
   mark('select',{left:waiting.length})
   hints(false)
   focus()
 }
 let choiceSerial=0
 function select(i,k=choice[i]){
   if(i<0||i>=spec.length||![0,1].includes(k)||!$('part'+i))return
   const turn=++choiceSerial
   if(i===m.i&&k===m.skin){asked=null;tell('');return}
   if(!readyPart(i)){
     asked=null
     tell('正在取出「'+spec[i].name+'」',31000)
     loadPart(i).then(()=>{if(turn===choiceSerial)select(i,k)},()=>{
       if(turn===choiceSerial)tell('加载失败，点选这款即可重试',3200)
     })
     return
   }
   holding=pressed=queued=false
   if(['shoot','settle','load'].includes(state)){
     asked={i,k};tell('已排队 · 即将切换到'+(i===m.i?spec[i].skins[k].name:spec[i].name),3860)
     mark('queue',{target:i,layer:k})
   }else apply(i,k)
 }
 function load(lines,duration,delay){
   stopStory()
   // Only reframe after explicit confirmation if the route is already off-screen.
   const outside=p=>p.x<19||p.x>w-19||p.y<top||p.y>h-bottom
   if(duration>100&&[spot('grip'),spot('tank'),screen(m.body.localToWorld(new V(...m.info.inlet)))].some(outside)){
     const to=rear()?rearYaw:home.yaw
     positionAt={sx:shiftX,sy:shiftY,yaw:to+Math.atan2(Math.sin(yaw-to),Math.cos(yaw-to)),to,height:rear()?.166:home.pitch,pitch,zoom,t:now,duration:reduced?1:187}
   }
  // Keep the queue sentence-sized even if another caller supplies paragraphs
  // directly.  The grip can then load the next sentence only after one pull.
  waiting=sentenceLines(lines.join('\n'))
   flight.clear();cards.clear();preview=false;state='load';queued=false;batch=null;asked=null;schedule=now+duration
   rig.load(now,duration);water.fill(waiting[0],now,duration,delay)
   partSound('fill','grip','tank',duration);hints(false);needs=true
   mark('loading',{duration,paragraphs:waiting.length})
 }
 function ready(){
   state=waiting.length?'ready':'empty'
   partSound(preview?'arm':'lock','tank');mark('ready',{n:water.count(),left:waiting.length})
   if(asked){const {i,k}=asked;asked=null;apply(i,k);return}
   if(queued){queued=false;begin()}
 }
 function startReading(){
   stopStory()
   const current=waiting[0]
   const start=performance.now()
   const n=score(current,m.i,m.skin)
   const inspect=zoom>1.095||Math.abs(shiftX)+Math.abs(shiftY)>.07
   const pullIn=!preview&&inspect&&!reduced?Math.round(181+58*clamp(zoom-1,0,1.75)):0
   const first=Math.max(m.style.timing[0],pullIn?pullIn+22:0)
   east=rear()
   cards.clear();flight.turnPage(now,first);flight.prepare(current,m.i*2+m.skin,false,east)
   flight.place(w,h,portrait,top,bottom)
   serial++;state='shoot';preview=true;hints(false)
   batch={items:n,next:now+first,at:0,since:now,settle:0,first,pullIn,source:current,prior:now}
   needs=true;mark('begin',{tokens:n.map(a=>a.c),cost:performance.now()-start})
 }
 function begin(){
   if(state==='load'){queued=true;return}
   if(state==='empty'){rig.empty(now);partSound('empty','trigger');tell('字仓空了，点握把装填');mark('empty');hints(true);return}
   if(state!=='ready'||asked||ui.open())return
   if(!waiting.length)return
   startReading()
 }
 function down(b){
   pressed=b
   if(!b)holding=false
   if(b){partSound('press','trigger');mark('press')}
   needs=true;live=now+436
 }
 function tap(key){
   if(!key||ui.open()||entryUI.active())return
   hints(false);$('hover').hidden=true;needs=true
   if(key==='print'){cards.open();return}
   if(key==='dial'){ui.armory();return}
   if(key==='sound'){ui.toggleSound();return}
   if(key==='story'){
     if(!rear()||now-lastStory<174)return
     audio.stop('story');lastStory=now;rig.egg(now);water.impact(turn++,.77);partSound('story','story')
     live=now+1520;mark('story');tell('');return
   }
   if(key==='tank'){
     if(now-lastTap<72)return
     lastTap=now
     stopStory();audio.stop('egg');rig.egg(now);water.impact(turn++,.91);partSound('egg','tank');live=now+981;mark('egg');return
   }
   if(key==='trigger'){begin();return}
   if(key==='grip'){
     if(batch||state==='load'){tell('等这句发完再装填');return}
     entryUI.open(waiting)
     mark('edit')
   }
 }
 function preFlight(){
   if(state==='load'&&now>=schedule)ready()
   const b=batch
   if(!b||state!=='shoot')return
   const item=b.items[b.at],gap=b.at===0?b.first:b.items[b.at-1].gap
   let lead=Math.min(135,gap*.861)
   water.feed(b.at,1-clamp((b.next-now)/lead,0,1))
 }
 function fire(){
   const b=batch
   if(state!=='shoot'||!b||now+.01<b.next)return
   const item=b.items[b.at],j=b.at,port=m.mouths[j%m.mouths.length]
   const duration=flight.emit(j,now,port,m.i*2+m.skin,item.kind)
   water.exit(j);water.impact(j,item.kind==='beat'?.526:.964)
   rig.pull(j,item.kind,item.c,now,b.items.length)
   if(!reduced)jet.emit(now,port,item.kind,b.items.length>24,j)
   const mouth=screen(port.getWorldPosition(new V()))
   noise('shot',j,item.kind,item.interval,item.cue,pan(mouth.x),pan(flight.aimX(j)??flight.region()?.x),duration)
   mark('out',{id:j,c:item.c,port:j%m.mouths.length,expected:b.next,left:water.count(),mouth})
   b.at++
   if(b.at===b.items.length){
     waiting.shift();b.settle=now+duration;state='settle'
   }else{
     const wait=item.interval+Math.max(item.extra,flight.breakAfter(j))
     if(now-b.next>Math.min(140,wait*.86))b.next=now
     b.next+=wait
     b.next=Math.max(b.next,now+Math.min(49,wait*.54))
   }
 }
 function settle(){
   if(!batch||state!=='settle'||now<batch.settle)return
   cards.set(batch.source,m.i,m.skin)
   if(!positionAt){zoom=needZoom=1;shiftX=shiftY=wantX=wantY=0}
   noise('land',batch.at-1,'last',150,'',pan(flight.region()?.x));mark('land',{id:batch.at-1,left:waiting.length})
   batch=null
   if(asked){const {i,k}=asked;asked=null;apply(i,k);return}
   if(waiting.length){
     state='load';schedule=now+(reduced?88:404);rig.load(now,schedule-now);water.fill(waiting[0],now,schedule-now,(schedule-now)*.56)
   }else{
     state='empty';water.clear()
   }
 }
 function paint(dt){
   if(now>=toastUntil)$('notice').classList.remove('on')
   const frameStart=stamp()
   inputs.clock(now);entryUI.frame(now);preFlight()
   pose(dt)
   orbit?.step(dt,yaw,pitch,now)
   const primed=state==='shoot',b=batch
   rig.animate(now,dt,pressed,primed,b?b.next-now:999,entryUI.active(),b?.first||100,zoom,b?.at||0)
   m.body.updateMatrixWorld()
   orbit?.frame(dt,camera,now,w,h,preview||!!batch)
   fire();settle()
   // Switching models can replace the scene and its anchors on a settle frame.
   m.body.updateMatrixWorld()
   const tilt=clamp(Math.sin(yaw)*Math.sin(pitch)-Math.sin(home.roll),-.62,.62)
   const cpuMove=stamp()
   water.update(now,dt,waiting.length,tilt,reduced,small)
   jet.frame(now)
   const cpuTank=stamp()
   if(dryRun){
      needs=false;lastDraw=now;return
   }
   quality.frame(now,w,h,[yaw,pitch,shownZoom,camX,camY,camZ],!!batch||pressed||state==='load'||positionAt||now-change<396||now-lastStory<1070)
   r.info.reset();r.render(scene,camera)
   const cpuModel=stamp()
   flight.paint(r,camera,m.body,now,w,h,portrait,top,bottom)
   cards.spot(flight.region(),h,!batch&&preview&&!entryUI.active()&&state!=='load')
   ui.hint(spot,w,h,now>=showUntil||entryUI.active()||!!batch||ui.open())
   if(qa){
     samples.push([Math.round(now),r.info.render.calls,r.info.render.triangles,r.info.memory.geometries,r.info.memory.textures,state,frameStart,cpuMove-frameStart,cpuTank-cpuMove,cpuModel-cpuTank,stamp()-cpuModel])
     if(samples.length>4200)samples.splice(0,800)
   }
   needs=false;lastDraw=now
 }
 function tick(ms,force=false){
    if(document.hidden&&!manual)return
    const t=prior?Math.max(0,ms-prior):0
    prior=ms
    if(!blocked())now+=manual?t:Math.min(t,250)
    const dt=Math.min(.075,Math.max(0,(now-lastDraw)*.001))
    if(!force&&!needs){
       if(blocked())return
       if(!batch&&state!=='load'&&now>live&&now-lastDraw<(reduced?142:small?47:34))return
    }
    paint(dt)
 }
 function photograph({i,k,text}){
   const hero=model(i,k),tank=chamber(hero),move=levers(hero,reduced)
   try{
     tank.fill(text,0)
     for(let j=1;j<=14;j++)tank.update(j*33.333,1/30,1,0,false,false)
     move.animate(1107,.016,false,false,999,false,104,1)
     return kit.portrait(hero,m,night)
   }finally{
     tank.clear();disposeTree(hero.body)
     flight.paint(r,camera,m.body,now,w,h,portrait,top,bottom)
     needs=true
   }
 }
 const bridge={
   picked:i=>choice[i],busy:()=>!!batch||state==='load',release:()=>inputs.cancel(),
   camera,photograph,blocked,time:()=>now,focus,read:()=>cards.open(),spot,model:()=>m,world,zoom:zoomTo,rotate,hold:()=>{if(asked)return;holding=true;begin()},still,select,
   back:rear,secret,flip,down,tap,reset,help:()=>ui.help(),noise,audio,
   monitor:on=>{rig.monitor(on,now);needs=true;live=now+520;mark('audio',{on})},tell,night:()=>night,hints,reduced,start:load
 }
 bridge.share=invitations(bridge)
 ui=buttons(bridge);entryUI=entry(bridge);inputs=controls(bridge);cards=postcards(bridge)
 const idx=firstModelIndex()
 const startBuild=stamp()
 spawn(idx,incoming?.k??(query.has('skin')?Number(query.get('skin')==='1'):Number(!query.has('model'))),true)
 if(query.get('back')==='1'){yaw=rearYaw;pitch=.166;pose(0)}
 firstModel=stamp()-startBuild;const startGlyph=stamp()
 waiting=sentenceLines(incoming?.text||m.style.sample);water.fill(waiting[0],now)
 if(!qa&&(incoming||$('part0').dataset.src))hints(true)
 if(broken)tell('分享内容无法识别，先试发一句吧。',3400)
 firstGlyph=stamp()-startGlyph
 addEventListener('resize',()=>{fitView();pose(0);needs=true})
 document.addEventListener('visibilitychange',()=>{audio.stop();prior=0;needs=true})
 $('stage').addEventListener('webglcontextlost',()=>tell('渲染暂停，正在等待图形设备恢复'),true)
 r.domElement.addEventListener('webglcontextrestored',()=>{tell('画面已恢复');needs=true})
 if(qa&&query.has('night'))theme()
 if(qa){
    function inspect(){
      return {now,state,i:m.i,k:m.skin,held:holding,queued,pressed,asked,waiting:waiting.slice(),remaining:water.count(),mouths:m.mouths.map(a=>screen(a.getWorldPosition(new V()))),projected:Object.fromEntries(Object.keys(m.spots).map(k=>[k,spot(k)])),
       orbit:{...m.orbit},contents:water.status(),jet:jet.status(),sent:flight.status(),view:[yaw,pitch,shownZoom],framing:[camX,camY,pull,preview],size:[w,h],calls:r.info.render.calls,tris:r.info.render.triangles,
       finish:quality.report(),mem:r.info.memory,firstPaint,firstModel,firstGlyph,events,fx,dpr:r.getPixelRatio(),muted:!audio.on,sound:audio.latency(),duration:performance.now()-clockStart}
    }
    function projectedBox(){
       // Independent geometry audit. No synchronous pixel readback in the normal toy.
       const a=new T.Box2(),v=new V(),transform=new T.Matrix4(),view=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
       m.body.traverseVisible(o=>{
          if(!o.isMesh||!o.layers.isEnabled(0)||o.isInstancedMesh)return
          transform.multiplyMatrices(view,o.matrixWorld)
          const pos=o.geometry.attributes.position
          for(let j=0;j<pos.count;j++)a.expandByPoint(v.fromBufferAttribute(pos,j).applyMatrix4(transform))
       })
       return [(1+a.min.x)*w/2,(1-a.max.y)*h/2,(1+a.max.x)*w/2,(1-a.min.y)*h/2].map(x=>+x.toFixed(2))
    }
    window.TEST={inspect,projectedBox,tap,select,pan:(x,y)=>{shiftX=wantX=x;shiftY=wantY=y;needs=true},setResolution:dpr=>{quality.custom(dpr);kit.resize(w,h,dpr);needs=true},mode:()=>m.i,check:inputs.hit,down,score,samples:()=>samples,
      step:(ms=16.667,draw=true)=>{if(!manual)throw Error('manual mode only');prior=prior||1;dryRun=!draw;try{tick(prior+ms,true)}finally{dryRun=false}return now},
      fresh:()=>{events=[];fx=[];samples=[]},soundtrack,
      fill:(str,ms=1)=>load(str.split('\n').map(x=>x.trim()).filter(Boolean),ms,ms*.52),
      view:(x,y,size=1)=>{yaw=x;pitch=y;needZoom=zoom=size;shiftX=shiftY=wantX=wantY=0;positionAt=null;needs=true},
      get image(){return r.domElement.toDataURL('image/png')}}
 }
 function next(ms){tick(ms);requestAnimationFrame(next)}
 const startScene=stamp()
 paint(.016);firstPaint=stamp()-startScene
 if(!manual)requestAnimationFrame(next)
 $('splash').hidden=true;window.ready=true
}
function firstModelIndex(){
 return incoming?.i??(query.has('model')?clamp(parseInt(query.get('model'))||0,0,5):1)
}
async function boot(){
 const again=$('tryAgain'),label=$('busy')
 again.hidden=true
 label.textContent='正在准备玩具'
 if(!readyPart(firstModelIndex())){
   if(location.protocol==='file:'){label.textContent='这是网站发布包，请用单文件试玩版离线打开。';return}
   try{await loadPart(firstModelIndex())}
   catch{
     label.textContent='这款玩具暂时没加载出来，请检查网络。'
     again.hidden=false;again.onclick=boot;return
   }
 }
 try{start()}catch(e){console.error(e);label.textContent='暂时无法启动 3D，请用支持 WebGL 2 的浏览器打开。'}
}
boot()

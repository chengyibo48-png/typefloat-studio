import {$,spec,clamp} from './loader'
import {chooser} from './armory'
import {diagram} from './guide'
import {skyArt} from './world'
const ids=['models','manual']
const secrets=['轻碰字仓，邮差兔会探头查信。','轻碰字仓，看看站钟和列车长。','碰一下鲸腹，柠檬浮标会翻个身。','碰一下鲸腹，小水母翻身，触须接着摆动。','点一下导轨窗，校对章会翻转。','轻敲蓝图，留意圆规和校对笔。','碰一下底片仓，试试镜头对焦。','碰一下底片仓，皮腔会收拢再展开。','轻触扇仓，两侧扇骨舒展，花朵转动。','轻敲扇仓，看看竹叶跟着扇骨展开。','敲一下月牙窗，表针会摆向另一端。','轻碰字仓，注意顶端的电平柱。']
const art=Array.from($('thumbs').children)
export function buttons(params){
 const {model,night}=params
 function gradient(s){
   const a=s.bg
   return 'radial-gradient(ellipse at 35% 22%,#'+a[1]+',#'+a[0]+' 51%,#'+a[2]+')'
 }
 function close(focus=true){for(let id of ids)$(id).close();if(focus)params.focus()}
 const armory=chooser(params,art,close)
 for(const id of ids){
   const d=$(id)
   d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect()
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
   if(id==='manual')d.addEventListener('cancel',e=>{e.preventDefault();close()})
 }
 for(const name of ['closeModels','closeHelp'])$(name).onclick=()=>close()
 $('soundGun').onclick=e=>{if(e.detail===0)toggleSound()}
 function toggleSound(){
   const on=params.audio.toggle(),b=$('soundGun')
   params.monitor(on);b.setAttribute('aria-pressed',String(on))
   b.setAttribute('aria-label',b.title=on?'关闭枪身音效':'开启枪身音效')
   if(on)params.noise('click');params.tell(on?'机械音效已开启':'已静音');params.focus()
 }
 function help(){
   if(params.blocked())return
   const m=model();$('learn').style.background=gradient(m.style)
   $('guide').textContent=m.plan.name+' · '+m.style.name
   $('sectionName').textContent='TYPE FLOAT   /   0'+(m.i+1)+'AB'[m.skin]+'    操作手册'
   $('flipView').textContent=params.back()?'返回正面':'翻面看机关'
   diagram(m,art[m.i*2+m.skin],params.audio.on)
   $('secret').textContent=m.style.story+'  '+secrets[m.i*2+m.skin]
   $('manual').showModal();$('manual').scrollTop=0
   requestAnimationFrame(()=>$('closeHelp').focus())
 }
 $('help').onclick=help
 $('flipView').onclick=()=>{close();params.flip()}
 $('restoreView').onclick=()=>{close();params.reset()}
 $('loadTip').onclick=e=>{if(!e.detail)params.tap('grip')}
 $('shootTip').onclick=e=>{if(!e.detail)params.tap('trigger')}
 function paint(){
    const m=model()
    document.body.dataset.p=m.i*2+m.skin
    const dark=skyArt($('sky'),m,night(),innerWidth,innerHeight)
    document.body.classList.toggle('dark',dark)
    document.body.style.setProperty('--accent','#'+m.style.colors[2])
    $('type').textContent=m.plan.kind
    document.querySelector('meta[name=theme-color]').content=dark?'#182637':'#'+m.style.bg[0]
 }
 function hint(spot,w,h,hide){
   const speaker=$('soundGun')
   if(speaker){
      const m=model(),v=spot('sound'),dial=spot('dial'),rear=params.back()
      const d=Math.min(41,Math.max(17,Math.hypot(v.x-dial.x,v.y-dial.y)*.82))
      const visible=v.x>3&&v.x<w-3&&v.y>4&&v.y<h-4&&!params.blocked()&&!rear
      speaker.hidden=!visible
      if(visible){
         speaker.style.cssText='left:'+v.x+'px;top:'+v.y+'px;width:'+d+'px;height:'+d+'px'
      }
   }
   $('clues').hidden=hide
   if(hide)return
   for(let [target,key] of [['loadTip','grip'],['shootTip','trigger']]){
      const v=spot(key),button=$(target)
      const compact=w<620&&h>=500
      const maxY=compact?h-75:h-59
      const val=v.y+(compact?(key==='trigger'?74:94):clamp(w*.074,42,90))
      const y=clamp(val,90,maxY)
      const x=clamp(v.x+(compact?(key==='trigger'?-67:19):(key==='trigger'?-22:18)),60,w-59)
      button.style.top=y+'px';button.style.left=x+'px'
      const dx=v.x-x,dy=v.y-y
      button.style.setProperty('--reach',Math.hypot(dx,dy)+'px')
      button.style.setProperty('--angle',Math.atan2(dy,dx)+'rad')
   }
 }
 return {paint,help,hint,armory,close,toggleSound,open:()=>ids.some(k=>$(k).open)}
}

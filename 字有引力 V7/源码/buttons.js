import {$,spec,clamp} from './loader'
import {skyArt} from './world'
const icon=k=>'<svg aria-hidden="true"><use href="#ic-'+k+'"/></svg>'
const ids=['models','skins','manual']
const secrets=['轻碰字仓，邮差兔会探头查信。','轻碰字仓，看看站钟和列车长。','碰一下鲸腹，柠檬浮标会翻个身。','碰一下鲸腹，小水母翻身，触须接着摆动。','点一下导轨窗，校对章会翻转。','轻敲蓝图，留意圆规和校对笔。','碰一下底片仓，试试镜头对焦。','碰一下底片仓，皮腔会收拢再展开。','轻触扇仓，两侧扇骨舒展，花朵转动。','轻敲扇仓，看看竹叶跟着扇骨展开。','敲一下月牙窗，表针会摆向另一端。','轻碰字仓，注意顶端的电平柱。']
const art=Array.from($('thumbs').children)
export function buttons(params){
 const {model,select,night,time}=params
 function gradient(s){
   const a=s.bg
   return 'radial-gradient(ellipse at 35% 22%,#'+a[1]+',#'+a[0]+' 51%,#'+a[2]+')'
 }
 function img(i,k){return art[2*i+k]?.outerHTML||''}
 function close(focus=true){for(let id of ids)$(id).close();if(focus)params.focus()}
 function choose(what){
    if(params.blocked())return
    close(false)
   const m=model(),pair=what==='skins',armory=what==='armory'
   const group=$(pair?'pairs':'cards')
    group.replaceChildren()
    $('skinlabel').textContent=m.plan.name+'　 /　'+m.plan.kind
   const items=armory?spec.flatMap((modelData,j)=>modelData.skins.map((skin,k)=>({modelData,skin,i:j,k}))):
     (pair?m.plan.skins.map((skin,k)=>({modelData:m.plan,skin,i:m.i,k})):
      spec.map((modelData,j)=>({modelData,skin:modelData.skins[params.memory(j)],i:j,k:params.memory(j)})))
   items.forEach(({modelData,skin:s,i,k})=>{
     const is=m.i===i&&m.skin===k,b=document.createElement('button')
      b.className=is?'card selected':'card'
     b.setAttribute('aria-pressed',String(is));b.setAttribute('aria-label',armory?modelData.name+' · '+s.name:s.name)
      b.dataset.model=i;b.dataset.skin=k
     b.innerHTML='<div class="art" style="background:'+gradient(s)+'">'+img(i,k)+'</div>'+ 
       '<main><div><b>'+(armory?modelData.name+' · ':'')+s.name+'</b><em>'+(armory?modelData.kind+' · '+s.art:pair?s.art+' · '+s.style:modelData.kind)+'</em></div>'+ 
       '<div class="stack">'+s.colors.slice(0,3).map(x=>'<span style="background:#'+x+'"></span>').join('')+'</div></main>'+
       (is?'<span class="chosen">'+icon('ok')+'</span>':'')
      b.onclick=()=>{close();select(i,k)}
      group.append(b)
    })
   $('models').showModal()
   // Keep the armory keyboard and screen-reader flow anchored on the current item.
   // This also gives a first-time user an immediate, visible focus target.
   requestAnimationFrame(()=>{
      const first=group.querySelector('.card.selected')||group.querySelector('.card')
      first?.focus()
   })
 }
 function armory(){choose('armory')}
 for(const id of ids){
   const d=$(id)
   d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect()
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
   d.addEventListener('cancel',()=>params.focus())
   d.addEventListener('keydown',e=>{
     if(!e.key.startsWith('Arrow'))return
     const btn=Array.from(d.querySelectorAll('.card'))
     if(!btn.length)return
     const step=(id==='models'?(innerWidth<=700?2:3):(innerWidth<=700?1:2))
     const sign={ArrowLeft:-1,ArrowRight:1,ArrowDown:step,ArrowUp:-step}[e.key]
     const index=Math.max(0,btn.indexOf(document.activeElement))
     e.preventDefault();btn[(index+sign+btn.length)%btn.length].focus()
   })
 }
 for(const name of ['closeModels','closeSkins','closeHelp'])$(name).onclick=()=>close()
 $('soundGun').onclick=()=>{
   const on=params.audio.toggle(),b=$('soundGun')
   b.innerHTML=icon(on?'sound':'mute');b.setAttribute('aria-pressed',String(on))
   b.setAttribute('aria-label',b.title=on?'关闭枪身音效':'开启枪身音效')
   if(on)params.noise('click');params.tell(on?'机械音效已开启':'已静音');params.focus()
 }
 function help(){
   if(params.blocked())return
   const m=model();$('learn').style.background=gradient(m.style)
   $('learn').innerHTML=img(m.i,m.skin)
   $('secret').textContent=m.style.name+'  ·  '+m.style.story+'  '+secrets[m.i*2+m.skin]
   $('manual').showModal()
   requestAnimationFrame(()=>$('closeHelp').focus())
 }
 $('help').onclick=help
 $('loadTip').onclick=()=>params.tap('grip')
 $('shootTip').onclick=()=>params.tap('trigger')
 function paint(){
    const m=model()
    document.body.dataset.p=m.i*2+m.skin
    const dark=skyArt($('sky'),m,night(),innerWidth,innerHeight)
    document.body.classList.toggle('dark',dark)
    document.body.style.setProperty('--accent','#'+m.style.colors[2])
    $('type').textContent=m.plan.kind
    const C=m.style.colors
    document.querySelector('meta[name=theme-color]').content=dark?'#182637':'#'+m.style.bg[0]
 }
 function demo(on){}
 function hint(spot,w,h,hide){
   const speaker=$('soundGun')
   if(speaker){
      // The speaker is a small service glyph mounted over the tuning dial. It
      // follows the actual 3D anchor so it never reads as a floating toolbar.
      const v=spot('dial')
      // Keep the dial's center free for model/skin switching. The icon sits
      // on the lower-right service quadrant of the same hardware ring.
      speaker.style.left=clamp(v.x+23,22,w-22)+'px'
      speaker.style.top=clamp(v.y+20,58,h-58)+'px'
      speaker.hidden=params.blocked()||params.demoing()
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
 return {paint,help,demo,hint,armory,close,open:()=>ids.some(k=>$(k).open)}
}

import {$,spec} from './loader'

// The first view knows only the six instruments. Entering a family is a
// preview. Its thumbnail and the numeric shortcut share the last applied skin.
const tag=[
 '航迹划空，邮戳落印','车票沿轨滑行，打孔收尾',
 '青柠气泡托字，触地弹开','水母曳光，触须随字舒展',
 '纸带走格，铅字着墨','分色描边，游标套准',
 '光圈合焦，银盐显影','胶片过片，暖光扫过',
 '双花交替，花瓣簇拥成字','竹叶翻飞，墨痕收笔',
 '声波推字，指针调频','霓虹跳拍，频谱逐格回落'
]
const themes=[
  ['#DAEFF2','#A8D2DF','#155B70'],['#41596A','#1E3449','#FFDC8E'],
  ['#CCF6EC','#84CFDC','#04686F'],['#595593','#38376E','#97FFF1'],
  ['#FBEDD8','#E5C8A9','#803B28'],['#D9E8F7','#9CBAD9','#194975'],
  ['#D8E6F1','#9DAFC5','#22516B'],['#F3D3B7','#CC9480','#7F3927'],
  ['#FDE6E2','#EDB5B9','#9C354B'],['#DDEBE3','#95BDB2','#285E54'],
  ['#FFDFB0','#E7A374','#943E26'],['#5D548D','#362B65','#94F3DE']
]
const icon=k=>'<svg aria-hidden="true"><use href="#ic-'+k+'"/></svg>'
function pattern(i){
  // Six tiny pieces of stationery, drawn behind the real studio photographs.
  const line=(d,at='')=>'<path d="'+d+'" '+at+'/>'
  const ring=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
  const repeat=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('')
  const star=(x,y,r)=>line('M'+x+' '+(y-r)+'q0 '+r+' '+r+' '+r+'q-'+r+' 0 -'+r+' '+r+'q0 -'+r+' -'+r+' -'+r+'q'+r+' 0 '+r+' -'+r+'Z','fill="currentColor"')
  let art=''
  switch(i){
    case 0:art=ring(237,67,52)+ring(237,67,60)+line('M-30 127C10 15 112 116 150 60S251 6 318 36','stroke-dasharray="4 4"')+star(42,107,4)+star(196,21,5);break
    case 1:art=repeat(10,j=>ring([23,36,83,263,282,250,216,188,54,41][j],[110,132,22,39,80,107,18,119,34,72][j],[15,5,7,22,8,9,5,24,3,4][j]))+line('M-10 135Q74 101 150 132T321 118');break
    case 2:art=repeat(15,j=>line('M'+(21*j)+' 0v175M0 '+(21*j)+'h300','opacity=".43"'))+ring(255,34,14)+line('M234 34h42M255 13v42M14 103v33h31');break
    case 3:art=repeat(4,j=>ring(149,78,64+j*14))+line('M16 47V17h39M284 108v29h-39M16 87v-18M284 69v18');break
    case 4:art=repeat(15,j=>line('M157 178L'+(150+238*Math.cos(j*Math.PI/14))+' '+(178-226*Math.sin(j*Math.PI/14))))+repeat(3,j=>ring(157,178,134+8*j));break
    case 5:art=repeat(5,j=>ring(84,78,50+16*j))+repeat(3,j=>line('M-10 '+(92+10*j)+'q25 -28 50 0t50 0t50 0t50 0t50 0t50 0t50 0'));break
  }
  return '<svg aria-hidden="true" viewBox="0 0 300 156" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width=".83">'+art+'</svg>'
}
export function chooser(params,art,close){
 const dialog=$('models'),grid=$('cards'),back=$('allModels')
 let family=-1
 function paint(i,place){
   family=i
   const inner=i>=0,gun=spec[i],current=params.model()
   dialog.dataset.page=inner?'skins':'guns'
   back.hidden=!inner
   $('tier').textContent=inner?gun.name+'　/　'+gun.kind:'TYPE FLOAT　/　枪库'
   $('choose').textContent=inner?'选择皮肤':'选择枪械'
   $('retain').hidden=!params.busy()
   const rows=inner?gun.skins:spec
   grid.replaceChildren(...rows.map((entry,j)=>{
     const model=inner?i:j,k=inner?j:params.picked(j)
     const id=2*model+k,active=current.i===model&&(!inner||current.skin===k)
     const button=document.createElement('button')
     const [light,shade,fg]=themes[id]
     button.style.cssText='--base:'+light+';--hue:'+shade+';--line:'+fg
     button.className='card'+(active?' selected':'')
     button.dataset.model=model
     if(inner)button.dataset.skin=k
     const title=entry.name,desc=inner?tag[id]:entry.kind
     const code='0'+(model+1)+(inner?'AB'[k]:'')
     button.setAttribute('aria-label',title+'，'+desc+(inner?'':'，选择皮肤'))
     if(active)button.setAttribute('aria-current','true')
     button.innerHTML='<span class="art">'+pattern(model)+'<span class="serial">'+code+'</span></span>'+
       '<span class="caption"><span><b>'+title+'</b><em>'+desc+'</em></span>'+
       (active?'<span class="chosen">'+icon('ok')+'</span>':icon('right'))+'</span>'
     if(art[id])button.firstChild.append(art[id].cloneNode())
     button.onclick=()=>{
       if(!inner){paint(model,params.picked(model));return}
       close();params.select(model,k)
     }
     return button
   }))
   if(!dialog.open)dialog.showModal()
   dialog.scrollTop=0
   const target=grid.children[place]||grid.firstElementChild
   target.focus({preventScroll:true})
   target.scrollIntoView({block:'nearest'})
 }
 back.onclick=()=>paint(-1,family)
 dialog.addEventListener('cancel',e=>{
   e.preventDefault()
   if(family>=0)back.click()
   else close()
 })
 dialog.addEventListener('keydown',e=>{
   if((e.key==='Enter'||e.code==='Space')&&e.repeat){e.preventDefault();return}
   if(e.key==='Backspace'&&family>=0){e.preventDefault();back.click();return}
   const count=grid.childElementCount,cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length
   const idx=[...grid.children].indexOf(document.activeElement)
   const jump={ArrowLeft:-1,ArrowRight:1,ArrowDown:cols===count?1:cols,ArrowUp:cols===count?-1:-cols}[e.key]
   if(!jump&&e.key!=='Home'&&e.key!=='End')return
   e.preventDefault()
   const next=e.key==='Home'?0:e.key==='End'?count-1:idx<0?0:(idx+jump+count)%count
   grid.children[next].focus()
 })
 return ()=>{
   if(params.blocked())return
   params.release()
   paint(-1,params.model().i)
 }
}

// A captured pointer belongs to one control for its whole lifetime. In
// particular lifting a camera finger must not release the movement thumb.
const paths={
 person:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 eye:'<path d="M2 12Q12 -2 22 12Q12 26 2 12Z"/><circle cx="12" cy="12" r="3.4"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 jump:'<path d="m5 14 7-8 7 8M12 6v14M5 3h14"/>',
 up:'<path d="m5 18 7-6 7 6m-14-8 7-6 7 6"/>',
 down:'<path d="m5 6 7 6 7-6M5 14l7 6 7-6"/>',
 skip:'<path d="m5 5 10 7-10 7ZM19 5v14"/>',
 F:'<path d="M3 19 10 6l11-3-4 7-7 1 6 2-3 4-7-1M4 21l6-10"/>',
 J:'<circle cx="12" cy="12" r="4"/><path d="M3 13Q6 2 16 5m-3-3 3 3-3 2M21 11q-3 11-13 8m3 3-3-3 3-2"/>',
 K:'<path d="m12 2 2.6 6.9L22 12l-7.4 2.8L12 22l-2.6-7.2L2 12l7.4-3.1ZM4 4l2 2m14-2-2 2M4 20l2-2m12 0 2 2"/>',
 L:'<circle cx="9" cy="12" r="6.2"/><circle cx="15" cy="12" r="6.2"/><path d="M12 3v5m0 8v5"/>',
 G:'<circle cx="12" cy="12" r="9"/><path d="m12 3 7 9-7 9-7-9Z"/><circle cx="12" cy="12" r="2.25"/>',
 arrive:'<path d="m3 5 8 7-8 7m9-14 8 7-8 7"/>'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>'
const btn=(id,key,pict,label)=>'<button id="'+id+'" data-pad="'+key+'">'+icon(pict)+'<span>'+label+'</span></button>'
export function touchControls({hud,canvas,press,turn,zoom,idle,blocked}){
 const root=document.createElement('div')
 root.id='phone'
 root.innerHTML='<div id="tools">'+btn('role','KeyC','person','角色')+btn('view','KeyV','eye','视角')+btn('pause','Escape','menu','菜单')+'</div>'+
 '<div id="stick" role="group" aria-label="移动摇杆"><div id="disc"><i></i><i></i><i></i><i></i><b></b></div><span>推远奔跑</span></div>'+
 btn('leap','Space','jump','跳跃')+btn('descend','KeyX','down','下降')+btn('advance','Enter','arrive','到站')+btn('skip','Space','skip','跳过')
 hud.appendChild(root)
 document.documentElement.classList.add('mobile')
 const find=q=>root.querySelector(q),disc=find('#disc'),stick=find('#stick'),nub=find('#disc b'),leap=find('#leap')
 const moves=document.getElementById('moves')
 const controls={right:0,forward:0,run:false,up:false,down:false,reset,sync}
 let state='',drag=null,x0=0,y0=0,radius=0
 const fingers=new Map(),held=new Map()
 function release(id){
  fingers.delete(id)
  if(drag===id){
   drag=null
   controls.right=controls.forward=0;controls.run=false
   stick.classList.remove('moving','run')
   nub.style.transform='translate(0,0)'
   disc.style.transform=''
  }
  const b=held.get(id)
  if(b){
   held.delete(id)
   if(![...held.values()].includes(b)){
    b.classList.remove('pressed')
    if(b.id==='leap')controls.up=false
    if(b.id==='descend')controls.down=false
   }
  }
 }
 function reset(){
   if(drag!==null)release(drag)
   for(const id of held.keys())release(id)
   fingers.clear()
 }
 function sync({flight,landing,combat,ride}){
   const showing=!!combat?.cinematic,inside=!!combat?.inDomain
   const name=[flight,landing,showing,inside,!!ride,combat?.skill,!!combat].join('/')
   if(state===name && (!combat||moves.querySelector('svg')))return
   state=name
   const flying=flight&&!inside
   if(showing||ride||flying!==root.classList.contains('flying'))reset()
   root.classList.toggle('flying',flying)
   root.classList.toggle('riding',!!ride)
   root.classList.toggle('domain',inside)
   leap.innerHTML=flying?icon('up')+'<span>上升</span>':icon('jump')+'<span>跳跃</span>'
   find('#skip span').textContent=inside&&combat?.skill==='G'?'跳过':combat?.skill&&moves.querySelector('[data-move=J] span')?.textContent==='玉犬'?'出击':'发射'
   for(const b of moves.querySelectorAll('[data-move]')){
     const k=b.dataset.move
     if(k==='F'&&!b.querySelector('span'))b.innerHTML='<span></span>'
     const label=b.querySelector('span')
     if(k==='F')label.textContent=landing?'悬停':flying?'降落':'起飞'
     if(!b.querySelector('svg')){
       b.insertAdjacentHTML('afterbegin',icon(k))
       b.setAttribute('aria-label',label.textContent)
       if(k==='L'&&label.textContent.includes('茈'))label.textContent='茈'
       if(k==='J'&&label.textContent.includes('玉犬'))label.textContent='玉犬'
     }
     if(k==='F'||k==='G')b.setAttribute('aria-label',label.textContent)
   }
 }
 function capture(e,el){
   e.preventDefault()
   try{el.setPointerCapture(e.pointerId)}catch{}
   idle()
 }
 function moveStick(x,y){
   const dx=x-x0,dy=y-y0,d=Math.hypot(dx,dy),v=Math.min(1,d/radius)
   const gain=Math.max(0,(v-.103)/.897)/Math.max(.01,d)
   controls.right=dx*gain;controls.forward=-dy*gain
   controls.run=v>(controls.run?.78:.87)
   stick.classList.toggle('run',controls.run)
   nub.style.transform='translate('+(dx*gain*radius)+'px,'+(dy*gain*radius)+'px)'
   idle()
 }
 function startStick(e,floating){
   if(drag!==null||blocked())return
   capture(e,stick);drag=e.pointerId
   const r=disc.getBoundingClientRect()
   radius=r.width*.34
   x0=r.left+r.width/2;y0=r.top+r.height/2
   if(floating){
     const x=Math.max(r.width/2,Math.min(e.clientX,innerWidth*.41))
     const y=Math.min(innerHeight-r.height/2,e.clientY)
     disc.style.transform='translate('+(x-x0)+'px,'+(y-y0)+'px)'
     x0=x;y0=y
   }
   stick.classList.add('moving')
   moveStick(e.clientX,e.clientY)
 }
 stick.addEventListener('pointerdown',e=>startStick(e,false))
 canvas.addEventListener('pointerdown',e=>{
   if(blocked())return
   if(e.clientX<innerWidth*.42&&e.clientY>innerHeight*.41&&drag===null){startStick(e,true);return}
   if(fingers.size>=2)return
   capture(e,canvas)
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 })
 window.addEventListener('pointermove',e=>{
   if(e.pointerId===drag){moveStick(e.clientX,e.clientY);return}
   const p=fingers.get(e.pointerId)
   if(!p||blocked())return
   const x=e.clientX,y=e.clientY
   if(fingers.size===1){
     const scale=Math.PI/Math.max(298,Math.min(innerWidth,innerHeight)*.96)
     turn((x-p.x)*scale,(p.y-y)*scale*.76)
   }else{
     const other=[...fingers.values()].find(q=>q!==p)
     zoom((Math.hypot(p.x-other.x,p.y-other.y)-Math.hypot(x-other.x,y-other.y))*.017)
   }
   p.x=x;p.y=y;idle()
 },{passive:true})
 // Secondary touch pointers do not generate a browser click. Dispatch on
 // contact, and suppress the matching synthetic click on the same control.
 const last=new WeakMap()
 for(const target of [root,moves]){
   target.addEventListener('pointerdown',e=>{
     const b=e.target.closest('button')
     if(!b||e.button!==0||b.closest('#tools'))return
     capture(e,b);last.set(b,performance.now())
     held.set(e.pointerId,b);b.classList.add('pressed')
     if(b.id==='leap')controls.up=true
     if(b.id==='descend')controls.down=true
     press(b.dataset.pad||'Key'+b.dataset.move)
   })
   target.addEventListener('click',e=>{
     const b=e.target.closest('button')
     if(!b)return
     if(performance.now()-(last.get(b)??-Infinity)<850){
       e.preventDefault();e.stopImmediatePropagation()
     }else if(b.dataset.pad)press(b.dataset.pad)
   },true)
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])
   addEventListener(type,e=>release(e.pointerId),true)
 for(const type of ['blur','pagehide','orientationchange'])addEventListener(type,reset)
 document.addEventListener('visibilitychange',reset)
 return controls
}

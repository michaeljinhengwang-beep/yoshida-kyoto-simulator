import {target} from './term.js'
import {icon,btn} from './handset.js'
import {pairRun} from './pairRun.js'
const {min,max,abs}=Math
const moves={sprint:'冲刺',same:'并肩',wait:'等她',talk:'搭话',water:'买水',look:'偷看',rest:'休息'}
export function stride(s,opt={}){
 const tour=!!opt.tour,pair=tour?null:pairRun(s,target(s))
 const pace=pair?.pace??{percent:0,seconds:0,tempo:0,duet:false,held:false,paused:false,tour:true,z:49}
 const water=!!s.life?.bag.water
 function html(){
  const stats='<div class="running-stats">'+
    '<div><b>我</b><i><i id="myFuel"></i></i><b id="fuel"></b></div>'+
    '<div><b>凛</b><i><i id="herFuel"></i></i><b id="spaceGap"></b></div>'+
    '<div><span class="lungs"></span><span id="breathe"></span></div></div>'
  const actions=Object.keys(moves).map((id,i)=>btn('race:'+id,'<kbd>'+(i+1)+'</kbd>'+(id==='water'?water?'喝水':s.life.balance<180?'接水':'水 ¥180':moves[id]),'race-key')).join('')
  return '<div class="pace-hud'+(tour?' river-tour':' paired')+'"><div class="run-top"><div><b>'+(tour?'鸭川散步':'周三 · 两个人的配速')+'</b><span id="metres">出町柳</span></div>'+
   btn('pauseRun',icon('pause'),'pace-skip','暂停')+btn(tour?'endWalk':'autoRun',tour?'回校园':'自动陪跑','pace-skip')+'</div>'+
   '<div class="run-caption" id="runCaption"></div>'+(tour?'':stats+'<div class="run-choices">'+actions+'</div>')+
   '<div class="stride-base">'+(tour?'<span>河岸步道　·　按住前进，松开停留</span>':'<div class="pace-label"><span>慢</span><b id="paced">把白线留在蓝色区域</b><span>快</span></div><div class="meter"><b></b><i></i></div>')+
   btn('stride',(tour?'按住前进':'按住加速，松开减速')+'　<kbd>空格</kbd>','stride-hold')+'</div></div>'
 }
 let spoken=''
 function speak(r){
  const caption=r.line||''
  if(caption===spoken)return
  spoken=caption
  if(!caption.startsWith('凛　')){if(caption)opt.voice?.quietLine();r.talking=false;return}
  const seconds=opt.voice?.speak(caption.slice(2),.185,.96)
  r.talking=true
  if(seconds&&r.talkMode!=='crash')r.say=max(r.say,seconds)
 }
 const command=id=>pair?.command(id)
 const actionKey=k=>Object.keys(moves)[Number(k.slice(5))-1]
 const put=(a,v)=>{if(a.textContent!==v)a.textContent=v}
 function tick(dt,root){
  if(pace.paused)return
  const r=pace,get=name=>root.querySelector(name)
  if(tour){
   r.seconds+=dt;r.tempo+=(+r.held-r.tempo)*min(1,dt*8)
   r.z-=dt*r.tempo*2.911
   if(r.z< -29)r.z=75
   r.percent=(75-r.z)/104
   put(get('#metres'),'出町柳 · 河岸步道')
   return
  }
  const done=pair.tick(dt)
  speak(r)
  const delta=r.tempo-r.goal,hit=abs(delta)<r.width
  const txt=r.stop>0?'歇一会儿':r.helper?'并肩跑 · 按住即可自己控速':hit?'很好，就这样':delta>0?'松开，慢一点':'按住，跟上她'
  get('.meter b').style.cssText='left:'+100*(r.goal-r.width)+'%;width:'+r.width*200+'%'
  get('.meter i').style.left=100*r.tempo+'%'
  put(get('#paced'),txt)
  get('.meter').classList.toggle('hit',hit)
  put(get('#metres'),r.kmDone.toFixed(2)+' / '+r.km.toFixed(2)+' km')
  put(get('#runCaption'),r.line)
  put(get('#fuel'),Math.round(r.stamina)+'%')
  get('#myFuel').style.width=r.stamina+'%';get('#herFuel').style.width=r.other+'%'
  get('#myFuel').classList.toggle('spent',r.stamina<25)
  put(get('#spaceGap'),abs(r.gap)<.64?'并肩':(r.gap>0?'领先 ':'落后 ')+abs(r.gap).toFixed(1)+' m')
  get('.lungs').style.transform='scale('+(1.046-.37*Math.cos(r.breath*2*Math.PI))+')'
  put(get('#breathe'),r.stop?'休息':(r.inhale?'吸气　·　':'呼气　·　')+(r.stamina<22?'喘不上气':r.month===6?'她没有说话':r.other<29?'凛有些累了':r.stamina<48?'放松肩膀':'节奏平稳'))
  for(let k of ['rest','water','talk'])get('[data-w="race:'+k+'"]').disabled=k==='talk'?r.chatCooldown>0:k==='water'?r.water:r.rested
  return done
 }
 return {pace,html,tick,command,actionKey}
}

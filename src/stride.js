import {target} from './term.js'
import {icon,btn} from './handset.js'
// Keep your stride in her changing band, rather than racing ahead.
const {min,max,sin,abs}=Math
export function stride(s,opt={}){
 const km=target(s),last=s.d===114,tour=!!opt.tour
 const duration=tour?74:last?41:s.met?24:20
 const pace={percent:0,seconds:0,tempo:.38,goal:.43,match:0,duet:true,held:false,paused:false,tour,z:tour?49:undefined}
 const msg=last?['最后一个周三。','还有半程，先别加速。','凛没有低头看表。']:!s.met?['凛　你平时跑多远？','糟糕，才过了两棵树……','跑到前面那张长椅吧。']:s.fit>43?['凛　今天居然能边跑边说话了。','过桥以后，风会小一点。','凛　就再一小段。']:['她调整着呼吸。','别急。跟着她的步子。','桥就在前面了。']
 function html(){
  return '<div class="pace-hud"><div class="run-top"><div><b>'+(tour?'鸭川散步':'周三 · 两个人的配速')+'</b><span id="metres">出町柳</span></div>'+
   btn('pauseRun',icon('pause'),'pace-skip','暂停')+btn(tour?'endWalk':'autoRun',tour?'回校园':'自动陪跑','pace-skip')+'</div>'+
   '<div class="run-caption" id="runCaption"></div><div class="stride-base">'+(tour?'<span>河岸步道　·　按住前进，松开停留</span>':'<div class="pace-label"><span>慢</span><b id="paced">把白线留在蓝色区域</b><span>快</span></div><div class="meter"><b></b><i></i></div>')+
   btn('stride',(tour?'按住前进':'按住加速，松开减速')+'　<kbd>空格</kbd>','stride-hold')+'</div></div>'
 }
 function tick(dt,root){
  if(pace.paused)return
  const r=pace
  r.seconds+=dt
  if(tour){
   r.tempo+=(+r.held-r.tempo)*Math.min(1,dt*8)
   r.z-=dt*r.tempo*2.911
   if(r.z< -29)r.z=75
   r.percent=(75-r.z)/104
  }else{
   r.percent=min(1,r.seconds/duration)
   r.tempo=max(.099,min(.911,r.tempo+dt*(r.held?.572:-.299)))
   r.goal=.477+.154*sin(r.seconds*.743)+.095*sin(r.seconds*1.215-.55)
   const width=.142+min(.063,s.fit*.000811)
   root.querySelector('.meter b').style.cssText='left:'+100*(r.goal-width)+'%;width:'+width*200+'%'
   root.querySelector('.meter i').style.left=100*r.tempo+'%'
   const delta=r.tempo-r.goal
   const hit=abs(delta)<width
   const txt=hit?'很好，就这样':delta>0?'松开，慢一点':'按住，跟上她'
   root.querySelector('#paced').textContent=txt
   root.querySelector('.meter').classList.toggle('hit',hit)
   r.match+=dt*(hit?1:max(0,1.02-(abs(delta)-width)*3.75))
  }
  root.querySelector('#metres').textContent=tour?'出町柳 · 河岸步道':(km*r.percent).toFixed(2)+' / '+km.toFixed(2)+' km'
  root.querySelector('#runCaption').textContent=r.paused?'暂停':tour?'':r.seconds<3?'跟着她，把白线留在蓝色区域':msg[min(2,Math.floor(r.percent*3))]
  if(!tour&&r.percent>=1)return min(1,r.match/duration)
 }
 return {pace,html,tick}
}

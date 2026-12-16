import {btn,icon} from './handset.js'
import {clamp} from './life.js'
import {rainWalk} from './rainWalk.js'
import {umbrellaView} from './umbrellaView.js'
import {holds,holdButton} from './activityInput.js'
const {round,max}=Math
export function umbrella({s,screen,music,finish,host,cancel}){
 const run=rainWalk(s),o=run.state,view=umbrellaView(host,s,run)
 const input=holds(screen,{KeyA:'left',ArrowLeft:'me',KeyD:'right',ArrowRight:'rin'})
 let spoken=false,mode='ready',finger=null,cut=0,visited=false,prev=0
 const gauge=(id,title)=>'<div class="soaked"><b>'+title+'</b><span><i id="'+id+'"></i></span><strong>0%</strong></div>'
 screen.innerHTML='<div class="rain-hud"><div class="splashes">'+gauge('myCoat','我')+gauge('herCoat','凛')+'<small id="separation"></small></div>'+
  '<div class="rain-nav">'+btn('rainPause',icon('pause'),'filmkey','暂停')+btn('rainSkip','略过','filmkey')+'</div>'+
  '<div id="weatherHint"></div><div id="rainLine"></div><div class="rain-keys">'+holdButton('left','← 避让','A')+
  '<div class="rain-stick" role="slider" aria-label="伞的位置" aria-valuemin="-100" aria-valuemax="100" tabindex="0"><span>我</span><b></b><i></i><span>凛</span></div>'+
  holdButton('right','避让 →','D')+'</div><div id="rainTrack"><i></i></div></div><div id="weatherModal"></div>'
 const el=id=>screen.querySelector('#'+id)
 const stick=screen.querySelector('.rain-stick')
 function tilt(event){
  const rect=stick.getBoundingClientRect(),dir=(event.clientX-rect.left)/rect.width
  o.want=clamp((dir-.5)*2.25,1,-1)
 }
 const move=e=>{
  if(mode!=='walking'||o.paused||o.bought)return
  if(finger===e.pointerId||e.pointerType==='mouse'&&!e.target.closest('button'))tilt(e)
 }
 const down=e=>{
  if(mode!=='walking'||o.paused||o.bought||e.target.closest('button'))return
  finger=e.pointerId;screen.setPointerCapture(finger);move(e)
 }
 const end=e=>{if(e.pointerId===finger)finger=null}
 const listeners={pointermove:move,pointerdown:down,pointerup:end,pointercancel:end,lostpointercapture:end}
 for(const [k,f] of Object.entries(listeners))screen.addEventListener(k,f)
 music.mood('rain')
 function display(title,desc,controls){
  el('weatherModal').innerHTML='<article class="street-dialog"><h2>'+title+'</h2><p>'+desc+'</p><div>'+controls+'</div></article>'
 }
 display('只有一把伞','左右移动鼠标，或拖动底部滑杆，把伞遮到两个人头上。两侧的避让键控制脚步。<br>键盘 ← → 偏伞，A D 避让。',btn('startRain','一起走','solid')+btn('cancelRain','先回消息','wide'))
 function pause(){
  if(mode!=='walking')return
  o.paused=!o.paused;finger=null;input.clear()
  if(o.paused)display('在屋檐下歇一会儿','头顶的进度是淋湿程度，数值越低越好。走位和雨伞可以分开控制。',btn('rainPause','继续','solid')+btn('rainSkip','略过这段','wide'))
  else el('weatherModal').innerHTML=''
 }
 function done(){
  mode='done';input.clear()
  display(o.bought?'两把伞':o.returned?'湿掉的左肩':o.close?'不再那么远':'到了屋檐下',
   '淋湿程度　我 '+round(o.self)+'%　凛 '+round(o.rin)+'%<br>'+
    (o.bought?'她站到了另一把伞下面，没有再看我。':o.returned?'凛　「伞是两个人用的，知道了吗？」':o.close?'凛　「其实这样走，也不算很挤。」':'凛　「想吃点热的。今天还开着吧？」'),btn('finishRain','进餐厅','solid'))
 }
 function action(op){
  if(op==='startRain'&&mode==='ready'){mode='walking';el('weatherModal').innerHTML='';return}
  if(op==='cancelRain'&&mode==='ready'){cancel();return}
  if(op==='rainPause'){pause();return}
  if(op==='rainSkip'){finish(o.t>5?o:null);return}
  if(op==='finishRain'&&mode==='done')finish(o)
 }
 function key(e){
  if(e.repeat)return
  if(e.code==='Escape'){if(mode==='ready')cancel();else pause();return}
  if(e.code==='Enter'||e.code==='Space'){
   if(mode==='ready')action('startRain')
   else if(mode==='done')action('finishRain')
   else if(o.paused)pause()
   return
  }
  input.down(e)
 }
 function tick(dt,elapsed){
  if(o.paused||mode!=='walking'&&elapsed-prev<.071)return
  prev=elapsed
  if(mode==='walking'){
   if(!cut)run.tick(dt,+input.has('right')-+input.has('left'),+input.has('rin')-+input.has('me'))
   if(o.returned&&!spoken){spoken=true;music.speak('你是不是笨蛋啊？',.261)}
   if(o.bought&&!visited){visited=true;cut=.012}
   if(cut>0){cut+=dt;if(cut>=3.12)cut=0}
   if(o.done)done()
   for(let [id,v] of [['myCoat',o.self],['herCoat',o.rin]]){
    const g=el(id)
    g.style.width=v+'%';g.parentElement.nextElementSibling.innerText=round(v)+'%'
   }
   el('separation').innerText='淋湿程度　　间距 '+o.gap.toFixed(2)+' m'
   el('weatherHint').innerText=o.warn
   el('rainLine').innerText=o.said
   stick.setAttribute('aria-valuenow',round(o.tilt*100));stick.querySelector('i').style.left=(50+o.tilt*38.5)+'%'
   stick.querySelector('b').style.left=(50-o.wind*73)+'%'
   el('rainTrack').firstElementChild.style.width=o.t/o.length*100+'%'
  }
  view.draw(dt,elapsed,cut)
 }
 return {action,tick,key,up:input.up,blur(){if(!o.paused)pause();input.clear()},dispose(){
  for(const [k,f] of Object.entries(listeners))screen.removeEventListener(k,f)
  input.dispose();view.dispose()
 },get rain(){return o}}
}

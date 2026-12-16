import {life} from './life.js'
import {exercises,exercise,trainedEnough,answers,reactions} from './training.js'
import {gymTools} from './gymTools.js'
import {holds,holdButton} from './activityInput.js'
import {btn,icon} from './handset.js'
const {max,round,ceil}=Math
export function workout({s,screen,host,music,finish,cancel}){
 const stage=gymTools(host,s),b=life(s)
 let training,o,mode='',paused=false,talk,answer=null,lastHit=-1
 const el=k=>screen.querySelector('#'+k)
 const input=holds(screen,{Space:'push',KeyW:'push',ArrowUp:'push',ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right'},(k,down)=>{
  if(mode==='set'&&!paused)training.press(k,down)
 })
 const control=(id)=>{
  if(id==='bench')return holdButton('left','左稳','A')+holdButton('push','推起','空格','accelerate')+holdButton('right','右稳','D')
  if(id==='cycle'||id==='treadmill')return btn('effort:-1','−　降低','hold-key')+'<span id="effort"></span>'+btn('effort:1','+　增加','hold-key')
  return holdButton('push',(id==='pull'?'点击':'按住')+exercises[id][3],'空格','accelerate')
 }
 function menu(){
  mode='menu';paused=false;input.clear()
  training=exercise(s,'squat');o=training.state
  screen.innerHTML='<section class="fitness-card"><div class="dayline"><div><small>西部构内　/　第 '+(b.trainings+1)+' 次</small><h2>综合体育馆</h2></div>'+btn('cancelGym',icon('close'),'tin','返回手机')+'</div>'+
   '<p class="feedback">精力 '+round(s.energy)+'　疲劳 '+round(s.fatigue)+'　'+(s.energy<28||s.fatigue>52?'有点累。今天试试拉伸？':'选择一个项目，消耗当前时段。')+'</p>'+
   '<div class="action-grid">'+Object.entries(exercises).map(([key,[name,info,,,length]])=>btn('lift:'+key,'<strong>'+name+' <em>'+length+'s</em></strong><span>'+info+'</span>')).join('')+'</div>'+
   btn('quickSet','按平时强度训练　·　自动','wide')+'</section>'
 }
 function start(id){
  if(!exercises[id])return
  input.clear();training=exercise(s,id);o=training.state
  mode='ready';paused=false;lastHit=0
  screen.innerHTML='<div class="gym-hud"><div class="gym-readout"><div class="dayline"><div><small>西部构内　 /　 综合体育馆</small><h2>'+exercises[id][0]+'</h2></div>'+
    btn('gymPause',icon('pause'),'tin','暂停训练')+'</div><p>'+exercises[id][2]+'</p>'+
    '<div class="action-gauge"><b></b><i></i></div><strong id="repAdvice"></strong><div class="set-row"><span id="repNumber"></span><span id="repRemaining"></span></div><div class="set-track"><i></i></div><div id="lift-flash"></div></div>'+
    '<div class="gym-keys">'+control(id)+'</div></div><div id="gymModal"></div>'
  overlay('准备好了吗？',exercises[id][2],btn('trainNow','开始　'+o.duration+' 秒','solid')+btn('gymMenu','换个项目','wide'))
  hud()
 }
 function overlay(label,desc,buttons){
  el('gymModal').innerHTML='<section class="street-dialog"><h2>'+label+'</h2><p>'+desc+'</p><div>'+buttons+'</div></section>'
 }
 function clearOverlay(){el('gymModal').innerHTML=''}
 function pause(){
  if(mode!=='set')return
  paused=!paused;input.clear()
  if(paused)overlay('休息一下','计时已暂停。',btn('gymPause','继续','solid')+btn('gymMenu','换个项目','wide'))
  else clearOverlay()
 }
 function hud(){
  const goals=['treadmill','cycle'].includes(o.id),goal=goals?o.fraction:o.goal
  const area=screen.querySelector('.action-gauge b')
  area.style.left=100*max(0,goal-o.zone)+'%';area.style.width=200*o.zone+'%'
  screen.querySelector('.action-gauge i').style.left=100*o.point+'%'
  screen.querySelector('.set-track i').style.width=100*o.clock/o.duration+'%'
  el('repRemaining').textContent=max(0,ceil(o.duration-o.clock))+' 秒'
  el('repAdvice').textContent=o.status
  el('repNumber').textContent=goals?o.count+' 米':o.id==='stretch'?'稳定 '+o.count+' 秒':o.count+' 次　失误 '+o.miss
  el('lift-flash').textContent=o.flash
  if(goals)el('effort').textContent=o.gear+(o.id==='cycle'?' 挡':' 级')
  if(o.count!==lastHit){lastHit=o.count;if(!goals)music.note(66,.16,.091)}
 }
 function complete(){
  mode='done';input.clear()
  overlay(exercises[o.id][0]+' · 完成度 '+round(100*o.score)+'%',o.score>.88?'动作干净利落。':o.score>.5?'呼吸慢慢平稳下来了。':'还有点生疏。再试一次也可以。',btn('logSet','结束训练','solid')+btn('lift:'+o.id,'再试一组','wide'))
 }
 function result(){
  finish({answer,workout:o.id==='basic'?undefined:{id:o.id,count:o.count,score:o.score}})
 }
 function question(){
  if(!trainedEnough(s,true)){result();return}
  music.speak('你最近是不是有在健身？',.37)
  mode='talk';talk={reply:-1,duration:0}
  screen.innerHTML='<div class="gym-talk"><small>浅野 凛</small><h2>「你最近是不是有在健身？」</h2><div>'+answers.map((text,i)=>btn('flex:'+i,(i+1)+'　'+text,'wide')).join('')+'</div></div>'
 }
 function reply(i){
  if(!answers[i]||mode!=='talk')return
  music.speak(reactions[i],.333)
  mode='reply';answer=talk.reply=i;talk.duration=0
  screen.innerHTML='<div class="gym-talk"><small>浅野 凛</small><h2 id="herAnswer">「'+reactions[i]+'」</h2><div>'+btn('afterFlex','继续 '+icon('next'),'solid')+'</div></div>'
 }
 function action(op,v){
  if(op==='cancelGym'){if(mode==='menu')cancel();return}
  if(op==='lift'&&['menu','done'].includes(mode)){start(v);return}
  if(op==='quickSet'&&mode==='menu'){o={id:'basic'};question();return}
  if(op==='trainNow'&&mode==='ready'){mode='set';clearOverlay();return}
  if(op==='gymPause'){if(mode==='ready')menu();else pause();return}
  if(op==='gymMenu'){menu();return}
  if(op==='effort'&&mode==='set'&&!paused){training.adjust(+v);return}
  if(op==='logSet'&&mode==='done'){question();return}
  if(op==='flex')reply(+v)
  if(op==='afterFlex'&&mode==='reply')result()
 }
 function key(e){
  if(e.repeat)return
  if(e.code==='Escape'){
   if(mode==='menu')cancel()
   else if(mode==='ready')menu()
   else if(mode==='set')pause()
   else if(mode==='done')question()
   return
  }
  if(e.code==='Enter'||mode==='ready'&&e.code==='Space'){
   if(mode==='ready')action('trainNow')
   else if(paused)pause()
   else if(mode==='done')question()
   else if(mode==='reply')result()
   return
  }
  if(mode==='talk'&&/^Digit[1-4]$/.test(e.code)){reply(+e.code.slice(-1)-1);return}
  if(mode!=='set'||paused)return
  if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))training.adjust(['KeyA','ArrowLeft'].includes(e.code)?-1:1)
  input.down(e)
 }
 let last=-1
 function tick(dt,time){
  if(paused)return
  if(mode==='set'){
   training.tick(dt,{push:input.has('push'),left:input.has('left'),right:input.has('right')})
   hud();if(o.done)complete()
  }else if(mode==='reply'){
   talk.duration+=dt
   if(talk.reply===3&&talk.duration>2.171)el('herAnswer').textContent='她一声没吭，转身走了。'
  }else if(time-last<.055)return
  last=time
  stage.draw(dt,time,o,talk)
 }
 menu()
 return {action,tick,key,up:input.up,blur(){if(mode==='set'&&!paused)pause();input.clear()},
  dispose(){mode='';input.dispose();stage.dispose()},get event(){return mode},get set(){return o},get stageView(){return stage}}
}

import * as T from './term.js'
import {phone,btn,icon,safe,name,date,watch} from './handset.js'
import {cinema} from './cinema.js'
import {pinPlace,storyClock,companion,spotAction,point,siteNames,intro,firstMeet} from './campusStory.js'
import {stride} from './stride.js'
import {soundscape} from './wednesdaySound.js'
import {mobile} from './platform.js'
const {dayInfo,eventAt,dates,chapter,options,slots}=T
const key='yoshida.wednesday.1'
const copy=a=>JSON.parse(JSON.stringify(a))
const voiced=(s,f)=>({...f,k:0,d:s.d,p:s.p})
const contacts=['在忙什么？','一起加油','吃饭了吗？','今天跑步吗？','晚安']
const stats={know:'理解',solve:'解题',fit:'体能',energy:'精力',stress:'压力',fatigue:'疲劳'}
const phase=['一','二','三','四','五']
const enough=s=>s&&s.version===1&&Number.isInteger(s.d)&&s.d>=0&&s.d<=122&&Number.isInteger(s.p)&&s.p>=0&&s.p<4&&Array.isArray(s.messages)&&Array.isArray(s.log)
const milestones=['第一张招募纸','初次见面','五月的第一场大雨','期中考试','学習室24 的灯','三周的约定','最后一次例跑','期末考试','暑假']
function changes(before,s){
 return Object.keys(stats).map(id=>{
  const change=Math.round(s[id])-Math.round(before[id])
  return !change?'':stats[id]+(change>0?' +':' ')+change
 }).filter(Boolean).join('　')
}
export function semester(host){
 let disk={}
 try{disk=JSON.parse(localStorage.getItem(key))||{}}catch{}
 let s=enough(disk.game)?disk.game:T.firstTerm()
 const info={avatar:'',draft:'',invite:false,tab:'day',sheet:0,feedback:'',at:null,
   records:Array.isArray(disk.records)?disk.records:[],album:Array.isArray(disk.album)?disk.album:[],
   endings:Array.isArray(disk.endings)?disk.endings:[],slotsFull:false}
 const screen=document.createElement('div'),fab=document.createElement('button')
 screen.id='wednesday';screen.hidden=true;document.body.appendChild(screen)
 fab.id='semesterBtn';fab.type='button';fab.setAttribute('aria-label','手机与第一学期 P')
 document.querySelector('#foot').appendChild(fab)
 const theatre=cinema(host),music=soundscape(disk.muted)
 let begun=!!disk.begun&&enough(disk.game),active=false,stage='',movie=null,runner=null,replay=false,
   elapsed=0,previous=0,examAnswers=[],readAt=null,timeout=0,letter=0,tipTimer=0,nowChapter=-1,near=null,notifyOnClose=false
 let lastIcon='',lastFrame=0,snapshot='',quietTime=0,chapterClock=0,pausedAt=0,bgPaused=false
 const cover={cover:true,place:'bank',pair:true,d:2,p:1,title:'开学'}
 info.avatar=theatre.avatar()
 function save(){
  try{
   localStorage.setItem(key,JSON.stringify({game:s,begun,records:info.records,endings:info.endings,album:info.album,muted:music.muted}))
   info.slotsFull=false
  }catch{
   if(!info.slotsFull)tip('本浏览器存储不足，进度只能留在当前页面。')
   info.slotsFull=true
  }
  iconUpdate()
 }
 function iconUpdate(){
  const unread=active?s.unread:0,empty=active&&s.d>=dates.empty&&!s.finished
  const e=active?eventAt(s):'',label=active?date(s.d)+'　'+slots[s.p]:'第一学期'
  const stamp=label+'|'+unread+'|'+e+'|'+active+'|'+s.finished
  if(lastIcon===stamp)return
  lastIcon=stamp
  const hint=!active?'每周三，鸭川见':s.finished?'手记 · '+T.finales[s.ending]:empty?'手机':e?name(e):'安排时间'
  fab.innerHTML=icon('phone')+'<span>'+safe(label)+'<b>'+safe(hint)+'</b></span><kbd>P</kbd>'+(unread?'<i>'+Math.min(99,unread)+'</i>':'')
  fab.classList.toggle('due',!!e)
  document.body.classList.toggle('onTerm',active)
  document.body.classList.toggle('freeDay',!!empty)
 }
 function tip(label){
  let box=screen.querySelector('.flash')
  if(!box){box=document.createElement('div');box.className='flash';screen.appendChild(box)}
  box.textContent=label;clearTimeout(tipTimer);tipTimer=setTimeout(()=>box.remove(),3050)
 }
 function record(label){
  const last=info.records.at(-1)
  if(last&&last.label===label&&last.d===s.d&&last.state.p===s.p)return
  const state=copy({...s,film:null})
  info.records.push({d:s.d,label,state})
  if(info.records.length>14)info.records.splice(1,1)
 }
 function checkpoint(){
  const e=eventAt(s)
  const keys={board:0,mid:3,night:4,pledge:5,five:6,final:7,rain:2}
  let index=keys[e]
  if(e==='wed'&&!s.met)index=1
  if(s.d===dates.empty&&s.p===0&&!s.finished&&!s.replyStep)index=8
  if(index!==undefined)record(milestones[index])
 }
 function remember(f){
  if(!f||f.brief)return
  const item={...f,k:0,talk:false},ix=info.album.findIndex(v=>v.title===f.title&&v.d===f.d)
  if(ix>=0)info.album[ix]=item
  else info.album.push(item)
  if(info.album.length>52)info.album.splice(1,1)
 }
 function block(k){
  if(!stage)host.lock()
  stage=k;screen.hidden=false;screen.dataset.step=k
  previous=0;frameRequest()
  document.body.classList.add('inTerm')
 }
 function frameRequest(){lastFrame=0}
 function leave(){
  if(!stage)return
  theatre.leave();music.mood('');stage='';runner=movie=null;screen.hidden=true;screen.innerHTML=''
  document.body.classList.remove('inTerm');host.release(active?storyClock(s):null)
  info.at=null;info.invite=false;replay=false;iconUpdate()
  if(notifyOnClose){host.notify('浅野凛发来了消息');notifyOnClose=false}
 }
 function go(place,walk=true){
  host.campus()
  if(!['home','bank','sunset'].includes(place)){
   s.place=place;host.warp(...point(place,host.world()))
  }
  if(walk){save();leave()}
 }
 function front(){
  if(host.busy())return
  active=false;movie=cover;runner=null;replay=false;theatre.hide()
  block('front');music.mood('');elapsed=0
  const cur=begun?date(s.d)+' · '+(s.finished?'已读完':slots[s.p]):'四月六日　/　月曜日'
  const goOn=begun?(s.finished?'查看手记':'继续学期'):'开始新学期'
  screen.innerHTML='<section class="cover"><div class="cover-in"><div class="brand"><i></i> 京都大学模拟器 <span>YOSHIDA</span></div>'+
   '<div class="title-type"><small>第 一 学 期</small><h1>每周三，<br><em>鸭川</em>见</h1><div class="pencil"></div><p>水曜日、鴨川で。</p></div>'+
   '<div class="cover-actions">'+btn(begun?'resume':'start','<span><b>'+goOn+'</b><small>'+cur+'</small></span>'+icon('next'),'begin')+
   '<div class="quick-start">'+btn('freeWalk','自由漫步')+btn('library','附属图书馆')+(begun?btn('again','新学期'):'')+'</div></div></div>'+
   '<div class="filmcredit"><i></i> 京都　出町柳　<span>第一学期　04 — 08</span></div></section>'
  screen.querySelector('[data-w="freeWalk"]').id='freeWalk'
  iconUpdate()
 }
 function resume(){
  active=true
  if(s.film){play(s.film);return}
  go(s.place||'board',false)
  if(s.finished)open('book')
  else if(s.d>=dates.empty)leave()
  else open('day')
 }
 function start(){
  active=begun=true;s=T.firstTerm()
  info.draft='';info.invite=false;info.feedback='';info.at=null;info.records=[]
  checkpoint()
  go('board',false);play(voiced(s,intro))
 }
 function keepReply(){
  const input=screen.querySelector('#rinMessage input')
  if(input)info.draft=input.value
 }
 function open(tab='day',preserve=false){
  if(!active){front();return}
  const old=stage==='phone'&&screen.querySelector('.handset-body')
  const scroll=preserve&&old?old.scrollTop:0
  const field=screen.querySelector('#rinMessage input'),focus=preserve&&field&&document.activeElement===field
  if(stage==='phone')keepReply()
  if(tab!==info.tab)info.invite=false
  info.tab=tab;info.mute=music.muted
  if(tab==='chat'){T.revealRain(s);s.unread=0;notifyOnClose=false}
  block('phone');music.mood('');theatre.leave();save()
  screen.innerHTML=phone(s,info)
  if(scroll)screen.querySelector('.handset-body').scrollTop=scroll
  const thread=screen.querySelector('#rinThread')
  if(thread)thread.scrollTop=thread.scrollHeight
  if(focus)screen.querySelector('#rinMessage input')?.focus({preventScroll:true})
  if(tab==='day')info.at=null
 }
 function confirm(head,body,action,text,back='day'){
  block('confirm')
  screen.innerHTML='<div class="paper-dialog"><h2>'+safe(head)+'</h2><p>'+safe(body)+'</p><div class="twin">'+btn(back,'先等等','wide')+btn(action,text,'solid')+'</div></div>'
 }
 function board(){
  active=true;go('board',false);T.pinNotice(s);save();block('notice')
  const frame={place:'board',p:0,k:0,d:0,title:'招募纸'}
  movie=frame;elapsed=0
  screen.innerHTML='<article class="postcard"><i class="redpin"></i><small>吉田校区　·　学生公告栏</small><h2>想找一个跑伴。</h2><p>寻找一名能够陪我坚持跑步的同学。</p><p>每周三下午，<u>鸭川集合。</u></p><p>作为交换，我可以教你微积分。</p><p class="signed">大一　浅野 凛</p>'+btn('chat','打开手机　联系她'+icon('send'),'solid')+btn('leave','稍后联系','trace')+'</article>'
 }
 function exam(){
  const end=eventAt(s)==='final'
  if(!end&&eventAt(s)!=='mid')return
  go('hall',false);block('exam')
  let j=examAnswers.length,item=T.tests[+end][j]
  if(!item){commit(()=>T.exam(s,examAnswers));examAnswers=[];return}
  const [q,choices]=item
  screen.innerHTML='<article class="paper-dialog test"><small>微积分　·　'+(end?'期末':'期中')+'考试　　 '+(j+1)+' / 3</small><h2>'+q+'</h2>'+
    choices.map((v,i)=>btn('answer:'+i,'<b>'+('ABC'[i])+'</b>'+v,'option')).join('')+
    '<p>每道小题占 3 分。其余成绩取决于准备过程和临场状态。</p>'+btn('day','稍后再答','trace')+'</article>'
 }
 function showScene(){
  if(!movie)return
  const {k,lines,shots,d,p,emotional}=movie
  const split=(lines[k]||'').split('|')
  const place=shots?.[k]||movie.place
  const who=split.length>1?split[0]:'',body=split.at(-1)
  movie.who=who;movie.talk=!!who;elapsed=0;letter=0
  const rain=place==='rain'||movie.rainy
  music.mood(rain?'rain':movie.opening?'intro':place,d)
  const from=movie.opening?'序章':movie.end?'终章':'第'+phase[chapter({d})]+'章'
  const card=movie.opening&&k===3?'<div class="score-paper"><b>微分積分学　小テスト</b><em>38<small> / 100</small></em><i>lim　 f(x)　=　?</i></div>':''
  const line=(who==='凛'?'浅野 凛':who)
  screen.innerHTML='<div class="take '+(rain?'rain':'')+'">'+
    '<div class="cinema-top"><div><small>'+from+'　 /　'+date(d)+'</small><b>'+safe(movie.title)+'</b></div>'+
    '<div class="roll">'+btn('auto',s.autoplay?'自动中':'自动','filmkey')+btn('skip',icon('skip')+' 跳过','filmkey')+'</div></div>'+
    card+'<div class="captions" data-w="next"><p class="scene-site">'+icon('pin')+safe(siteNames[place]||'吉田校区')+'</p>'+
    '<div class="scriptline">'+(line?'<strong>'+line+'</strong>':'')+'<span id="sentence">'+safe(body)+'</span></div>'+
    '<div class="cinema-meta"><span>'+(k===lines.length-1?safe(movie.delta):'')+'</span>'+btn('next',(k===lines.length-1?'继续':'下一句')+icon('next'),'filmkey')+'</div></div></div>'
  frameRequest()
 }
 function play(f,again=false){
  if(!f?.lines?.length){open('day');return}
  if(!again&&!f.meet&&!f.opening&&!f.end&&f.place!=='bank'&&f.place!=='home')go(f.place,false)
  if(again||f.end||f.opening)host.campus()
  runner=null;movie=copy(f);replay=again
  if(!again){s.film=movie;save()}
  block('movie');showScene()
 }
 function next(skip=false){
  if(stage!=='movie')return
  if(!skip&&movie.k<movie.lines.length-1){
    movie.k++;showScene();if(!replay)save();return
  }
  const m=movie;movie=null
  if(replay){replay=false;open('book');return}
  s.film=null;remember(m);save()
  if(m.end){ending();return}
  if(m.meet){run(false);return}
  if(m.opening){go('board');host.notify(mobile?'点「读招募纸」查看公告':'按 E 读招募纸，按 P 打开手机');return}
  if(m.brief)info.feedback=m.delta||''
  if(s.d>=dates.empty&&!s.finished&&s.p===0){leave();return}
  open('day')
 }
 function ending(){
  music.mood('sunset');block('ending')
  screen.innerHTML='<article class="finish-card"><small>京 都 大 学　 /　第一学期　终</small><h1>'+T.finales[s.ending]+'</h1>'+
    '<p>期末 '+s.final+' 分　·　一起跑步 '+s.runs+' 次　·　课余见面 '+s.dates+' 次</p>'+
    '<div class="twin">'+btn('book','回看这一学期','solid')+btn('leave','回到校园','wide')+'</div></article>'
 }
 function commit(doWork){
  const before={...s},f=doWork()
  if(!f)return
  info.feedback='';info.invite=false
  if(eventAt(s)==='rain')T.revealRain(s)
  if(s.finished&&!info.endings.includes(s.ending))info.endings.push(s.ending)
  checkpoint()
  const m=voiced(before,f)
  m.delta=changes(before,s)
  if(before.d===dates.cancel&&before.p===1)m.evening=true
  if(s.d===dates.empty&&s.p===0)s.unread=0
  save();play(m)
 }
 function fast(n){
  if(eventAt(s)||s.finished)return
  const before={...s},count=T.fast(s,n)
  if(!count)return
  checkpoint();T.revealRain(s)
  if(s.d===dates.empty){
   s.unread=0;info.feedback='';save()
   go('tree')
   return
  }
  if(s.unread>before.unread)music.ring()
  const change=changes(before,s)
  info.feedback='按「'+T.plans[s.plan][0]+'」安排了 '+count+' 个时段。'+(change?' '+change:'')
  save();open('day')
 }
 function run(tour){
  runner=stride(s,{tour});movie={place:'bank',run:true,pair:true,title:tour?'散步':'配速',d:s.d,k:0}
  music.mood('bank',s.d);elapsed=0
  block('runner');screen.innerHTML=runner.html()
 }
 function holdStride(down){
  if(!runner)return
  runner.pace.held=!!down
  screen.querySelector('.stride-hold')?.classList.toggle('pressed',!!down)
 }
 function stopRun(score){
  if(!runner)return
  runner=null
  commit(()=>T.runWith(s,score))
 }
 function pauseRun(){
  if(!runner)return
  holdStride(false)
  const p=runner.pace;p.paused=!p.paused
  const b=screen.querySelector('[data-w="pauseRun"]')
  b.innerHTML=icon(p.paused?'play':'pause')
  b.setAttribute('aria-label',p.paused?'继续':'暂停')
  screen.querySelector('#runCaption').textContent=p.paused?'已暂停':''
  music.mood(p.paused?'':'bank')
 }
 function reply(){
  clearTimeout(timeout)
  if(!s.pending)return
  timeout=setTimeout(()=>{
   if(T.receive(s)){
    if(stage==='phone'&&info.tab==='chat'){
     s.unread=0;open('chat',true)
    }else if(stage==='phone'){open(info.tab,true);tip('凛回复了你的消息')}
    else if(!stage)host.notify('浅野凛　'+s.messages.at(-1).body)
    else notifyOnClose=true
    save();music.ring()
   }else if(s.pending)reply()
  },Math.max(5,s.pending.at-Date.now()+10))
 }
 function confide(i){
  if(s.finished||s.d<dates.empty||s.replyStep!==i)return
  const response=T.finalChat(s,i)
  info.draft='';s.unread=0
  if(response){commit(()=>response);return}
  music.ring();open('chat')
 }
 function send(body){
  if(!body.trim()||s.pending)return
  const input=screen.querySelector('#rinMessage input')
  if(input)input.value=''
  info.draft=''
  const text=body.replace(/[，。？!！,.?\s]/g,'')
  if(s.d>=dates.empty&&!s.finished&&[/今天.*有空|有空吗|想见你|见面吗/,/我知道|知道了/,/也没有|没有|不想问题/,/想见你|喜欢你|因为是你/][s.replyStep]?.test(text)){
   confide(s.replyStep);return
  }
  if(!T.chat(s,body))return
  music.ring(true);open('chat',true);reply()
 }
 function choose(id){
  if(!T.choices(s).includes(id))return
  if(id==='run'){
   if(!s.met){play(voiced(s,firstMeet));return}
   run(false);return
  }
  if(id==='miss'){
   confirm('不去赴约？','如果来不了，提前说一声，她就不用一直在原地等了。','miss','还是不去')
   return
  }
  commit(()=>T.arrange(s,id))
 }
 function setSound(){
  music.toggle();save()
  if(stage==='phone')open(info.tab,true)
 }
 function action(code){
  if(!code)return
  music.unlock()
  const [op,value]=code.split(':')
  if(['day','book','plans','chat','stat','places','sheet','records'].includes(op)){
   if(op==='sheet')info.sheet=+value
   open(op);return
  }
  switch(op){
   case 'leave':leave();return
   case 'resume':resume();return
   case 'start':start();return
   case 'again':confirm('重新过这个春天？','会重置你的当前日程和书签。已经收录的片段和结局会留下。','start','新学期','title');return
   case 'title':front();return
   case 'sound':setSound();return
   case 'freeWalk':
   case 'library':active=false;host.campus();if(op==='library')host.warp(...point('library',host.world()));leave();return
   case 'skip':next(true);return
   case 'next':next();return
   case 'auto':{
    s.autoplay=!s.autoplay;save()
    screen.querySelector('[data-w=auto]').textContent=s.autoplay?'自动中':'自动'
    return
   }
   case 'readBoard':board();return
   case 'reach':T.reachOut(s);music.ring();s.unread=0;open('chat');return
   case 'invite':info.invite=!info.invite;open('chat');return
   case 'ask':{
    const ok=T.ask(s,value)
    info.invite=false;music.ring();open('chat')
    if(ok)tip('已写进日程 · '+date(s.invite.d)+slots[s.invite.p])
    return
   }
   case 'say':send(contacts[+value]);return
   case 'last':confide(+value);return
   case 'endCheck':confirm('把这个夏天写进手记？','今天剩下的时间留给自己。第一学期会在这里结束。','end','写下结尾');return
   case 'end':commit(()=>T.finish(s,false));return
   case 'go':go(value);return
   case 'do':commit(()=>T.activity(s,value));return
   case 'choose':choose(value);return
   case 'miss':commit(()=>T.arrange(s,'miss'));return
   case 'fast':fast();return
   case 'untilMorning':fast(1);return
   case 'plan':if(T.plans[value]){s.plan=value;save();open('plans',true)}return
   case 'exam':examAnswers=[];exam();return
   case 'answer':if(stage==='exam'){examAnswers.push(+value);exam()}return
   case 'river':run(true);return
   case 'endWalk':runner=null;open('places');return
   case 'pauseRun':pauseRun();return
   case 'autoRun':if(runner)stopRun(.577);return
   case 'replay':if(info.album[+value])play({...info.album[+value],k:0},true);return
   case 'saveCheck':confirm('回到 '+dayInfo(info.records[+value].d).date+'？','手机里的聊天记录和日程也会一起回到那一天。','restore:'+value,'读档','records');return
   case 'restore':{
    const data=info.records[+value]
    if(!data||!enough(data.state))return
    s=copy(data.state);s.film=null
    info.invite=false;info.feedback=info.draft='';info.at=null
    clearTimeout(timeout);reply()
    save();resume();return
   }
  }
 }
 function keydown(e){
  if(e.altKey||e.metaKey||e.ctrlKey)return !!stage
  if(!stage){
   if(e.code==='KeyP'&&!e.repeat&&!host.busy()){open();return true}
   return false
  }
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){
   if(e.code==='Escape')e.target.blur()
   return true
  }
  if(e.code==='Tab')return true
  if(e.code==='Enter'&&e.target.tagName==='BUTTON'&&document.activeElement===e.target)return true
  if(['Space','Enter','ArrowDown','ArrowLeft','ArrowRight','ArrowUp','Escape','KeyP'].includes(e.code))e.preventDefault()
  if(e.repeat)return true
  music.unlock()
  const yes=e.code==='Space'||e.code==='KeyE'||e.code==='Enter',exit=e.code==='Escape'
  if(stage==='front'){
   if(yes)action(begun?'resume':'start')
   if(exit)action('freeWalk')
   if(e.code==='KeyP')action(begun?'resume':'start')
   if(['KeyM','KeyC','Digit1','Digit2','Digit3'].includes(e.code)){action('freeWalk');host.press(e.code)}
  }else if(stage==='movie'){
   if(yes||exit||e.code==='ArrowRight')next(exit)
  }else if(stage==='runner'){
   if(exit){if(runner.pace.tour)action('endWalk');else pauseRun()}
   else if(yes||e.code==='KeyW')holdStride(true)
  }else if(stage==='notice'&&yes)open('chat')
  else if(stage==='ending'&&(yes||exit))open('book')
  else if(exit||e.code==='KeyP'){
   if(stage==='confirm'){
    const back=screen.querySelector('.wide')?.dataset.w
    action(back||'day')
   }else if(stage==='exam'||stage==='phone'&&['places','plans','sheet','records'].includes(info.tab))open('day')
   else leave()
  }
  return true
 }
 screen.addEventListener('submit',e=>{
  e.preventDefault()
  if(e.target.id==='rinMessage')send(e.target.elements.message.value)
 })
 screen.addEventListener('input',e=>{if(e.target.name==='message')info.draft=e.target.value})
 screen.addEventListener('change',e=>{
  const id=e.target.dataset.period
  if(id!==undefined&&options[e.target.value]){s.custom[+id]=e.target.value;save()}
 })
 screen.addEventListener('click',e=>{
  const node=e.target.closest('[data-w]')
  if(node&&node.dataset.w!=='stride'){node.blur?.();action(node.dataset.w)}
  else if(!node&&stage==='movie')next()
 })
 screen.addEventListener('pointerdown',e=>{
  if(e.target.closest('[data-w="stride"]')){
   e.preventDefault();screen.setPointerCapture(e.pointerId);holdStride(true)
  }
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(type,()=>holdStride(false))
 window.addEventListener('keyup',e=>{if(['Space','KeyW','Enter','KeyE'].includes(e.code))holdStride(false)})
 window.addEventListener('blur',()=>holdStride(false))
 document.addEventListener('visibilitychange',()=>{
  previous=0;frameRequest()
  if(document.hidden&&runner&&!runner.pace.paused)pauseRun()
 })
 fab.addEventListener('click',()=>{fab.blur();if(!host.busy())open()})
 function frame(now){
  const rate=runner?mobile?30:50:stage==='front'?(document.hasFocus()?24:10):mobile?24:30
  if(now-lastFrame<1000/rate-.77||!stage)return
  if(stage==='phone'||stage==='confirm'||stage==='exam'||stage==='ending'||runner?.pace.paused)return
  let dt=Math.min(.082,Math.max(.001,(now-(previous||now-16))*.001))
  lastFrame=previous=now;elapsed+=dt
  music.tick(dt,s.d)
  if(runner){
   const score=runner.tick(dt,screen)
   if(score!==undefined){stopRun(score);return}
  }
  if(!movie)return
  if(stage==='movie'){
   const phrase=movie.lines[movie.k]
   movie.talk=elapsed<Math.min(6.268,.124*phrase.length+.27)
   if(s.autoplay&&elapsed>Math.min(8.9,Math.max(2.951,1.7+phrase.length*.131))){next();return}
  }
  theatre.frame(dt,movie,elapsed,runner?.pace)
 }
 function interact(id){
  if(!active||!spotAction[id])return false
  if(id==='signup'&&!s.notice){board();return true}
  if(id==='rin'&&!eventAt(s)){
   const place=companion(s)
   if(place&&place!=='bank')play(voiced(s,{place,pair:true,brief:true,title:'碰巧遇到你',lines:[
    place==='books'?'凛|我占了个靠窗的位置。想看一会儿书吗？':'凛|刚才差点给你发消息。你也来吃饭？',
    s.trust>21?'凛|下一次见面，能不能聊点数学以外的事？':'凛|周三见。你这次可别忘带水。']}))
   else open('chat')
   return true
  }
  if(id==='signup'&&s.notice===1){open('chat');return true}
  if(id==='library'){open('places');return true}
  info.at=id
  if(eventAt(s)||s.finished||id==='rin')open(s.finished?'book':'day')
  else if(id==='media'&&T.inviteOK(s)){open('chat');info.invite=true;open('chat')}
  else{
   let k=spotAction[id]
   if(!T.available(s).includes(k))k=T.available(s).includes('read')?'read':'sleep'
   confirm(name(k)+'？',options[k][2]+'，会消耗当前时段。','do:'+k,'开始','leave')
  }
  return true
 }
 function roam(dt,P,enabled){
  const live=enabled&&active
  near=theatre.roam(live?s:null,dt,P,live)
  return near
 }
 function goal(){
  if(!active||s.finished||s.d>=dates.empty)return ''
  let e=eventAt(s)
  if(e==='invite')return {dinner:'dining',film:'media',team:'desk2'}[s.invite.id]
  return pinPlace[e]
 }
 function storyPrompt(){
  if(!active||s.finished||s.d>=dates.empty)return ''
  const e=eventAt(s)
  return e?name(e):'打开手机安排今天'
 }
 reply()
 return {front,open,blocked:()=>!!stage,frame,keydown,interact,go,action,roam,goal,storyPrompt,hold:theatre.hold,
   get time(){return active?storyClock(s):null},get active(){return active},get menu(){return stage},
   get august(){return active&&!s.finished&&s.d>=dates.empty},get nearby(){return near},
   get state(){return s},get movie(){return movie},get info(){return info},get runner(){return runner}}
}

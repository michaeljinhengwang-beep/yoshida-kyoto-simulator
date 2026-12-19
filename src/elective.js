import {makeSession,yearKey} from './yearUI.js'
import {namesById as gallery,albums,varsity} from './campusRoster.js'
import {playCut,stopCut} from './electiveStudyAudio.js'
import {street} from './electiveScene.js'
import {mobile} from './platform.js'
import {date,week,stampTime as hm,entry,traits,names,tasks,audiences,scopes,sources,outcome,startWeek,note,passTime,morning,takeaway} from './electiveWeek.js'
import {initStudy,studyView,studyAction,studyDay,classesAt,studyReport} from './electiveStudy.js'
import {initPeople,peopleView,peopleAction,peopleTick,appointments,bond,tell,socialReport,unread,cast,portrait} from './electivePeople.js'

const store='yoshida.electives.1'
const join=(o,f)=>Object.keys(o).map(f).join('')
const btn=(key,html,style='')=>'<button type="button" data-e="'+key+'" class="'+style+'"'+(key==='walk'?' id="freeWalk"':'')+'>'+html+'</button>'
const lead=(eyebrow,title,desc='')=>'<div class="el-lead"><small>'+eyebrow+'</small><h2>'+title+'</h2>'+(desc?'<p>'+desc+'</p>':'')+'</div>'
const row=(code,title,detail,style='')=>btn(code,'<span><strong>'+title+'</strong><small>'+detail+'</small></span><i>›</i>','el-row '+style)
const bar=(...entries)=>'<div class="el-bar">'+entries.join('')+'</div>'
const quote=(id,line)=>'<div class="el-speech"><div>'+portrait(id)+'</div><div><small>'+cast[id].name+'</small><b>「'+line+'」</b></div></div>'
const heading={today:'今日',learn:'课表',people:'消息',field:'空一节',life:'生活'}
const icons={today:'M3 5H21V21H3Z M3 10H21 M8 3V7 M16 3V7 M8 14H10 M14 14H16 M8 17H10',learn:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',people:'M4 4H20Q22 4 22 7V15Q22 18 19 18H11L6 22V18H4Q2 18 2 15V7Q2 4 4 4Z M7 9H17 M7 13H14',field:'M2 5L9 3L15 6L22 4V19L15 21L9 18L2 20Z M9 3V18M15 6V21',life:'M2 11L12 3L22 11 M5 9V21H19V9 M10 21V14H14V21',phone:'M7 2H17Q19 2 19 4V20Q19 22 17 22H7Q5 22 5 20V4Q5 2 7 2Z M11 18H13',shot:'M2 7H7L9 4H15L17 7H22V20H2Z M16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13'}
const icon=id=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[id]+'"/></svg>'
const badge=n=>n?'<b class="el-count">'+n+'</b>':''
const direct={lock:'lock',court:'court',corridor:'corridor',room:'room',entry:'room',junior:'junior'}
const quick=[['lock'],['court','corridor'],['entry','room'],['clock','vending','plate'],[],['junior'],['cafe','gym','room','tree','office'],['cafe']]
const quality=['路标没入镜','看得见名字，转角被裁掉了','主体清晰，试着让出一边','路标和转角都在画面里']
const labels=['成长环境','日常穿搭','入学专业','生活费','第一印象']
const keys=Object.keys(entry)
const actions={
 lunch:['和葵拼桌','她把背包从椅子上拿下来，隔壁桌也跟着腾了一个位子。','cafe',40,{money:-330,hunger:-52,mind:6,talk:2,energy:12}],
 meal:['一个人的午餐','窗户上有只用指尖画出来的小猫。','cafe',25,{money:-260,hunger:-55,mind:3,energy:14}],
 shift:['替食堂收一班餐盘','把最后一叠餐盘擦干。阿姨给你打包了一份饭团。','cafe',90,{money:1340,hunger:-20,fatigue:14,energy:-20,discipline:2}],
 rest:['在大樟树下歇会儿','长椅的另一端传来翻书的声音。','tree',30,{energy:23,mind:5,fatigue:-18}],
 book:['整理实地笔记','把路线图摊在桌上，用另一种颜色标出不确定的地方。','room',50,{academic:3,creative:1,energy:-7}],
 gym:['基础力量训练','完成三组推举，换人前把器材归回原位。','gym',45,{energy:-16,fitness:4,fatigue:13,discipline:1}]
}
function read(){
 try{
  const a=JSON.parse(localStorage.getItem(store))
  return a?.version===1&&a.player&&a.people&&a.study&&a.d>=0&&a.d<=7&&tasks[a.step]?a:null
 }catch{return null}
}
export function elective(host){
 const area=street(host),map=area.set
 const isPortrait=p=>['lock','album','create','yStory','yReply','yFace'].includes(p)
 let model='mio',kit=false,dragID=null,lastX=0
 const layer=document.createElement('div')
 layer.id='elective'
 layer.innerHTML='<div id="el-world" hidden></div><div id="el-sheet" hidden></div><div id="el-flash" role="status" hidden></div>'
 document.body.append(layer)
 const [world,sheet,flash]=layer.children
 let s=read(),active=false,page='',nearby=null,lens='',msgTimer,beforeProfile,muted=false
 let creation={origin:1,major:0,fund:1,look:0,nature:0}
 const ui={}
 const ctx={btn,close,save,ui,tip,done,refresh,go,visit,bond:(id,k,n)=>bond(s,id,k,n),finishCourse}
 const calendar=makeSession(host,area,sheet,{...ctx,icon,bell,front,week:()=>s?.year?read():s,
  getState:()=>s,getPage:()=>page,
  showAlbum(){kit=false;model='new'+s.player.look;go('album')},
  enter(next){
   if(!active)beforeProfile=host.profile()
   if(active)save()
   area.hide();clearTransient();s=next;active=true
   host.campus();host.dress(s.player.look)
  }})
 const dayText=()=>date(s.d)+'　'+hm(s.time)+'　'+(s.rain?'小雨':'晴')
 function tip(str){flash.textContent=str;flash.hidden=false;clearTimeout(msgTimer);msgTimer=setTimeout(()=>flash.hidden=true,3250)}
 function save(){
  if(!active)return
  if(host.region()===0&&!host.busy()){
   const p=host.position(),v=host.view().rotation
   s.last=[p.x,p.z,-v.y,v.x,p.y]
  }
  try{localStorage.setItem(s.year?yearKey:store,JSON.stringify(s))}
  catch{if(!muted){muted=true;tip('浏览器无法保存进度，请保留本页。')}}
 }
 function clearTransient(){for(const k of Object.keys(ui))delete ui[k]}
 function visit(dest){
  const key=dest==='hall'?'room':dest
  const at=map.shots[key]?.from||map.points[key]||({room:[-4.04,-81.09,-.058,.017,.719],lock:[26.476,-73.045,-.058,-.08]})[key]
  if(!at)return false
  host.campus();host.warp(...at);return true
 }
 function start(resume){
  if(!active)beforeProfile=host.profile()
  if(!resume){s=startWeek(creation);initStudy(s);initPeople(s);note(s,'导航说已经到了。玻璃门却推不开。')}
  clearTransient();active=true;host.campus();host.dress(s.player.look)
  if(resume&&s.last)host.warp(...s.last)
  else visit('lock')
  close()
  tip(resume?tasks[s.step]:(mobile?'左手移动，右手滑动视角。点下方交谈。':'WASD 走动　拖动看四周　E 交谈　P 手机'))
 }
 function front(){
  if(active){save();area.hide();active=false;host.dress(beforeProfile)}
  clearTransient();lens='';nearby=null
  host.campus();if(host.position().x< -3900)visit('gate')
  s=read();go('cover')
 }
 function go(id){
  if(page!==id)stopCut()
  if((page==='yStage'||page==='yMovie')&&id!==page)calendar.leaveRoom()
  if(!page)host.lock()
  if(isPortrait(page)&&page!==id)area.album.release()
  if(id[0]==='y'&&isPortrait(id))area.album.pose(...calendar.portraitState(id,s))
  else if(isPortrait(id))area.album.pose(id==='lock'?'mio':id==='create'?'new'+creation.look:(kit?'kit/':'')+model,id==='lock')
  flash.hidden=true
  document.body.classList.remove('el-lens');lens='';page=id;nearby=null;world.hidden=true
  document.body.classList.add('el-modal')
  sheet.hidden=false;refresh()
 }
 function close(){
  if(isPortrait(page))area.album.release()
  if(page==='yStage'||page==='yMovie')calendar.leaveRoom()
  stopCut()
  page='';sheet.hidden=true;sheet.innerHTML='';flash.hidden=true
  document.body.classList.remove('el-modal')
  document.body.classList.toggle('el-active',active)
  world.hidden=!active
  if(active){hud();save()}
  host.release(active?s.time:null)
 }
 function cover(){
  return '<section class="el-cover"><div class="el-title"><div class="el-imprint"><span>京</span> KYOTO UNIVERSITY SIMULATOR</div>'+
   '<div class="el-book"><small>京 都 大 学 模 拟 器</small><h1>自由选修</h1><div class="el-edition"><i></i>第一学年　 /　四月 — 来春</div><p>四月，你们选了同一门课。<br>一年后，谁还会跟你坐在一起？</p></div>'+
   '<div class="el-launch">'+(s?btn('resume','继续　'+week(s.d)+' '+hm(s.time)+'<i>↗</i>','el-begin'):'')+
   btn('create',s?'重新入学':'开始第一周<i>↗</i>',s?'el-again':'el-begin')+calendar.titleButton()+btn('walk','自由漫步 <i>→</i>','el-again')+btn('album:mio','人物图鉴','el-again')+'</div>'+
   '<div class="el-small">吉田本部　／　空一节　　01 — 06</div></div>'+
   '<div class="el-mapline"><svg viewBox="0 0 400 120"><path d="M0 79H115L161 33H319L381 95" fill="none" stroke="#ff8547" stroke-width="4"/><path d="M115 79H206L250 35" fill="none" stroke="#f8e7b6" stroke-width="3"/><g fill="#fcfaf1" stroke="#e36c38" stroke-width="4"><circle cx="114" cy="79" r="7"/><circle cx="251" cy="33" r="7"/><circle cx="381" cy="95" r="7"/></g></svg><span>吉田本部　・　時計台</span></div></section>'
 }
 function setup(){
  return lead('入学登记　 /　 2026.04','第一天，带什么出门？','穿搭可即时预览，专业不限制选课。')+
   keys.map((k,i)=>'<div class="el-choose"><b>'+labels[i]+'</b>'+bar(...entry[k].map((v,j)=>btn('pick:'+k+':'+j,v,'chip '+(creation[k]===j?'selected':''))))+'</div>').join('')+
   '<p>本周可用 ¥ '+[2100,5600,9400][creation.fund]+'　·　擅长'+['创作','研究','交流'][creation.major]+'。'+(s?'入学会替换第一周进度，学年进度不变。':'进度会保存在这个浏览器中。')+'</p>'+
   bar(btn('cover','返回','ghost'),btn('zoomModel','全身','light'),btn('start','入学　去找教室 →','primary'))
 }
 function refresh(){
  if(!page)return
  const previous=sheet.querySelector('.el-content')
  const keepScroll=previous&&sheet.dataset.page===page&&page!=='people'&&previous.dataset.task===(ui.study?.id||'')?previous.scrollTop:0
  sheet.dataset.page=page
  if(page==='cover'){sheet.innerHTML=cover();return}
  if(page[0]==='y'){calendar.render(page,s);return}
  if(page==='album'){
   const c=gallery[model],a=albums.findIndex(row=>row.includes(model))
   sheet.innerHTML='<section class="el-cast">'+lead('吉田人物录　／　'+c.role,c.name,c.goal)+
     '<div class="el-index">'+albums.map((row,i)=>btn('album:'+row[0],['故事与玩家','吉田日常','课余时光'][i],a===i?'active':'')).join('')+'</div>'+
     '<div class="el-roster">'+albums[a].map(id=>btn('album:'+id,portrait(id)+gallery[id].name,'chip '+(model===id?'selected':''))).join('')+'</div>'+
     bar(btn('zoomModel','全身','light'),btn('moveModel','走路','light'),varsity.includes(model)?btn('kitModel',kit?'日常装':'球衣','light'):'',btn('back','返回','primary'))+'</section><div class="el-turn">↔　拖动旋转</div>'
   return
  }
  const phone=heading[page]
  const head='<header class="el-top"><span>'+(active?dayText():'吉田　 /　 04')+'</span>'+(active?'<span>精力 '+s.energy+'　 ¥ '+s.money+'</span>':'')+btn('back','×','el-x')+'</header>'
  const tabs=phone?'<nav>'+join(heading,k=>btn('nav:'+k,icon(k)+heading[k]+(k==='people'?badge(unread(s)):''),page===k?'chosen':''))+'</nav>':''
  const html=page==='create'?setup():page==='learn'?studyView(s,ctx):page==='people'?peopleView(s,ctx):view()
  sheet.innerHTML='<section class="el-panel '+(phone?'is-phone':'')+'">'+head+'<div class="el-content">'+html+'</div>'+tabs+'</section>'
  sheet.querySelector('.el-content').dataset.task=ui.study?.id||''
  if(keepScroll)sheet.querySelector('.el-content').scrollTop=keepScroll
 }
 function hud(){
  if(!active)return
  if(s.year){world.innerHTML=calendar.hand(s);return}
  world.innerHTML=btn('phone',icon('phone')+'<span>'+week(s.d)+' '+hm(s.time)+'</span>'+badge(unread(s))+'<small>'+(mobile?'手机':'P')+'</small>','el-hand')+
   (lens?'<div class="el-grid"></div>'+btn('shoot',icon('shot')+' 拍摄 '+names[lens]+(mobile?'':'　F'),'el-photo')+btn('cancelLens','收起','el-cancel')+'<div id="el-focus"></div>':'')
  document.body.classList.toggle('el-lens',!!lens)
 }
 function advance(min,effects={}){
  const {d,time}=s
  passTime(s,min,effects)
  peopleTick(s,ctx,d,time)
  if(!d&&time<1080&&s.time>=1080&&!s.flags.evening){
   tell(s,'mio','我在钟楼旁那排自行车后面。你在哪儿？我还留了一段没剪进去的声音。')
   s.flags.evening=true
  }
  if(d===2&&time<780&&s.time>=780&&!s.flags.wed){s.flags.wed='solo';note(s,'午休各自安排。陆和葵都有了自己的去处。')}
  if([480,720,1080].some(t=>time<t&&s.time>=t))bell()
 }
 let audio
 function bell(){
  try{
   audio??=new AudioContext()
   if(audio.state==='suspended')audio.resume()
   for(const f of [330,660.6,876,1334]){
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
    osc.frequency.value=f;osc.connect(gain).connect(audio.destination)
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.034*330/f,t+.016);gain.gain.exponentialRampToValueAtTime(.0001,t+2.2)
    osc.start();osc.stop(t+2.22)
   }
  }catch{}
 }
 function done(title,body,minutes=0,effects={},place=''){
  if(place)visit(place)
  advance(minutes,effects)
  note(s,title);save()
  ui.result={title,body,place}
  if(!page)host.lock()
  host.refresh();go('result')
 }
 function finishCourse(id,score){
  if(id==='sport'&&s.d===2&&!s.flags.wed&&s.time>=720&&s.time<780){
   s.flags.wed='practice';bond(s,'riku','practice',4);tell(s,'riku',score>=70?'最后那球，传得好。下次给你留首发。':'来都来了，就算队友。下次试试换位。')
  }
  if(id==='group'&&!s.flags.presented){s.flags.presented=true;bond(s,'kiryu','seminar',2)}
 }
 function timeline(d=s.d){
  const ls=[...classesAt(s,d),...appointments(s,d)]
  if(d===2&&!s.flags.wed)ls.push({label:'葵的午餐 / 陆的约练',at:720,end:780,place:'cafe',code:'wed'})
  return ls.sort((a,b)=>a.at-b.at)
 }
 function agenda(){
  const d=ui.day??s.d
  return '<div class="el-days">'+Array.from({length:8},(_,i)=>btn('day:'+i,week(i).slice(-1)+'<b>'+(i+6)+'</b>',(d===i?'selected ':'')+(s.d===i?'now':''))).join('')+'</div>'+
   (d===7?row('field','回到吉田','到食堂看一眼自己的地图改变了什么。'):timeline(d).map(a=>{
    const checked=s.study.attendance[a.id]
    const ended=d<s.d||d===s.d&&a.end<=s.time
    const label=checked?'已到课':ended?'已结束':names[a.place]
    return row(d===s.d&&!checked&&!ended?'slot:'+a.code:'day:'+d,hm(a.at)+'　'+a.label,hm(a.end)+' 结束　 · 　'+label,checked||ended?'faded':'')
   }).join('')||'<p class="el-empty">这里还空着。可以留给一场临时起意的球赛。</p>')
 }
 function plan(){
  if(s.step===5&&s.flags.helping)return row('close','新生在身后，等他跟上','从玻璃门出来，沿外墙向西走，带他到钟楼正门。')+btn('stopGuide','先回到后门','light')
  if(s.step===4)return row('field','发布实拍指引','选时段、读者和公开范围。','hot')
  if(s.step===3)return row('field',s.scope?'补拍转角':'打开相机选路标','转动视角，把转角也拍进去。','hot')
  if(s.step===6)return row('field','查看我的指引','《空一节》 · '+scopes[s.scope])
  return quick[s.step].map(k=>row('to:'+k,names[k],({court:'抄近路　·　要穿过收拾器材的人群',corridor:'多走一段　·　下雨时才开的侧门',room:'直接前往教室',entry:'先到正门，穿过门厅进教室',cafe:'在靠窗的座位旁停下，看看谁在这里',junior:'回到后门，看看他能不能看懂照片'})[k]||'回到导航定位的教学楼后门')).join('')
 }
 function today(){
  if(s.step<6||s.step===7)return lead(s.step===7?'一周以后　 /　现场回访':'新生研讨课　 /　 0'+(s.step+1),tasks[s.step],s.step===1?'从后门转身，认一认球筐和有顶的雨廊。可以自己走，也可以直接到附近。':'靠近后使用交互键。走路、看手机和拍照不会消耗整节课。')+
   plan()+(s.step<6?bar(btn('learn:select','选修登记','light'),btn('close','继续步行','ghost')):'')
  const next=timeline().find(a=>a.at>s.time)
  return lead('四月　/　吉田校区',s.d>=5?'周末，自己安排':s.time<720?'上午好。':'空了一节，去哪儿？')+
   agenda()+bar(next?btn('wait:'+next.at,'等到 '+hm(next.at),'primary'):'',btn('learn:select','选课','light'),btn('sleep','结束今天','ghost'))+
   '<h3>这会儿可以做</h3>'+bar(btn('do:meal','吃饭','light'),btn('do:rest','休息','light'),btn('do:shift','打工','light'),btn('learn:course:sport','打半场','light'),btn('wait:'+Math.min(1439,s.time+60),'过一小时','ghost'))+
   (s.time<1080?btn('wait:1080','直接到傍晚 18:00','ghost'):'')+
   (s.log.length?'<h3>刚刚发生</h3><p>'+s.log.slice(0,2).map(e=>week(e.d)+'　'+hm(e.t)+'　'+e.line).join('<br>')+'</p>':'')
 }
 function photoCard(){
  return s.photo?'<figure class="el-print"><img alt="实拍的'+s.flags.sign+'" src="'+s.photo+'"><figcaption>'+s.flags.sign+'　／　'+sources[s.landmark]+'<br>'+quality[s.flags.photoQuality]+'</figcaption>'+btn('listen','▷　听澪的录音','ghost')+'</figure>':''
 }
 function field(){
  if(s.step<3)return lead('空一节　 /　 01',tasks[s.step])+plan()
  if(s.step===3)return lead('取景　 /　 与白石澪同行','什么能让人认出这个转角？','选一处机位，拖动画面取景。别把路标放得太正，给拐弯的人留些余地。')+
   quote('mio','你来拍，我把沿路的声音录下来。')+
   join(sources,k=>row('lens:'+k,names[k],sources[k]+'　 ·　 前往取景'))+btn('here','用现在的位置拍','ghost')+(s.scope?btn('cancelRedo','保留原图','light'):'')
  if(s.step===4)return lead('空一节　 /　 试刊号','把这条路留给谁？','葵在食堂窗边留了张两人桌。你们决定把它作为路线终点。')+
   '<div class="el-publish">'+photoCard()+'<div><h3>什么时候去</h3>'+bar(...['早课前','午休','雨天'].map(i=>btn('when:'+i,i,'chip '+(s.when===i?'selected':''))))+
   '<h3>适合谁</h3>'+bar(...audiences.map((a,i)=>btn('partner:'+i,a,'chip '+(s.audience===i?'selected':''))))+'</div></div>'+
   '<h3>点选范围并发布</h3>'+bar(...Object.keys(scopes).map(k=>btn('post:'+k,scopes[k],k==='public'?'primary':'light')))+btn('redo','重拍','ghost')
  return lead('空一节　 /　 01',names[s.path]+'到新生研讨室',s.when+'　·　'+s.flags.partner+'　·　'+scopes[s.scope])+
   '<div class="el-publish">'+photoCard()+'<div><h3>沿途笔记</h3><p>'+(s.flags.dry?'经过有顶的连廊，雨天侧门会开。':'经过球筐，沿着钟楼外墙走。')+'看到'+s.flags.sign+'后，往大樟树一侧的正门进。午休时可以去食堂窗边。</p>'+(s.step>5?'<p>'+takeaway(s)+'</p>':'')+'</div></div>'+
   (s.step!==6?plan():'')+'<h3>校园快行</h3>'+bar(...['lock','entry','room','court','corridor','gym','cafe','tree','office'].map(k=>btn('to:'+k,names[k],'chip')))
 }
 function life(){
  return lead('学生手册　/　'+entry.major[s.player.major],entry.origin[s.player.origin]+' · '+entry.nature[s.player.nature],'精力 '+s.energy+'　饥饿 '+s.hunger+'　疲劳 '+s.fatigue+'　生活费 ¥ '+s.money)+
   '<div class="el-traits">'+join(traits,k=>'<span>'+traits[k]+' <b>'+s.stats[k]+'</b></span>')+'</div>'+
   (s.step===6?'<h3>安排一段时间</h3>'+bar(...Object.keys(actions).map(k=>btn('do:'+k,actions[k][0],'light')))+
   bar(btn('breakfast','早餐代买　'+(s.breakfast?'开 · ¥180':'关'),'ghost'),btn('sleep','结束今天','primary')):'')+
   '<h3>第一周记录</h3><div class="el-history">'+s.log.map(o=>'<p>'+week(o.d)+' '+hm(o.t)+'　'+o.line+'</p>').join('')+'</div>'+
   bar(btn('cover','存档并回到标题','light'),btn('close','继续走走','ghost'))
 }
 function restrictions(end){
  const miss=timeline().filter(a=>!s.study.attendance[a.id]&&a.end>s.time&&a.at<end)
  return miss.length?'<p class="el-warn">时间重叠　'+miss.map(a=>a.label).join('、')+'。继续可能错过。</p>':''
 }
 function cost(fx){
  return join(fx,k=>(traits[k]||{money:'¥',energy:'精力',hunger:'饥饿',fatigue:'疲劳'}[k])+' '+(fx[k]>0?'+':'')+fx[k]+'　')
 }
 function view(){
  const f=s.flags
  switch(page){
   case 'today':return today()
   case 'life':return life()
   case 'field':return field()
   case 'lock':return lead('04.06　 /　 春雨','导航已到达。门锁着。','隔着玻璃，一位同学举起画着弯箭头的笔记本。身旁戴耳机的女生翻开自己的课表。')+
    quote('mio','你也去 01 班？刚才那个弯……是在左边吧？我也迷路了。')+bar(btn('door','一起找入口','primary'))
   case 'court':return lead('绕行　 /　 球场边','一个球滚到脚边','收球的人正用肩膀顶着一扇门。')+quote('riku','能搭把手吗？搬完这一筐，抄近路刚好赶得上。')+
    row('path:basket','和陆一起搬球筐','08:58 到达　 ·　 精力 −4')+row('path:court','把球踢回去，先赶课','08:50 到达')
   case 'corridor':return lead('绕行　 /　 连廊','指示牌背后，门开着','雨水从铁槽落进石缝。一个值班的同学刚把侧门推开。')+quote('mio','原来只在下雨的时候开。等一下，我录十秒。')+
    row('path:corridor','穿过雨廊','09:06 到达　 ·　 记下雨天的入口')
   case 'room':return lead('新生研讨课　 /　 01',f.dry?'迟到了六分钟':'赶上了第一堂课','黑板上只有两条线。桐生教授把一支粉笔放到你手里。')+quote('kiryu','如果明天还有个新生走到那扇门前，你能留给他什么？')+
    '<h3>第一张图，想跟谁走一遍？</h3>'+audiences.map((a,i)=>row('team:'+i,a,['想知道哪里该拐弯','想找一张不会打扰别人的桌子','想知道哪条路不用抬琴上台阶'][i]+'　·　10:30 下课')).join('')
   case 'junior':return lead('试走　 /　 后门',f.photoQuality===3?'他认出了那个转角':'他把照片放大了三次',f.photoQuality===3?'他朝你挥了挥手机，往正门走去。':'“我知道这是哪儿。接下来往哪边拐？”')+
    bar(btn('guide','我来带路','primary'),btn('redo','把转角补拍进去','light'),btn('finishTrial',f.photoQuality===3?'看看他自己走':'让他试一试','ghost'))
   case 'result':{
    const r=ui.result
    return lead(dayText()+(r.place?'　/　'+names[r.place]:''),r.title,r.body)+
     (r.extra||'')+bar(btn('close','回到校园','primary'),btn('today','看日程','light'),s.step===6?btn('learn:home','打开课表','light'):'',ui.people?.page==='attend'?btn('resumePeople','赴约','primary'):unread(s)?btn('people:list','读消息 '+unread(s),'ghost'):'')
   }
   case 'wed':return lead('周三　/　12:00 — 13:00','只有一个午休','陆在球场边热身。葵捧着饭盒，问你要不要听听她刚写的旋律。')+
    row('wedLunch','跟葵在食堂拼桌','40 分钟　 ·　 ¥330　 ·　 留下来听曲子')+
    row('wedBall','去球馆，给陆传球','40 分钟　 ·　 精力 −12　 ·　 两局半场')+btn('wait:780','今天自己过','ghost')
   case 'activity':{
    const [name,,place,dur,fx]=actions[ui.job],end=s.time+dur
    return lead(names[place]+'　/　'+dur+' 分钟',name,hm(s.time)+' → '+hm(end)+'　 '+cost(fx))+restrictions(end)+bar(btn('act:'+ui.job,'确定出发','primary'),btn('today','再想想','light'))
   }
   case 'wait':return lead('留白　 /　 吉田校区','等到 '+hm(ui.until),'这段时间在附近随便走走。')+restrictions(ui.until)+bar(btn('skip','确认等候','primary'),btn('today','取消','light'))
   case 'sleep':return lead('公寓　 /　 '+week(s.d),'结束今天，明早 07:30 起床',s.d===6?'明天回到校园，看看指引的影响。':s.breakfast&&s.money>=180?'起床后会自动购买早餐，花费 ¥180。':'明早自行安排早餐。')+
    restrictions(1440)+bar(btn('next','睡到'+week(s.d+1),'primary'),btn('today','再待一会儿','light'))
   case 'cafe':return lead('食堂　 /　 靠窗第二排','要不要拼桌？')+quote('aoi','我在听昨天录的车站铃。你可以坐这儿。')+
    bar(btn('do:lunch','和葵一起吃','primary'),btn('do:meal','自己吃','light'),btn('do:shift','帮忙打工','light'))
   case 'gym':return lead('球馆　 /　 训练区','今天练什么？')+
    row('learn:course:sport','上场，试试半场轮换','决定传球、跑位和出手')+row('do:gym','基础力量训练','45 分钟　·　精力 −16')
   case 'return':{
    const [title,desc,line]=outcome[s.scope]
    return lead('04.13　 /　 我们改变了一点吉田',title,desc)+quote('aoi',line)+'<p>'+takeaway(s)+'</p>'+btn('report','翻开本周记录 →','primary')
   }
   case 'report':{
    const a=studyReport(s),soci=socialReport(s)
    return lead('第一周完　 /　 04.06 — 04.13','空一节，去过哪里？')+
     '<div class="el-publish">'+photoCard()+'<div><h3>'+scopes[s.scope]+'</h3><p>'+outcome[s.scope][0]+'。'+(f.wed==='lunch'?'你记住了葵的旋律，陆找了别人替补。':f.wed==='practice'?'陆把球衣留给你。午休那首曲子没听到。':'星期三的午休留给了自己。')+'</p><p>提交 '+(a.passed+a.failed)+' 件作品　·　平均 '+a.average+' 分<br>熟悉的朋友 '+soci.friends+' 人　·　'+soci.love+'</p></div></div>'+
     bar(btn('y:launch','带着第一周的记忆去五月 →','primary'),btn('close','继续漫步','light'),btn('cover','回标题','light'))
   }
  }
 }
 function trial(mode){
  s.flags.helping=false;s.flags.helped=mode==='led'
  s.step=6
  if(s.flags.helped){bond(s,'aoi','guide',3);bond(s,'mio','map',2)}
  tell(s,'mio',s.flags.helped?'你每次都会停下来等他。地图里怎么画出“等一下”呢？':'第一版发出去了。我想把大家在门口停下来的声音也收进去。')
  tell(s,'aoi','周三午休有空吗？想让你听段曲子。我在食堂靠窗那一排。')
  tell(s,'riku','周三十二点，馆里缺一个人。来传两球？')
  done('第一条指引被用上了',takeaway(s)+' 打开课表选课。周三中午，葵和陆都在约你。',Math.max(0,740-s.time),{fame:mode==='led'?5:2,creative:2})
 }
 function shoot(){
  if(!lens||page)return
  const q=area.grade(lens).quality
  if(!q){tip('还没看到路标。拖动镜头，或用手机重新选取机位。');return}
  if(s.scope&&q<3){tip('补拍时请把路标移到画面侧方，空出转角再拍。');return}
  s.photo=host.photo();s.landmark=lens;s.flags.sign=names[lens];s.flags.photoQuality=q
  lens='';document.body.classList.remove('el-lens')
  if(s.scope){
   s.flags.reshoot=true;s.flags.helping=false
   note(s,'补拍了'+s.flags.sign)
   trial('again');return
  }
  s.step=4;save();go('field')
 }
 function schedule(k){
  const [, , ,dur,fx]=actions[k]
  if(s.time+dur>=1440||s.money+(fx.money||0)<0||s.energy+(fx.energy||0)<0){
   tip('时间、精力或生活费不够了，换个安排吧。');return false
  }
  return true
 }
 function choose(code){
  const [op,k,n]=code.split(':'),f=s?.flags
  if(op==='y')return calendar.choose(code)
  if(op==='back'&&page==='yPhoto')return calendar.choose('y:report')
  if(op==='back'&&page==='yStage')return calendar.choose('y:halt')
  if(op==='back'&&page==='yMovie')return calendar.choose('y:curtain')
  if(op==='back'&&page==='yLaunch')return active&&s.year?go('yLife'):active&&s.finished?go('report'):go('cover')
  if(op==='back'&&page==='yConfirm')return calendar.choose('y:abort')
  if(s?.year&&op==='phone')return calendar.choose('y:phone')
  if(op==='album'){kit=false;model=k;go('album');return}
  if(op==='kitModel'){kit=!kit;go('album');return}
  if(op==='moveModel'){
   const {move,wide}=area.album.motion()
   sheet.querySelector('[data-e="moveModel"]').innerText=['走路','慢跑','笑脸','站立'][move]
   sheet.querySelector('[data-e="zoomModel"]').innerText=wide?'近景':'全身'
   return
  }
  if(op==='zoomModel'){
   const b=sheet.querySelector('[data-e="zoomModel"]');b.innerText=area.album.zoom()?'近景':'全身';return
  }
  if(op==='back'&&page==='album'&&active&&s.year)return go('yToday')
  if(op==='back')return active?close():go('cover')
  if(op==='cover')return front()
  if(op==='walk'){host.campus();close();host.refresh();return}
  if(op==='create')return go('create')
  if(op==='pick'){creation[k]=+n;area.album.pose('new'+creation.look);refresh();return}
  if(op==='start'||op==='resume')return start(op==='resume')
  if(!active)return
  if(op==='close')return close()
  if(op==='phone'||op==='today'){ui.day=s.d;go('today');return}
  if(op==='nav'){
   if(k==='today')ui.day=s.d
   if(k==='learn')return choose('learn:home')
   if(k==='people')return choose('people:list')
   return go(k)
  }
  if(op==='day'){ui.day=+k;refresh();return}
  if(op==='to'){
   if(f.helping){tip('带路时要等身后的同学。想快行，可以先在今日页退出带路。');return}
   if(!visit(k)){tip('这里暂时只能步行到达。');return}
   close();return
  }
  if(op==='slot')return choose(code.slice(5))
  if(op==='learn'||op==='people'){
   if(s.finished&&op==='learn'&&k==='submit'){tip('第一周已经结算。可继续试听，重新入学后再交作品。');return}
   if(s.step<6&&(op==='learn'&&['course','submit'].includes(k)||op==='people'&&['attend','wait','meet','route','arrive','greet'].includes(k))){
    tip('先让新生试走完第一条指引，再安排其他活动。');return
   }
   if(op==='people')return peopleAction(s,code.slice(7),ctx)
   return studyAction(s,code.slice(6),ctx)
  }
  if(op==='field')return go('field')
  if(op==='door'){
   s.step=1;bond(s,'mio','door',2);note(s,'在后门认识了白石澪。')
   host.aim(3.08,-.09);close();tip('左手是有顶的雨廊，右手有球筐。也可以按手机直接前往。');return
  }
  if(op==='path'){
   f.helpRiku=k==='basket';f.dry=k==='corridor';s.path=f.dry?'corridor':'court'
   if(f.helpRiku)bond(s,'riku','basket',4)
   if(f.dry)bond(s,'mio','dry',3)
   s.step=2;advance(f.dry?41:f.helpRiku?33:25,{energy:f.helpRiku?-4:-1})
   note(s,f.dry?'发现雨天开放的侧门。':f.helpRiku?'和大野陆合力搬完了球筐。':'抄球场近路去上课。')
   host.aim(f.dry?3.08:2.96,-.05);close();tip('沿墙走，绕到钟楼正面找黄色门牌。手机里也可以快行。');return
  }
  if(op==='team'){
   s.audience=+k;f.partner=audiences[s.audience];s.step=3
   bond(s,'kiryu','seminar',2);advance(Math.max(0,630-s.time),{academic:2})
   note(s,'小组取名《空一节》，替'+f.partner+'试走。');visit('lock');save()
   go('field');return
  }
  if(op==='lens'||op==='here'){
   if(op==='lens'){lens=k;visit(k)}
   else{
    const list=Object.keys(sources).sort((a,b)=>area.grade(b).quality-area.grade(a).quality)
    lens=list[0]
   }
   close();return
  }
  if(op==='listen'){
   const track={clock:3,vending:4,plate:5}[s.landmark]
   if(!playCut([track],1,.6))tip('当前浏览器无法播放音频。')
   return
  }
  if(op==='shoot')return shoot()
  if(op==='cancelLens'){lens='';document.body.classList.remove('el-lens');go('field');return}
  if(op==='partner'||op==='when'){
   if(op==='when')s.when=k
   else{s.audience=+k;f.partner=audiences[s.audience]}
   save();refresh();return
  }
  if(op==='post'){
   s.scope=k;s.step=5;bond(s,'mio','map',2);advance(720-s.time,{creative:3})
   note(s,'《空一节》'+scopes[k]+'，以'+f.sign+'为路标。')
   visit('junior');close();tip('后门有人正在看你的图。靠近听听他的反应。');return
  }
  if(op==='cancelRedo'){s.step=5;visit('junior');close();return}
  if(op==='redo'){s.step=3;f.helping=false;save();go('field');return}
  if(op==='guide'){f.helping=true;close();tip('带他去钟楼正门，走慢一点，别让他掉队。');return}
  if(op==='stopGuide'){f.helping=false;visit('junior');close();return}
  if(op==='finishTrial')return trial('alone')
  if(op==='wed'){
   if(s.d!==2||s.time>=780||f.wed)return tip('这个午休已经过去了。')
   go('wed');return
  }
  if(op==='wedLunch'||op==='wedBall'){
   if(s.time>=780||s.d!==2||f.wed)return go('today')
   if(op==='wedLunch'&&s.money<330)return tip('还差一点生活费。')
   if(s.time<720)advance(720-s.time)
   if(op==='wedBall'){visit('gym');save();return choose('learn:course:sport')}
   return choose('act:lunch')
  }
  if(op==='do'){
   if(!schedule(k))return
   ui.job=k;go('activity');return
  }
  if(op==='act'){
   if(!schedule(k))return
   const [name,body,loc,duration,fx]=actions[k]
   const wed=s.d===2&&s.time>=720&&s.time<780&&!f.wed
   if(k==='lunch'){
    if(wed){f.wed='lunch';tell(s,'riku','替补已经到了，你们慢慢吃。')}
    bond(s,'aoi','lunch',wed?5:2)
   }
   if(k==='gym')bond(s,'riku','workout',1)
   done(name,wed&&k==='lunch'?'葵用勺子敲了三下碗沿。原来她把进站铃写成了一段圆舞曲。':body,duration,fx,loc);return
  }
  if(op==='breakfast'){s.breakfast=!s.breakfast;save();refresh();return}
  if(op==='wait'){
   if(+k<=s.time)return tip('该结束今天了。')
   ui.until=+k
   if(restrictions(+k))go('wait')
   else choose('skip')
   return
  }
  if(op==='skip'){
   advance(ui.until-s.time);ui.day=s.d;save()
   go(s.d===2&&s.time>=720&&s.time<780&&!f.wed?'wed':'today');return
  }
  if(op==='sleep')return go('sleep')
  if(op==='next'){
   const {d,time}=s
   studyDay(s,ctx)
   if(!s.d&&time<1080)advance(1080-s.time)
   if(s.d===2&&!f.wed)f.wed='solo'
   const t=s.time
   if(!morning(s))return
   clearTransient();peopleTick(s,ctx,d,t)
   if(s.d===7){
    s.time=720;s.p=1;visit('cafe');close();tip('一周后。去看一眼窗边的座位。');return
   }
   visit('gate');save();host.refresh();go('today');return
  }
  if(op==='report'){s.finished=true;save();go('report');return}
  if(op==='resumePeople')return go('people')
 }
 function near(p,extra){
  const ids=[['lock'],['court','corridor'],['room','entry'],['vending','plate','clock'],[],s.flags.helping?['entry','room']:['junior'],['cafe','court','gym','room','office','tree'],['cafe']][s.step]
  const spots=map.spots.filter(a=>ids.includes(a.id))
  if(s.step===6)spots.push(...extra)
  if(s.step===3)spots.push({id:'clock',x:map.points.clock[0],z:map.points.clock[1],y:0,r:5,label:names.clock})
  let best=null,rank=Infinity
  for(const a of spots){
   const dist=Math.hypot(p.x-a.x,p.z-a.z)
   if(dist>a.r||Math.abs(p.y-a.y)>2)continue
   const priority=a.id.startsWith('who-')&&dist<1.6?-1:dist/a.r
   if(priority>=rank)continue
   rank=priority
   best={...a,id:'ew-'+a.id,title:a.label||names[a.id],y:a.y+1.3,radius:a.r,action:s.step===3?'拍摄':s.step===7?'看看':a.id.startsWith('who-')?'交谈':'查看'}
  }
  return best
 }
 function interact(id){
  if(!active)return false
  if(s.year){
   if(id==='signup'){go('yToday');return true}
   if(!id.startsWith('ya-'))return false
   calendar.choose('y:'+id.slice(3));return true
  }
  if(id==='signup'){go('today');return true}
  if(!id.startsWith('ew-'))return false
  const key=id.slice(3)
  if(key.startsWith('who-'))choose('people:meet:'+key.slice(4))
  else if(s.step===3)choose('lens:'+key)
  else if(s.step===5&&s.flags.helping){
   if(map.arrived||key==='room')trial('led')
   else tip('在门边等一下，他还在后面。')
  }else if(s.step===7)go('return')
  else if(s.step===6){
   if(s.d===2&&!s.flags.wed&&s.time>=720&&s.time<780&&['cafe','court','gym'].includes(key))go('wed')
   else if(key==='room')choose('learn:home')
   else if(key==='office')choose('people:meet:kiryu')
   else if(key==='tree')choose('do:rest')
   else go(key==='court'?'gym':key)
  }else if(key==='entry'){visit('room');tip('这里是新生研讨室。')}
  else go(direct[key])
  return true
 }
 function roam(dt,p,on){
  if(!active||!on){area.hide();nearby=null;return}
  const extra=area.update(s,dt,p)
  nearby=lens?null:s.year?area.annual.closest(s,p):near(p,extra)
  if(lens&&world.lastElementChild){
   const line=quality[area.grade(lens).quality]
   if(world.lastElementChild.textContent!==line)world.lastElementChild.textContent=line
  }
 }
 sheet.addEventListener('pointerdown',e=>{
  if(!['album','create'].includes(page)||e.target!==sheet)return
  dragID=e.pointerId;lastX=e.clientX;sheet.setPointerCapture(dragID)
 })
 sheet.addEventListener('pointermove',e=>{
  if(e.pointerId===dragID&&['album','create'].includes(page)){
   area.album.spin((e.clientX-lastX)*.012);lastX=e.clientX
  }
 })
 sheet.addEventListener('lostpointercapture',()=>dragID=null)
 layer.addEventListener('click',e=>{
  const b=e.target.closest('[data-e]')
  if(b&&!b.disabled){e.preventDefault();e.stopPropagation();choose(b.dataset.e)}
 })
 function keydown(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return !!page
  const k=e.code
  if(page){
   if(page==='yStage'&&calendar.keydown(e))return true
   if(e.target.tagName==='INPUT'&&k!=='Escape'){
    if(k==='Enter'&&!e.repeat){e.preventDefault();sheet.querySelector('[data-e^="people:send:"],[data-e="y:send"]')?.click()}
    return true
   }
   if(/^y(Story|Reply|Face|Lab)$/.test(page)&&!e.repeat&&!e.target.closest('button,input')){
    if(k==='KeyE'||k==='Space'||k==='Enter'){
     const b=sheet.querySelector('.yr-main:not(:disabled)');if(b){e.preventDefault();b.click();return true}
    }
    if(page==='yStory'&&/^Digit[1-9]$/.test(k)){e.preventDefault();sheet.querySelectorAll('.yr-action')[+k.slice(5)-1]?.click();return true}
   }
   if(k==='Escape'||k==='KeyP'&&active){
    e.preventDefault();if(!e.repeat&&page!=='cover')choose('back')
   }
   return true
  }
  if(!active||host.busy())return false
  if(lens&&['Escape','KeyE','KeyF'].includes(k)){
   e.preventDefault();if(!e.repeat)choose(k==='Escape'?'cancelLens':'shoot')
   return true
  }
  if(k==='KeyP'){e.preventDefault();if(!e.repeat)choose('phone');return true}
  return false
 }
 window.addEventListener('pagehide',save)
 return {...(DEBUG?{site:area.annual.point,scenery:area.annual.solid}:{}),front,changeLook(v){if(active&&(v===0||v===1)){s.player.look=v;save()}},open(){active?choose('phone'):front()},blocked:()=>!!page,frame(t){if(page==='cover')area.cover(t);else if(isPortrait(page))area.album.draw(t);else if(page==='yStage'||page==='yMovie')calendar.frame(t)},
  roam,keydown,interact,goal:()=>null,destination:()=>active&&s.year?calendar.destination:null,storyPrompt:()=>active&&s.year?calendar.currentLabel(s):active?(s.flags.helping?'带新生回到钟楼正门':s.step===6?'手机 · 查看日程和课表':tasks[s.step]):'',
  hold:(x,y,z)=>active&&area.block(x,y,z),limitCamera:(a,b)=>active&&area.limit(a,b),
  get original(){return active?beforeProfile:null},get cameraOpen(){return !!lens},
  get state(){return s},get active(){return active},get time(){return s?.time},get nearby(){return nearby}}
}

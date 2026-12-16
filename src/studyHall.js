import {course,levels,level,tree,problem,targetUnit,learn,explainBack} from './calculus.js'
import {life,grow,bond,remember,earn,clamp} from './life.js'
import {icon,btn,safe} from './handset.js'
import {options,hasContact,busyRin} from './term.js'

const {sin,cos,PI,min,max}=Math
const modes={page:'低头看书',glass:'看看窗外',glance:'看向凛',slide:'传纸条',nap:'趴一会儿'}
// Initial speed in metres per second. Paper slides on the long axis of
// the table until friction stops it, or it falls off an edge.
export function passNote(power,angle){
 const theta=angle*PI/180,v=power/52*1.78,mu=1.28
 const vx=v*cos(theta),vy=v*sin(theta)
 const until=v/mu
 const point=dt=>{
  const t=min(dt,until),q=v>0?t-.5*mu*t*t/v:0
  return {x:-1.24+vx*q,y:.64+vy*q}
 }
 const {x,y}=point(until)
 const hit=x>1.87||y<.403||y>1.773?'floor':x>.761?'neighbor':
   Math.hypot(x,y-.62)<.329?'rin':x<-.363?'short':'miss'
 return {until,point,hit,x,y}
}
const reactions=[
 '……我脸上有什么东西吗？',
 '你再看我，期末考试可不会多给你五分。',
 '她和你对视了一会儿，低头写了一句话，沿桌面推来。'
]
export function studyHall({s,screen,args,finish,cancel,music}){
 const {method,paired,unit}=args,id=unit??targetUnit(s,method),b=life(s),data=course(s),u=data.units[id]
 const seed=s.d*7+s.p*21+data.practice+5*id+1
 const difficult=method==='review'||method==='teach'||level(u)>=3
 const task=problem(id,seed,difficult),proof=explainBack(task)
 const teach=method==='teach'
 let reason=-1
 const before=level(u),canAsk=!teach&&(paired||hasContact(s)&&!busyRin(s))
 let view='page',answer=-1,help=false,slept=false,looked=0,reaction=0,success=false,missed=false,throws=0
 let text='',reveal='',force=37+seed%5,angle=(seed%11)-5,flight=null,t=0,wait=0
 const v={method,paired,mode:view,focus:0,look:0,nap:0,slide:null,respond:0,shy:0,wait:0}
 const movie={place:paired?'commons':'books',desk:v,pair:paired,d:s.d,p:s.p,title:'午后阅览席',k:0}
 const version=bond(s)>=3?2:bond(s)>=2?1:0
 v.writes=version===2
 const code=a=>screen.querySelector(a)
 const write=(id,val)=>{const o=code(id);if(o)o.textContent=val}
 const seen='你这样我也没办法学习了。'
 function panel(){
  const title=options[method]?.[0]||'自习'
  const toolbar=Object.entries(modes).filter(([id])=>paired||!['glance','slide'].includes(id)).map(([k,label])=>btn('look:'+k,label,view===k?'hot':'')).join('')
  let inner=''
  if(view==='page'){
   if(teach&&answer===task.index){
    const verdict=reason<0?'「然后呢？」她把笔搁在了习题集上。':reason===proof.index?'她在自己的草稿纸上重新演算了一遍，点了点头。':task.explain
    const presentation=proof.options.map((item,j)=>btn('reason:'+j,'<em>'+('ABC'[j])+'</em>'+safe(item),reason<0?'':j===proof.index?'correct':j===reason?'incorrect':'')).join('')
    inner='<article class="lesson-page teach"><div class="dayline"><small>换我来讲　/　'+tree[id][0]+'</small><b>解题 2 / 2</b></div>'+
     '<h3>'+safe(task.text)+'</h3><div class="test-grid">'+presentation+'</div><p>'+safe(verdict)+'</p>'+
     btn('lessonFinish',reason<0?'暂时讲不清楚':'收起习题集','solid')+'</article>'
   }else inner='<article class="lesson-page"><div class="dayline"><small>微积分 Ⅰ / '+tree[id][0]+' · '+levels[before]+'</small><b>'+((difficult?'变式':'例题')+' '+(data.practice+1))+'</b></div>'+
    '<h3>'+safe(task.text)+'</h3><div class="test-grid">'+task.options.map((option,j)=>btn('exercise:'+j,'<em>'+('ABC'[j])+'</em>'+safe(option),(answer===j?'marked ':'')+((answer>=0||help)&&task.index===j?'correct':'')+(answer===j&&j!==task.index?'incorrect':''))).join('')+'</div>'+
    '<p>'+safe(answer>=0?(answer===task.index?'答对了。':'这道题已放入错题夹。')+task.explain:help?'凛　'+task.explain+' 所以是 '+task.options[task.index]+'。':method==='teach'?'把答案页折过去。能独立做到最后一步吗？':tree[id][3])+'</p>'+
    '<div class="study-bottom">'+(canAsk&&answer<0?btn('askRin',help?'已听过提示':'问问凛','mark'):'')+btn('lessonFinish',answer<0?'只阅读，结束自习':'收好笔记，结束自习','solid')+'</div></article>'
  }else if(view==='slide'){
   inner='<div class="note-panel"><div class="dayline"><b>「下课后一起去河边？」</b><small id="noteTries">还可试 '+(3-throws)+' 次</small></div>'+
    '<p id="flightStatus">'+(text||'调整方向与力度，滑到凛的蓝色笔记本旁。')+'</p>'+
    [['angle','方向',-26,26,angle,'°'],['force','力度',15,90,force,'%']].map(([k,l,a,z,w,m])=>'<label>'+l+'<input id="pass-'+k+'" type="range" value="'+w+'" min="'+a+'" max="'+z+'"><output>'+w+m+'</output></label>').join('')+
    btn('slidePaper','推出纸条','solid')+'</div>'
  }else{
   inner='<div class="library-quote"><small>'+(view==='glance'?'浅野 凛':'附属图书馆')+'</small><div id="deskThought">'+safe(text)+'</div><div id="handNote"></div></div>'
  }
  screen.innerHTML='<section class="hands-on reading-time '+view+'"><header><div><small>'+title+'　 /　'+(paired?'1F　学习共享空间':'2F　窗边阅览席')+'</small><b>附属图书馆</b></div><div>'+btn('quitTask','先离开','pace-skip')+btn('lessonFinish',answer<0&&!slept?'快速自习':'结束自习','pace-skip')+'</div></header>'+
    inner+'<div class="reading-switch">'+toolbar+'</div></section>'
  if(view==='slide'){
   for(const n of ['angle','force']){
    const field=code('#pass-'+n)
    field.oninput=()=>{
     if(n==='angle')angle=+field.value;else force=+field.value
     field.nextElementSibling.textContent=field.value+(n==='angle'?'°':'%')
     if(!flight)v.angle=angle
    }
   }
   if(throws>=3||success)code('[data-w="slidePaper"]').disabled=true
  }
 }
 function change(next){
  if(flight||!(next in modes)||(!paired&&['slide','glance'].includes(next)))return
  v.mode=view=next;v.nap=0;v.slide=null;v.focus=0
  if(next==='glance'){
   text=reaction?reactions[version]:'她在页脚画了一只很小的乌龟。'
  }else if(next==='glass')text=s.p===3?'窗玻璃把室内的灯映成两排。':'风掀动了树梢，刚才那道题忽然有了另一种解法。'
  else if(next==='nap')text='我把胳膊叠好，闹钟调到了十五分钟后。'
  else if(next==='slide'){
   text=success?'她把纸条夹进了书里。':''
   v.slide={x:-1.24,y:.64,z:0};v.angle=angle
  }
  panel()
  if(next==='glance'&&reaction&&version===2)write('#handNote',seen)
 }
 function finishDesk(){
  finish({method,id,answer,correct:answer===task.index&&(!teach||reason===proof.index),reason,help,task,slept,reaction,success,missed,throws,looked})
 }
 function action(op,value){
  if(op==='quitTask'){cancel();return}
  if(flight)return
  if(op==='lessonFinish'){finishDesk();return}
  if(op==='look')change(value)
  if(op==='exercise'&&answer<0&&task.options[+value]!==undefined){answer=+value;if(teach&&answer===task.index)music.speak('然后呢？',.147);panel()}
  if(op==='reason'&&teach&&answer===task.index&&reason<0&&proof.options[+value]){
   reason=+value
   if(reason===proof.index)music.note(72,.428,.061)
   panel()
  }
  if(op==='askRin'&&canAsk&&answer<0){help=true;panel()}
  if(op==='slidePaper'&&view==='slide'&&throws<3&&!success){
   flight=passNote(force,angle);t=0;throws++
   write('#flightStatus','纸条离手……')
   code('[data-w="slidePaper"]').disabled=true
   for(let f of screen.querySelectorAll('input'))f.disabled=true
  }
 }
 function tick(dt){
  v.focus+=dt
  if(view==='nap'){
   const sleep=min(1,v.focus/1.36);v.nap=sleep
   if(!slept&&v.focus>=1.85){slept=true;write('#deskThought',paired?'醒来时，旁边多了一行字，「刚才打呼噜了哦。」':'趴了十五分钟，精神好了一些。')}
  }
  if(view==='glance'){
   looked+=dt
   v.look=min(1,max(0,looked-1.44)*2.65)
   if(looked>=2.44&&!reaction){
    reaction=version+1;if(version<2)music.speak(reactions[version],.133,.77);write('#deskThought',reactions[version]);v.respond=2.631
    if(version===2)wait=1.132
   }
   if(wait>0){
    wait-=dt
    if(wait<=0){write('#handNote',seen);v.shy=2.34;v.reply=.001;music.ring(true)}
   }
  }
  if(v.reply&&view==='glance'){
   v.reply=min(3.637,v.reply+dt)
  }
  v.respond=max(0,v.respond-dt);v.shy=max(0,v.shy-dt)
  if(flight){
   t+=dt;v.slide={...flight.point(t),z:t}
   if(t>=flight.until){
    const hit=flight.hit
    success=hit==='rin';missed=missed||hit==='neighbor'
    const comment={floor:'纸条从桌边掉下去了。注意方向。',neighbor:'隔壁同学低头写了句「我下午有课」，推了回来。',short:'纸条停在了你们中间。再用力一点。',miss:'有点偏。她看了一眼，悄悄帮你捡了回来。',rin:version>=1?'她在背面画了一个很圆的圈，下面写着「好」。':'凛　先把这一页做完，好不好？'}
    write('#flightStatus',comment[hit])
    if(success){v.respond=2.671;music.ring(true)}
    v.neighbor=hit==='neighbor'?1:0
    if(hit==='floor')v.slide=null
    flight=null
    write('#noteTries',success?'已送到':'还可试 '+(3-throws)+' 次')
    const button=code('[data-w="slidePaper"]')
    if(throws===3||success){button.dataset.w='look:page';button.textContent='回去看书'}
    button.disabled=false
    for(let f of screen.querySelectorAll('input'))f.disabled=success||throws>=3
   }
  }
 }
 function key(e){
  if(e.code==='Escape')view==='page'?cancel():change('page')
  if(e.code==='Space'&&view==='slide')action('slidePaper')
  if(['KeyA','KeyB','KeyC'].includes(e.code)&&view==='page')action(teach&&answer===task.index?'reason':'exercise','ABC'.indexOf(e.code.at(-1)))
 }
 panel()
 return {movie,tick,action,key}
}
export function evaluateStudy(s,result){
 const {id,method,answer,task,help,correct,success,missed,slept,reaction}=result
 const worked=answer>=0
 const summary=[]
 if(slept){grow(s,{energy:13,stress:-5,fatigue:-9});summary.push('趴在课本上小睡了一会儿。')}
 if(!slept||worked||help)learn(s,worked||help?method:'read',id,worked||help?{correct:worked?correct:true,help,seed:task.seed,hard:task.hard,question:task.text}:null)
 if(method==='teach'&&correct&&result.reason>=0){
  remember(s,'explained','在凛的草稿纸上，第一次写完了解法和理由。')
  summary.push('凛|'+explainBack(task).options[result.reason]+'。嗯，这次我听懂了。')
 }
 if(help)remember(s,'tutor','有时候只是知道问谁，还不等于知道怎样解题。')
 if(missed&&earn(s,'隔壁也有课'))summary.push('手记里多了一张陌生同学的回信。')
 if(success){grow(s,{heart:1,stress:-4});remember(s,'paper','我们的第一张纸条，是在一楼的长桌上传过去的。')}
 if(reaction===3)remember(s,'look','「你这样我也没办法学习了。」')
 return summary
}

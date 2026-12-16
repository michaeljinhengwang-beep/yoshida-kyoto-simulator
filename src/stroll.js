import {earn,remember,grow} from './life.js'
import {bankState,benchAnswers,benchMessage,benchReply,canAsk,reunion,quietDay,spacing} from './riverDay.js'
import {btn,safe} from './handset.js'
import {holds,holdButton} from './activityInput.js'
import {bankView} from './bankView.js'
const {PI,max,min}=Math
const titles={seat:'堤岸边的两个人',wait:'鸭川 · 出町柳',ping:'浅野 凛',approach:'鸭川 · 出町柳',reunion:'浅野 凛',bottles:'浅野 凛'}
const walks=['今天可以走得很慢吧。','后面那阵风，把叶子都吹到一边去了。','你看，石头乌龟又露出水面了。','要是周四也有空呢？','就走到下一个路口吧。']
export function stroll(ctx){
 const {host,screen,music,s,save,finish,args,info}=ctx
 const b=bankState(s),couple=s.finished&&s.ending===0,later=quietDay(s)
 const order=spacing(s),view=bankView(host,s)
 const o={mode:'',elapsed:0,first:!!args.first,paired:!!(args.paired||couple),intimate:false,sport:!!(args.first||b.returned||args.returning),
   orbit:0,dir:0,z:15.512,speed:0,auto:false,line:'',chats:0,golden:couple?.966:0}
 let drag=null,lineTime=0,voice=0,updated=0
 const input=holds(screen,{KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'})
 const id=k=>screen.querySelector('#'+k)
 const tool=(what,label,extra='')=>btn(what,label,'bank-key '+extra)
 const bye=()=>tool('depart',args.first?'回到日程':args.invited?'结束散步':'离开河堤')
 function html(){
  const at=o.mode
  const head='<header><span><small>鴨川　/　出町柳</small><b>'+safe(titles[at]||'鸭川河堤')+'</b></span>'+(!['approach','ping','reunion','bottles'].includes(at)?bye():'')+'</header>'
  let bar=''
  if(at==='idle'||at==='walk'){
   bar='<div id="kamoLine"></div><div class="promenade"><div class="river-actions">'+
    holdButton('forward','向前','W')+holdButton('back','回走','S')+tool('amble',o.auto?'停下来':'慢慢走',o.auto?'on':'')+'</div>'+
    '<div class="river-actions">'+(o.paired?tool('sayHi','说点什么')+tool('toSeats','坐在河边','on'):
    tool('goBench','去长椅','on'))+tool('faceRiver','换个视角')+'</div>'+
    (later&&b.returned&&o.paired?tool('trueAnswer','告诉她我为什么来','on'):'')+'</div>'
  }else if(at==='seat'){
   const z=order.state
   bar='<div class="seat-choice"><p id="seatLine">'+(z.comment?safe(z.comment):'选一个位置，和她坐一会儿。')+'</p>'+
    (o.intimate?'<div class="river-actions">'+tool('seatLens','看向两侧')+tool('backFromSeat','起身','on')+'</div>':
     '<div class="gaps"><span>左边 <b id="gapL"></b></span><div class="crowd-rule"><i></i><i></i><i></i><i></i><strong></strong></div><span>右边 <b id="gapR"></b></span></div>'+
     '<div class="river-actions choices">'+tool('nudge:-1','← 左移')+tool('nudge:0','坐中间')+tool('nudge:1','右移 →')+tool('invade','挨近一些')+tool('sit',z.chosen?'坐过去':'坐下','on')+'</div>'+
     (z.chosen?'<div class="river-actions">'+tool('seatLens','看看她')+tool('backFromSeat','起身','on')+'</div>':''))+'</div>'
  }else if(at==='empty'){
   bar='<div class="bench-options">'+tool('waitHere','坐一会儿')+tool('walkAlone','沿河散步')+'</div>'
  }else if(at==='wait'){
   bar='<div class="bench-options">'+tool('walkAlone','起身走走')+'</div>'
  }else if(at==='ping'){
   bar='<article class="bench-phone"><div><img src="'+info.avatar+'" alt=""><span><small>浅野 凛　·　刚刚</small><b>你今天在干嘛？</b></span></div>'+
   benchAnswers.map((v,i)=>btn('answerBench:'+i,v,'reply')).join('')+btn('depart','收起手机','trace')+'</article>'
  }else if(at==='replied'){
   bar='<article class="bench-phone"><div><img src="'+info.avatar+'" alt=""><span><small>浅野 凛</small><b>'+safe(s.messages.at(-1).body)+'</b></span></div>'+
    (b.answer===3?btn('acceptWalk','好，在这里等你。','reply'):'')+btn('riverChat','打开聊天','wide')+'</article>'
  }else if(at==='thinking'||at==='approach'){
   bar='<p class="behind" id="revealLine"></p>'
  }else if(at==='reunion'||at==='bottles'){
   bar='<div class="returned"><h2>「'+(at==='reunion'?'你怎么也来了？':'我带了两瓶水。')+'」</h2>'+
    (at==='reunion'?tool('bottles','……你也是？'):'<div class="river-actions">'+tool('walkNext','先一起走走')+tool('trueAnswer','告诉她我为什么来','on')+'</div>')+'</div>'
  }
  screen.innerHTML='<section class="by-kamo '+at+'">'+head+bar+'</section>'
  if(at==='seat'&&!o.intimate)gauges()
 }
 function gauges(){
  const st=order.state,[a,b]=order.nearest()
  id('gapL').textContent=a.toFixed(1)+' m'
  id('gapR').textContent=b.toFixed(1)+' m'
  const range=st.seats[3]-st.seats[0]+1
  const x=q=>(q-st.seats[0]+.5)/range*100+'%'
  const ruler=screen.querySelector('.crowd-rule')
  for(let [i,n] of [...ruler.querySelectorAll('i')].entries())n.style.left=x(st.actual[i])
  ruler.lastElementChild.style.left=x(st.target)
  const sit=screen.querySelector('[data-w="sit"]')
  if(sit)sit.disabled=st.waiting>.001
 }
 function enter(at){
  o.mode=at;o.elapsed=0;o.intimate=false;drag=null;input.clear()
  if(at==='approach'){o.sport=true;voice=0;reunion(s);save()}
  if(at==='seat'&&couple&&!order.state.chosen){
   order.sit();order.state.waiting=0
   order.state.comment='这回，我们也成了等间距的其中一对。'
   if(earn(s,'恰好坐在你身边'))save()
  }
  if(at==='wait'){b.sat=true;save()}
  if(at==='reunion'||at==='bottles'){o.paired=true;o.golden=1}
  if(at==='bottles')music.speak('我带了两瓶水。')
  if(at==='walk'){
   lineTime=0;o.line='';o.z=14.693;o.dir=0;o.speed=0;o.orbit=0
   if(o.paired&&!args.first&&!args.invited&&later&&!b.strolled){
    b.strolled=true;grow(s,{stress:-7,heart:1});s.dates++
    remember(s,'augustWalk','第一次，走到桥下，谁也没有按表。');save()
   }
  }
  if(at==='confess'){
   music.speak('那，为什么还要见面？',.068)
   screen.innerHTML='<section class="by-kamo"><div class="returned"><h2>「那，为什么还要见面？」</h2><div class="river-actions">'+
      tool('walkNext','晚点再说')+tool('confessHere','因为我想见你。','on')+'</div></div></section>';return
  }
  html()
 }
 function talk(){
  if(lineTime>2.42)return
  o.line=walks[o.chats++%walks.length];lineTime=4.174
  lineTime=Math.max(lineTime,music.speak(o.line,.217)+.2)
 }
 function action(op,v){
  if(op==='depart'){finish({});return}
  if(op==='nudge'&&o.mode==='seat'){if(!order.state.waiting)order.nudge(+v);return}
  if(op==='invade'&&o.mode==='seat'){if(!order.state.waiting)order.near(1);return}
  if(op==='sit'&&o.mode==='seat'){
   if(order.sit()){music.note(71,.451,.12);save();html()}
   return
  }
  if(op==='seatLens'){o.intimate=!o.intimate;html();return}
  if(op==='backFromSeat'){
   if(args.first)finish({})
   else{enter('walk');o.z=order.state.origin}
   return
  }
  if(op==='goBench'){enter('empty');return}
  if(op==='walkAlone'||op==='walkNext'){o.auto=op==='walkNext';enter('walk');return}
  if(op==='amble'){o.auto=!o.auto;html();return}
  if(op==='faceRiver'){o.orbit=o.orbit>1.26?0:2.926;return}
  if(op==='toSeats'&&o.paired){enter('seat');return}
  if(op==='sayHi'&&o.paired){talk();return}
  if(op==='waitHere'){
   if(b.asked&&b.answer===-1&&canAsk(s))enter('ping')
   else if(b.answer===4&&canAsk(s))enter(b.returned?'bottles':'approach')
   else enter('wait')
   return
  }
  if(op==='answerBench'&&o.mode==='ping'){
   const result=benchReply(s,+v)
   s.unread=0;save()
   if(result){music.ring(true);enter(result==='return'?'thinking':'replied')}
   return
  }
  if(op==='riverChat'){finish({chat:true});return}
  if(op==='acceptWalk'){finish({invite:true});return}
  if(op==='bottles'&&o.mode==='reunion'){enter('bottles');return}
  if(op==='trueAnswer'&&b.returned&&later&&o.paired){enter('confess');return}
  if(op==='confessHere'&&o.mode==='confess'){finish({confess:true});return}
 }
 function key(e){
  if(e.repeat)return
  if(e.code==='Escape'){finish({});return}
  if(o.mode==='seat'){
   if(e.code==='ArrowLeft'||e.code==='KeyA')action('nudge',-1)
   if(e.code==='ArrowRight'||e.code==='KeyD')action('nudge',1)
   if(e.code==='Space'||e.code==='Enter')action('sit')
   return
  }
  if(o.mode==='ping'&&/^Digit[1-5]$/.test(e.code)){action('answerBench',+e.code.at(-1)-1);return}
  if(['Space','Enter','KeyE'].includes(e.code)){
   const main={idle:'amble',walk:'amble',empty:'waitHere',wait:'walkAlone',reunion:'bottles',bottles:'walkNext'}
   if(main[o.mode])action(main[o.mode])
   return
  }
  input.down(e)
 }
 const start=e=>{if(!e.target.closest('button'))drag={x:e.clientX,angle:o.orbit,id:e.pointerId}}
 const move=e=>{if(e.pointerId===drag?.id)o.orbit=drag.angle+(drag.x-e.clientX)*.009}
 const end=e=>{if(e.pointerId===drag?.id)drag=null}
 const listeners={pointerdown:start,pointermove:move,pointerup:end,pointercancel:end}
 for(let [key,f] of Object.entries(listeners))screen.addEventListener(key,f)
 function tick(dt,t){
  o.elapsed+=dt
  if(o.mode==='seat'){
   order.tick(dt)
   if(!o.intimate&&t>updated){gauges();updated=t+.034}
  }else if(o.mode==='walk'){
   let pace=input.has('back')?-1.51:input.has('forward')?2.02:o.auto?1.47:0
   if(o.z<=-22&&pace>0||o.z>=72&&pace<0)pace=0
   o.speed+=(pace-o.speed)*min(1,dt*9.41)
   o.z=max(-22,min(72,o.z-o.speed*dt))
   if(pace!==0)o.dir+=((pace<0?PI:0)-o.dir)*min(1,dt*8.1)
   if(input.has('left'))o.orbit-=dt*1.629
   if(input.has('right'))o.orbit+=dt*1.629
   lineTime-=dt
   if(lineTime<=0)o.line=''
   const line=id('kamoLine')
   if(line&&line.textContent!==o.line)line.textContent=o.line
  }else if(o.mode==='wait'&&o.elapsed>=8.628&&!b.asked&&benchMessage(s)){
   music.ring();save();enter('ping')
  }else if(o.mode==='thinking'&&o.elapsed>2.437){
   enter('approach')
  }else if(o.mode==='approach'){
   if(!voice&&o.elapsed>=.212){
    music.speak('你怎么也来了？',.727)
    id('revealLine').textContent='「你怎么也来了？」';voice=1
   }
   if(o.elapsed>=3.627)enter('reunion')
  }
  view.draw(dt,t,o,order)
 }
 music.mood('bank',s.d)
 enter(args.first||couple?'seat':args.returning?'approach':later&&!o.paired?'empty':'walk')
 return {key,up:input.up,action,tick,blur(){input.clear();drag=null},
  dispose(){input.dispose();for(const [k,f] of Object.entries(listeners))screen.removeEventListener(k,f);view.dispose()},
  get walk(){return o},get order(){return order.state}}
}

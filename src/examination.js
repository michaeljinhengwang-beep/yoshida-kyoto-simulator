import {life,clamp} from './life.js'
import {assessment,paperClock,levels,preparedness,tree} from './calculus.js'
import {btn,date,safe,icon} from './handset.js'
import {tests,eventAt} from './term.js'

// Ink is a bounded list of normalised pen strokes. Redraw from the same
// points when switching questions, rotating a phone, or loading a save.
const letters='ABC'
export function examination({s,screen,save,finish,cancel}){
 const end=eventAt(s)==='final',b=life(s)
 if(b.paper?.d!==s.d){
  const questions=assessment(s,end,tests[+end]),clock=paperClock(s,end)
  b.paper={d:s.d,questions,at:0,answers:questions.map(()=>-1),pens:questions.map(()=>[]),
   starred:[],clock,left:clock.seconds,slip:clock.blank,focus:clock.calm,attended:0}
 }
 const paper=b.paper,q=paper.questions,total=q.length
 let stamp=-1,eraser=false,stroke=null,confirm=false,scratch=false,blank=0,blurb='',reveal=false
 const id=a=>screen.querySelector(a)
 function seconds(){
  const v=Math.max(0,Math.ceil(paper.left))
  return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0')
 }
 function ink(){
  const page=id('#exam-pad')
  if(!page)return
  const g=page.getContext('2d');g.clearRect(0,0,page.width,page.height)
  g.lineJoin=g.lineCap='round';g.strokeStyle='#314253'
  for(const a of paper.pens[paper.at]){
   g.lineWidth=a[0]?46:3.5;g.globalCompositeOperation=a[0]?'destination-out':'source-over'
   g.beginPath();g.moveTo(a[1],a[2])
   for(let i=3;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
   if(a.length===3)g.lineTo(a[1]+1,a[2]+1)
   g.stroke()
  }
 }
 function point(e){
  const page=id('#exam-pad'),a=page.getBoundingClientRect()
  const x=Math.round((e.clientX-a.left)*page.width/a.width),y=Math.round((e.clientY-a.top)*page.height/a.height)
  if(stroke.length>3&&Math.hypot(x-stroke.at(-2),y-stroke.at(-1))<3)return
  if(stroke.length<1800)stroke.push(x,y)
  ink()
 }
 function brush(){
  const page=id('#exam-pad')
  if(!page)return
  page.onpointerdown=e=>{
   const strokes=paper.pens[paper.at]
   if(!!stroke)return
   stroke=[+eraser];strokes.push(stroke)
   if(strokes.length>45)strokes.shift()
   page.setPointerCapture(e.pointerId);point(e);e.preventDefault()
  }
  page.onpointermove=e=>{if(stroke){point(e);e.preventDefault()}}
  page.onpointerup=page.onlostpointercapture=page.onpointercancel=()=>{if(stroke){stroke=null;save()}}
  ink()
 }
 function render(){
  const n=paper.at,item=q[n],skill=preparedness(s,item.unit),choice=paper.answers[n]
  const done=paper.answers.filter(i=>i>=0).length
  const tabs=q.map((_,i)=>btn('question:'+i,(i+1)+(paper.starred.includes(i)?' ☆':'')+(paper.answers[i]>=0?' · '+letters[paper.answers[i]]:''),'question-key '+(i===n?'here ':paper.answers[i]>=0?'written':''))).join('')
  let message=skill===0?'课本里这部分还是新的，好几个符号没有见过。':skill===1?'听过教授讲这道题。先回忆定义。':skill===2?'能排除一种不可能的情况。':skill===3?'先把已知条件整理出来，再动笔。':'注意题目问的是哪一步。可以先把握最大的题写完。'
  const removed=(item.index+1+(n%2))%3
  const marks=item.options.map((text,j)=>btn('answer:'+j,'<i>'+letters[j]+'</i><span>'+safe(text)+'</span>', 'exam-option '+(choice===j?'chosen ':'')+(skill>=2&&j===removed?'unlikely':''))).join('')
  const badge=levels[skill]+(item.retry?' · 错题变式':'')
  const issue=confirm?'<aside class="exam-verify"><h2>'+(done<total?'还有 '+(total-done)+' 道没写':'答题卡检查完毕')+'</h2><p>卷面 50 分，平时 50 分。交卷后不能改答案，三天后查成绩。</p><div class="twin">'+btn('backPaper','继续检查','wide')+btn('handIn','确认交卷','solid')+'</div></aside>':''
  screen.innerHTML='<div class="exam-desk'+(scratch?' scratch-open':'')+'"><div class="invigilator">'+btn('quitTask','暂存离席','pace-skip')+
   '<span>专注 <meter id="attn" min="0" max="100" value="'+paper.focus+'"></meter></span><time id="exam-time">'+seconds()+'</time>'+
   btn('submitExam','交卷','solid')+'</div><div class="papers">'+
   '<article class="problem-sheet"><header><div><small>京 都 大 学 　　'+date(s.d)+'</small><h2>微分積分学　'+(end?'期末':'期中')+'試験</h2></div><em>数 Ⅰ</em></header>'+
   '<div class="questions">'+tabs+'</div><div class="dayline"><small>第 '+(n+1)+' 题　 /　'+tree[item.unit][0]+'　·　'+badge+'</small>'+btn('star',paper.starred.includes(n)?'★ 已标记':'☆ 标记','mark')+'</div>'+
   '<h3 class="math-q">'+safe(item.text)+'</h3><div class="exam-answers">'+marks+'</div>'+
   '<div class="exam-aids">'+(!s.independent?btn('askClass','问问凛','no-hint'):'')+btn('showScratch','草稿纸','scratch-key')+
   (skill>=3?btn('think',reveal?'收起思路':'回想步骤','mark'):'')+btn('question:'+((n+1)%total),'下一题  →','mark')+'</div>'+
   '<p class="exam-note">'+(blurb?safe(blurb):reveal?safe(skill>=4?item.explain+'　重新检查题目所求的量。':tree[item.unit][3]+'　'+item.explain):message)+'</p>'+
   '</article><aside class="rough"><div class="dayline"><b>草 稿 紙　 /　'+(n+1)+'</b>'+btn('hideScratch','回到试卷','scratch-key')+'</div>'+
   '<canvas id="exam-pad" width="760" height="724" aria-label="可用鼠标或手指书写的草稿纸"></canvas>'+
   '<div class="exam-tools">'+btn('pencil','<i class="pencil-stick"></i> 铅笔',eraser?'':'on')+btn('rub','<i class="rubber-block"></i> 橡皮',eraser?'on':'')+btn('undoInk','撤销')+btn('wipeInk','清空')+'</div><small>'+
   (paper.clock.full?'吃过早饭，可以慢慢想。':'没吃早餐，专注消耗会更快。')+'　'+(s.late?'昨晚复习得太晚。':'')+'</small></aside></div>'+issue+
   '<div class="mind-blank" hidden>脑子里突然一片空白……<small>先停笔，慢慢呼吸。</small></div></div>'
  brush();save()
 }
 function action(op,v){
  if(blurred()||confirm&&!['backPaper','handIn'].includes(op))return
  const n=paper.at
  blurb=''
  if(op==='question'&&q[+v]){paper.at=+v;reveal=false}
  else if(op==='answer'&&q[n].options[+v]!==undefined){
   paper.answers[n]=+v
   blurb='已填入答题卡。可以随时重选，或点下一题。'
  }else if(op==='star'){
   if(paper.starred.includes(n))paper.starred.splice(paper.starred.indexOf(n),1)
   else paper.starred.push(n)
  }else if(op==='think')reveal=!reveal
  else if(op==='askClass')blurb='浅野凛正在另一个考场参加考试。'
  else if(op==='showScratch')scratch=true
  else if(op==='hideScratch')scratch=false
  else if(op==='pencil'||op==='rub')eraser=op==='rub'
  else if(op==='undoInk')paper.pens[n].pop()
  else if(op==='wipeInk')paper.pens[n]=[]
  else if(op==='submitExam'){scratch=false;confirm=true}
  else if(op==='backPaper')confirm=false
  else if(op==='handIn'){if(confirm)finish(paper);return}
  else if(op==='quitTask'){save();cancel();return}
  else return
  render()
 }
 const blurred=()=>blank>0
 function tick(dt){
  paper.left=Math.max(0,paper.left-dt)
  paper.focus=clamp(paper.focus-dt*(paper.clock.full?.242:.412))
  if(paper.left<=0){finish(paper);return}
  if(paper.slip&&paper.left<paper.clock.seconds-16&&!confirm){
   blank=2.57;paper.slip=false;id('.mind-blank').hidden=false
  }
  if(blank>0){blank-=dt;if(blank<=0)id('.mind-blank').hidden=true}
  if(Math.ceil(paper.left)!==stamp){
   stamp=Math.ceil(paper.left)
   id('#exam-time').textContent=seconds()
   id('#exam-time').classList.toggle('urgent',stamp<30)
   id('#attn').value=paper.focus
   if(stamp%5===0)save()
  }
 }
 function key(e){
  if(e.code==='Escape')action(confirm?'backPaper':scratch?'hideScratch':'quitTask')
  if(e.repeat||confirm||blurred())return
  if(e.code==='ArrowRight'||e.code==='ArrowLeft')action('question',(paper.at+total+(e.code==='ArrowLeft'?-1:1))%total)
  if(['KeyA','KeyB','KeyC'].includes(e.code))action('answer',letters.indexOf(e.code.at(-1)))
 }
 render()
 return {action,key,tick,stage:'exam'}
}

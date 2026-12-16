import {life,bond,earn,remember,grow} from './life.js'
import {line} from './term.js'
const {min,max,abs}=Math
export const benchAnswers=['在家打游戏。','准备去健身。','没什么事情。','我在鸭川。','我在等你。']
export function bankState(s){
 const b=life(s)
 return b.river??={moved:0,asked:false,answer:-1,returned:false,dates:0,seatSeen:false,sat:false,spaced:false}
}
export const quietDay=s=>s.d>=121&&s.results&&!s.finished
export const canAsk=s=>quietDay(s)&&s.met&&!s.replyStep&&s.missed<7
export function benchMessage(s){
 const r=bankState(s)
 if(!canAsk(s)||r.asked)return false
 if(s.pending){line(s,false,s.pending.body);s.pending=null}
 line(s,false,'你今天在干嘛？','bench')
 r.asked=true
 return true
}
export function benchReply(s,i){
 const r=bankState(s)
 if(!canAsk(s)||!r.asked||r.answer>=0||!benchAnswers[i])return
 line(s,true,benchAnswers[i])
 r.answer=i
 if(i<4){
  const lines=['终于可以把闹钟关掉了。记得吃点东西。','今天也去？那你先练，晚上聊。','我也是。第一次觉得星期三有点长。','我也刚好想去河边。要不要一起走走？']
  line(s,false,lines[i])
 }
 if(i===4)remember(s,'wait','八月五日。我坐在那把长椅上，把「我在等你」四个字发了出去。')
 return i===4?'return':i===3?'invite':'chat'
}
export function reunion(s){
 const r=bankState(s)
 if(r.returned)return
 r.returned=true
 remember(s,'bottles','身后传来熟悉的声音。她穿着平常跑步的衣服，手里是两瓶水。')
 earn(s,'星期三的惯性');grow(s,{trust:3,heart:2})
}
export function askAugust(s){
 const b=bankState(s)
 if(!quietDay(s)||!s.met||s.missed>=7||s.replyStep||b.dateAsked)return false
 if(b.answer===3)line(s,true,'好，就在桥下的长椅前见。')
 else{
  line(s,true,'一起去鸭川散散步吗？这回不计时。')
  line(s,false,bond(s)>2?'好啊。我把跑表留在家里。':'好，还是那把长椅？')
 }
 b.dateAsked=true
 return true
}
// A single one-dimensional packing problem in metres. Inserting a couple
// propagates only the necessary outward displacement to its neighbours.
export function spacing(s){
 const seen=bankState(s),pitch=3.76,origin=36.42
 const state={pitch,origin,seats:[-2*pitch,-pitch,pitch,pitch*2],actual:[-2*pitch,-pitch,pitch,pitch*2],
  mine:0,chosenAt:0,target:0,chosen:false,comment:'',shift:0,waiting:0,touches:0}
 function nearest(){
  const a=state.seats[1],b=state.seats[2],x=state.target
  return [x-a,b-x]
 }
 function nudge(dir){
  const a=state.seats
  state.target=dir===0?(a[1]+a[2])*.5:dir<0?max(a[1]+1.524,state.target-.564):min(a[2]-1.524,state.target+.564)
 }
 function near(dir){
  state.target=dir<0?state.seats[1]+1.697:state.seats[2]-1.697
 }
 function sit(){
  if(state.waiting>0)return false
  state.chosen=true;state.chosenAt=state.target;seen.seatSeen=true
  const [a,b]=nearest(),x=state.target,A=state.seats.slice()
  let moved=false
  if(min(a,b)<pitch*.758&&state.touches<4){
   const side=a<b?-1:1
   if(side>0){
    A[2]=x+pitch;A[3]=max(A[3],A[2]+pitch)
   }else{
    A[1]=x-pitch;A[0]=min(A[0],A[1]-pitch)
   }
   state.touches++;seen.moved++;moved=true
   state.comment=state.touches===1?'隔壁两个人没说话，默默挪开了一点。':'凛　「你是不是，故意坐过去的？」'
   if(seen.moved>=2&&earn(s,'鸭川秩序破坏者'))state.comment='凛忍住笑。　隐藏成就「鸭川秩序破坏者」'
  }else if(abs(a-b)<.314){
   state.comment=s.finished&&s.ending===0?'这一次，轮到我们坐在正中间了。':'凛　「原来坐在这里，也有标准答案。」'
   if(!seen.spaced){seen.spaced=true;grow(s,{stress:-4,trust:1})}
  }else state.comment=state.touches>=4?'凛　「好啦，给人家留点地方。」':'凛　「这里也不错。你看，船过去了。」'
  state.seats=A;state.waiting=moved?1.962:1.041
  return true
 }
 function tick(dt){
  state.waiting=max(0,state.waiting-dt)
  if(state.chosen)state.mine+=(state.chosenAt-state.mine)*min(1,dt*4.48)
  for(let i=0;i<4;i++)state.actual[i]+=(state.seats[i]-state.actual[i])*min(1,dt*3.67)
 }
 return {state,nearest,nudge,near,sit,tick}
}

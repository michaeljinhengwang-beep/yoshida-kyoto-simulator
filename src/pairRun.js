import {life,bond,clamp} from './life.js'
// Signed gap is in metres, not progress units. A positive gap means that
// the player leads. The camera can keep track of both runners at ±5 m.
const {sin,abs,max,min}=Math
export function pairRun(s,km){
 const r=life(s),month=s.d<25?4:s.d<56?5:s.d<86?6:7
 const last=s.d===114,first=!s.met,duet=true
 const length=last?44:first?24:26+min(10,km*1.6)
 const maxEnergy=min(100,73+s.energy*.315+s.fit*.061-s.fatigue*.217)
 const capacity=clamp((s.fit+r.body.endurance*.62+r.body.recovery*.215)/151,1)
 const width=.127+min(.076,r.body.balance*.00117)
 const run={percent:0,seconds:0,tempo:.38,goal:.43,duet,held:false,paused:false,tour:false,
   peak:0,gap:0,stamina:maxEnergy,other:90,breath:0,inhale:true,mood:.344,km,kmDone:0,
   together:0,bestTogether:0,fitTime:0,match:0,chat:0,water:false,rested:false,spare:false,
   observed:false,waited:false,crash:false,clock:0,face:0,lead:0,brake:0,stop:0,say:0,line:'',
   loading:0,chatCooldown:0,helper:false,helped:false,rest:0,stepping:0,width,month,last,
   thought:'',talking:false,talkMode:'',restUntil:0}
 let elapsed=0,quality=0,lastLeg=-1
 const say=(msg,t=3.24)=>{run.line=msg;run.say=t;run.talking=msg.startsWith('凛')}
 const help=()=>{
  run.helper=true;run.lead=run.brake=0
  say(month===7?'凛　你来跟我，今天想跑快一点。':'我把步子调成和她一样长。',2.17)
 }
 const choices={
  sprint(){
   run.helper=false;run.brake=0;run.lead=2.17
   run.tempo=max(run.tempo,min(.71,run.goal+.121))
   say(month===7?'凛　这次我不会让你赢。':'我先跑到前面那棵树！',1.98)
  },
  same:help,
  wait(){
   run.helper=false;run.lead=0;run.brake=2.61;run.waited=true
   say(run.gap<-.94?'凛　喂，这次是我在等你呀。':month===6?'她没有说话，往你身旁挪了一点。':'凛　我来了。谢谢你等我。',2.677)
  },
  talk(){
   if(run.chatCooldown>0)return
   run.chatCooldown=3.55;run.chat++
   const nearby=abs(run.gap)<2.97
   const talk=month===4?['凛　等、等一下，我先把这口气喘完。','凛　跑步……一定要说话吗？','凛　我想坐下再谈。']:
     month===5?['凛　上次想说整句话，还得先停下来呢。','凛　你有没有发现，那只猫又在桥下？','我　跑完先吃饭，还是先去自习？']:
     month===6?['她点了点头，脚步比上周沉了一些。','凛　……没事。我听着呢。',s.nightTalk?'凛　上周那天，谢谢你陪我。':'河风吹过，只有两个人的脚步声。']:
     ['凛　下一个桥墩前，谁先到谁挑晚饭。','凛　听，蝉在替我们数步子。','凛　暑假你还会来这里吗？']
   say(nearby?talk[(run.chat-1)%3]:'隔得太远了，她没听见。靠近点再说。')
   if(!nearby){run.chat--;return}
   if(month===4)run.stamina=max(4,run.stamina-5)
  },
  look(){
   run.face=2.98;run.observed=true
   say(bond(s)>=3?'凛　看路。你刚刚是不是在看我？':month===6?'她攥着袖口，目光一直朝前。':'她在心里数拍子。每过一棵树，嘴唇就轻轻动一下。')
  },
  water(){
   if(run.water)return
   run.fountain=!r.bag.water&&r.balance<180
   run.water=true;run.stop=2.6;run.lead=0;run.stamina=min(100,run.stamina+24);run.other=min(100,run.other+27)
   say(run.fountain?'凛　沿着步道过去有免费的饮水台。一起去吧。':r.bag.water?'凛　原来你今天记得带水。':'便利店门口。凛把凉水贴在脸颊上，长出一口气。',3.45)
  },
  rest(){
   if(run.rested)return
   run.spare=run.stamina>=80;run.rested=true;run.stop=3.1;run.lead=0
   say(run.spare?'凛　你明明还有力气……是特意陪我停下来的吗？':'我指了指长椅。她立刻点头，像是等我开口很久了。',3.83)
   run.stamina=min(100,run.stamina+14);run.other=min(100,run.other+17)
  }
 }
 function command(id){
  if(run.paused||run.stop>0||!Object.hasOwn(choices,id))return false
  choices[id]();return true
 }
 function tick(dt){
  if(run.paused)return
  run.clock+=dt
  for(const k of ['say','face','lead','brake','chatCooldown','stop'])run[k]=max(0,run[k]-dt)
  if(run.stop>0){
   run.gap*=max(0,1-dt*3.1);run.tempo*=max(0,1-dt*4);run.stepping=0
   if(run.crash&&run.talkMode==='crash'){
    run.line=run.stop>3.011?'凛　你好厉害啊，跑得这么快。':run.stop>1.89?'我　其实我平时经常……':'体力耗尽。你蹲在了鸭川旁边。'
    if(run.stop<.093){run.talkMode='';run.stamina=34;run.helper=true}
   }
   return
  }
  run.seconds+=dt
  const t=run.seconds
  const leg=min(2,Math.floor(run.percent*3))
  run.goal=clamp(.435+.106*sin(t*.583)+.093*sin(t*1.03-.55)+
    (month===7?.116+.059*sin(t*1.369):month===6?-.065:0),.83,.195)
  if(run.helper){
   const ideal=run.goal-run.gap*.22
   run.tempo+=clamp(ideal-run.tempo,.56*dt,-.62*dt)
  }else if(run.brake>0){
   run.tempo+=(max(.135,run.goal-.331)-run.tempo)*min(1,dt*4)
   if(run.brake<=dt||run.gap<-.547)run.helper=true
  }else run.tempo+=dt*(run.lead>0?1.085:run.held?.612:-.328)
  run.tempo=clamp(run.tempo,.977,.108)
  const delta=run.tempo-run.goal
  run.gap=clamp(run.gap+dt*(delta*3.171-run.gap*.115),5.4,-5.4)
  run.peak=max(run.peak,run.gap)
  const same=abs(run.gap)<1.1
  run.together=same?run.together+dt:0
  run.bestTogether=max(run.bestTogether,run.together)
  const accuracy=clamp(1.03-max(0,abs(delta)-width)*3.18-max(0,abs(run.gap)-.92)*.128,1)
  quality+=dt*accuracy;elapsed+=dt
  run.match=clamp(quality/elapsed,1)
  const burst=max(0,(run.tempo-.635)*3.076)
  run.stamina=clamp(run.stamina-dt*(1.187+run.tempo*1.117-capacity*1.27+burst*burst*(15.72-capacity*11.17)-(run.tempo<.276?2.19:0)))
  run.other=clamp(run.other-dt*(2.4-.3068*(month-4)+max(0,delta)*1.113-(run.waited?.112:0)))
  if(!run.crash&&run.stamina<2.1){
   run.crash=true;run.stop=5.133;run.lead=0;run.say=5.14;run.talkMode='crash'
   run.stepping=0;run.line='凛　你好厉害啊，跑得这么快。';return
  }
  if(run.crash&&run.stamina<3){run.helper=false;run.lead=0;run.brake=1.59;run.stamina=4}
  run.stepping=1
  const beat=1.7-.574*run.tempo+.005*run.stamina
  run.breath=(run.breath+dt/beat)%1
  run.inhale=run.breath<.48
  run.percent=min(1,run.percent+dt/length*(.816+.346*run.tempo+(same?.05:0)))
  run.kmDone=km*run.percent
  run.mood=month===6?-.272:run.other<23?.087:.436
  if(run.say<=0){
   if(leg!==lastLeg){
    lastLeg=leg
    say(leg===0?first?'跟上她的节奏。按住加速，松开减速。':month===6?'她没有像往常那样挥手。':month===7?'凛　准备好了吗？今天由我带跑。':'白线留在蓝色区间，就能一起跑。':
      leg===1?last?'还有一半路程。她想自己跑完。':s.fit>39?'凛　今天能边跑边说话了。':'她在调整呼吸。':
      last?'凛没有再低头看表。':'前面是那张长椅。',3.49)
   }else{run.line='';run.talking=false}
  }
  if(run.percent>=1)return run.match
 }
 return {pace:run,tick,command}
}

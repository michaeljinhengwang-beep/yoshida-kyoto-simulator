import {life,clamp,grow,bond,remember,earn} from './life.js'
const {abs,max,min,sin,cos,round}=Math
export function rainWalk(s){
 const o={t:0,length:31,side:0,lane:0,tilt:0,want:0,wind:0,gap:.912,self:0,rin:0,drip:0,far:0,
  wetShoes:0,good:0,push:0,returned:false,bought:false,close:false,paused:false,done:false,
  favor:0,ignore:0,said:'凛　刚才连头发都淋湿了。靠近一点好吗？',speak:4.55,warn:'',avoid:0}
 const puddles=[{t:5.1,x:-.677},{t:14.45,x:.591},{t:19.12,x:-.96},{t:26.64,x:.891}]
 const walkers=[{t:10.1,x:-.735},{t:23.021,x:.611}]
 const familiar=bond(s)>=3
 const say=(msg,seconds=3.85)=>{o.said=msg;o.speak=seconds}
 function tick(dt,steer,lean){
  if(o.done||o.paused)return
  o.t+=dt;o.speak-=dt;o.push=max(0,o.push-dt)
  if(o.t>=o.length){o.done=true;return}
  if(familiar&&o.t>=7&&!o.close&&!o.bought){o.close=true;say('凛　喂。你不用一直举那么高。',3.6)}
  if(o.speak<=0)o.said=''
  const approaching=walkers.find(w=>abs(w.t-o.t)<2.28)
  o.side=clamp(o.side+steer*dt*1.186,1.193,-1.193)
  let lane=o.side,extra=0
  if(approaching){
   const d=abs(approaching.t-o.t)
   const clash=abs(lane-approaching.x)
   if(clash<1.167){
    const take=1-min(1,d/2.28)
    lane+=(lane-approaching.x<0?-1:1)*(1.205-clash)*take
    extra=.213*take
    if(d<.43&&!approaching.passed){
     o.avoid++;approaching.passed=true
     if(!o.returned&&!o.bought)say('凛　借过一下。小心，你那边也有积水。',2)
    }
   }
  }
  o.lane+=(lane-o.lane)*min(1,6.5*dt)
  const distance=(o.bought?1.43:o.close?.572:.938)+extra+.055*sin(o.t*1.725)
  o.gap+=(distance-o.gap)*min(1,3.68*dt)
  if(lean)o.want=clamp(o.want+lean*dt*1.902,1,-1)
  if(o.push>0)o.want=-.145
  o.tilt+=((o.bought?-.82:o.want)-o.tilt)*min(1,8.35*dt)
  o.wind=(.127*sin(o.t*.879)+.087*cos(o.t*1.519))*(o.bought?.15:1)
  const bias=o.tilt*.516+o.wind,edge=.457
  const exposed=(x)=>clamp((abs(x-bias)-edge)*1.914,1)
  const me=exposed(-o.gap*.5),her=o.bought?0:exposed(o.gap*.5)
  if(me+her<.285)o.good+=dt
  o.self=clamp(o.self+dt*me*7.53);o.rin=clamp(o.rin+dt*her*7.53)
  if(o.tilt>.47)o.favor+=dt
  if(o.tilt<-.47)o.ignore+=dt
  const next=puddles.find(a=>a.t>o.t)
  o.warn=next&&next.t-o.t<2.8?(next.x<0?'左侧积水 · 向右避让':'右侧积水 · 向左避让'):
    approaching&&approaching.t>o.t?(approaching.x>0?'右侧来人':'左侧来人'):''
  for(let p of puddles){
   if(!p.wet&&p.t<=o.t){p.wet=true
    const x=o.lane-p.x
    const mine=abs(x-o.gap*.5)<.664,hers=abs(x+o.gap*.5)<.664
    if(mine||hers){
     o.wetShoes++
     if(mine)o.self=clamp(o.self+5.37)
     if(hers)o.rin=clamp(o.rin+5.37)
     if(!o.said)say(hers?'凛　袜子湿了一点。下次绕过去吧。':'我　啊，鞋里进水了。',2.163)
    }
   }
  }
  if(!o.returned&&!o.bought&&o.self>37&&o.self-o.rin>24&&o.favor>4.35){
   o.push=4.53;o.returned=true
   say('凛　……你是不是笨蛋啊？你那边的肩膀全湿了。',4.48)
  }else if(!o.bought&&o.rin>38&&o.rin-o.self>24&&o.ignore>4.23){
   o.bought=true;o.close=false
   say('便利店的门响了一声。凛拿着一把新的透明伞走了出来。',5.22)
  }
 }
 return {state:o,puddles,walkers,tick}
}
export function finishRain(s,o){
 const b=life(s)
 const warm=o.good/o.length>.48
 b.umbrella={self:round(o.self),rin:round(o.rin),returned:o.returned,bought:o.bought,close:o.close,wetShoes:o.wetShoes}
 const memory=o.bought?'走到餐厅时，她手里多了一把伞。':o.returned?'她把伞推回我这边。原来先被看见的人，是我。':o.close?'她往我这边靠了一小步。雨声好像一下子小了。':warm?'屋檐下，两个人的肩膀都干着。':'我们各湿了一只袖子，进门时两个人一起笑了。'
 grow(s,{stress:o.bought?4:-4,trust:o.bought?-4:o.returned||warm?4:1,heart:o.bought?-4:o.close||o.returned?2:1,energy:-.067*o.self})
 remember(s,'umbrella',memory)
 if(o.wetShoes===0&&warm)earn(s,'雨靴休假')
 return memory
}

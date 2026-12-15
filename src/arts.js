import * as T from 'three'
import {realm} from './arena.js'
import {effects} from './pulse.js'
import {infinity,INTRO} from './infinity.js'
import {garden,GARDEN} from './garden.js'
import {limitless,beats} from './limitless.js'
import {shadows,signs} from './shadows.js'
import {soundStage} from './domainAudio.js'
export const heroes=[
 ['五条悟','苍','赫','虚式 · 茈','无量空处','J / K / L 蓄力，空格直接发射。F 飞行。'],
 ['伏黑惠','玉犬 · 浑','鵺','满象','嵌合暗翳庭','G 展开影庭。领域内式神随暗影再次出击。'],
 ['虎杖悠仁','逕庭拳','黑闪','解','领域展开','短距离出拳，逕庭拳带有两段冲击。']
]
const {sin,cos,min,max}=Math,V=T.Vector3,$=s=>document.querySelector(s)
const msg=(e,t)=>{if(e.textContent!==t)e.textContent=t}
const commands=['J','K','L','G']
const palettes=[[0x209dff,0xff253c,0xc548ff],[0x8aafff,0xbe76ff,0x378efe],[0x37d7d8,0xff132c,0xff814c]]
export function battle({scene,strikeLight,physics,crowd,focus,camera,player,P,profile,toast,aim,barrier,restore,prepare,tier}){
 const h=profile-10,role=heroes[h],hud=$('#arts'),bar=$('#moves'),note=$('#style')
 const fx=effects(scene,strikeLight),cd=[0,0,0],origin=new V()
 const env={scene,player,strikeLight,camera,origin,tier,prepare}
 const show=h===0?infinity(env):h===1?garden(env):null
 const recital=h===0?limitless(env):h===1?shadows(env):null
 const length=h===1?GARDEN:INTRO
 const audio=soundStage(h)
 let shot=null,charging=false
 const controls=commands.map((v,i)=>'<button data-move="'+v+'"><kbd>'+v+'</kbd><span>'+role[i+1]+'</span><s></s></button>').join('')
 bar.innerHTML=controls+(h===0?'<button data-move="F"><kbd>F</kbd>飞行</button>':'')
 const parts=[...bar.querySelectorAll('s')],domain=bar.querySelector('[data-move=G] span'),fly=bar.querySelector('[data-move=F]')
 hud.hidden=false
 let elapsed=2,since=0,clock=0,spell='J',stage=null,view=0,late=[],readout=0,sequence=false
 function play(on){
  sequence=on
  hud.classList.toggle('cinema',on)
  $('#hud').classList.toggle('showing',on)
 }
 function unframe(){
   if(!charging)return
   charging=false;recital.release()
   if(stage)show.cover(false)
   play(false);focus(false,!!stage)
 }
 function abort(){
   if(!shot)return
   unframe();recital.stop();audio.cast(-1);shot=null
   elapsed=2;strikeLight.intensity=0
 }
 function end(silent=false){
  abort()
  if(!stage)return
  play(false)
  if(show)show.leave()
  else stage.dispose()
  stage=null;audio.end();fx.clear();late=[]
  restore(origin);barrier(false);elapsed=2;since=0;readout=0
  domain.textContent=role[4];if(fly)fly.hidden=false
  if(!silent)toast('领域解除　·　已回到原处',1190)
 }
 function reset(){
  end(true);fx.clear();late=[];cd.fill(0);elapsed=2;readout=0;since=0
 }
 function enter(yaw){
  origin.copy(P);view=yaw;fx.clear();late=[];spell='G';elapsed=since=0
  cd.fill(0)
  stage=show||realm(scene,origin,yaw,profile)
  barrier(true);aim(yaw,.023)
  if(show){show.enter(yaw);play(true);audio.start()}
  else{
   fx.burst(P.clone().add(new V(0,1,0)),palettes[h][1],2.18,false,.76)
   audio.open(h)
   toast('领域展开　·　'+(h===2?role[0]:role[4]),1650)
  }
  domain.textContent='解除领域';if(fly)fly.hidden=true
  readout=0
 }
 function reveal(){
  if(!sequence)return
  if(charging){
   shot.t=max(shot.t,shot.cut)
   unframe();elapsed=.168;audio.cast(shot.t,shot.name);return
  }
  play(false);since=max(since,length);elapsed=since
  show.reveal();aim(view,.023)
  audio.sync(since);readout=0
 }
 function strike(j,yaw,pitch){
  spell=commands[j];elapsed=0
  const style=''+profile+spell,col=palettes[h][j]
  cd[j]=[.71,1.75,3.12][j]*(stage?.72:1)
  const v=new V(sin(yaw),0,-cos(yaw))
  const lead=P.clone();lead.y+=1.319
  const reach=[[13.8,16.25,18.7],[6.927,8.753,9.241],[1.483,1.636,5.35]][h][j]
  // A cast follows the view. Clamp at the first piece of architecture,
  // before placing the palm and burst, so a nearby wall never swallows it.
  const desired=new V(v.x,Math.tan(T.MathUtils.clamp(pitch,-.88,.88)),v.z).normalize()
  const endPoint=lead.clone().addScaledVector(desired,reach)
  let range=reach
  if(!stage)range=max(.056,min(range,physics.rayDist(lead,endPoint,.057,.02)-.048))
  else if(desired.y<0)range=min(range,(origin.y+.04-lead.y)/desired.y)
  const dest=stage?lead.clone().addScaledVector(desired,max(.056,range)):crowd.aim(lead,desired,max(.056,range),style)
  if(!stage&&h!==0)range=lead.distanceTo(dest)
  const start=lead.clone().addScaledVector(desired,min(.56,range*.416))
  start.x-=v.z*.201;start.z+=v.x*.201
  if(recital){
   fx.clear();late=[]
   const config=(h===0?beats:signs)[spell]
   cd[j]=config.cut+config.tail
   shot={...config,style,kind:spell,start,lead,dest,t:0,last:0,landed:false}
   if(stage)show.cover(true)
   charging=true;focus(true,!!stage);play(true)
   recital.begin(shot);audio.cast(0,shot.name)
   return
  }
  const size=(j===2?1.37:.931)*Math.min(1,.26+range*.54)
  audio.strike(h,j)
  fx.fire(start,dest,style,col,()=>{
    fx.burst(dest,col,size,style==='12K')
    if(!stage)crowd.hit(lead,dest,style,[[0,0,0],[.599,.741,1.185],[.437,.648,.645]][h][j])
    if(style==='12J')late.push([clock+.209,()=>fx.burst(dest,col,size*.739)])
  })
 }
 function press(k,yaw,pitch=0){
  if(k==='G'){abort();if(stage)end();else enter(yaw);return}
  if(sequence){if(k==='Space')reveal();return}
  let i=commands.indexOf(k)
  if(i<0||cd[i]>.001||elapsed<.232||shot&&shot.t<shot.cut+shot.travel+.16)return
  abort()
  strike(i,yaw,pitch)
 }
 function tick(dt){
  clock+=dt;elapsed+=dt;audio.retry()
  for(let j=0;j<3;j++)cd[j]=max(0,cd[j]-dt)
  if(stage){
   since=audio.align(since+dt,length)
   if(sequence&&!charging&&since>=length)reveal()
   stage.update(since)
   if(show)audio.sync(since)
  }
  fx.run(dt)
  if(shot){
    const q=shot
    q.t=audio.align(q.t+dt,q.cut,true)
    if(charging&&q.t>=q.cut)reveal()
    audio.cast(q.t,q.name)
    if(!charging){
      const s=q.t-q.cut,f=min(1,s/q.travel),radius=h===1?q.radius*.69:q.kind==='L'?1.19:q.kind==='J'?.809:.42
      if(!stage){
        if(f>q.last){
          // Sweep only the visible section of this frame, from palm to impact.
          const previous=q.last?q.start.clone().lerp(q.dest,q.last):q.lead
          crowd.hit(previous,q.start.clone().lerp(q.dest,f),q.style,radius,q.dest)
        }
        if(f>=1&&!q.landed){
          crowd.hit(q.dest,q.dest,q.style,q.radius)
          q.landed=true
        }
        if(!h&&q.kind==='J'&&q.last===1&&s<1.683)crowd.hit(q.dest,q.dest,q.style,q.radius)
      }
      if(h===1&&f>=1&&q.last<1){
        const col=palettes[1][commands.indexOf(q.kind)]
        fx.burst(q.dest,col,q.radius*1.16)
        if(stage){
          const side=new V().subVectors(q.dest,q.lead).normalize()
          const other=q.dest.clone().add(new V(side.z*2.512,-.91,-side.x*2.512))
          fx.fire(other,q.dest,q.style,col,()=>fx.burst(q.dest,col,.739))
        }
      }
      q.last=f;cd[commands.indexOf(q.kind)]=max(0,q.tail-s)
      strikeLight.color.set(palettes[h][commands.indexOf(q.kind)])
      strikeLight.position.lerpVectors(q.start,q.dest,f)
      strikeLight.intensity=min(1,q.start.distanceTo(q.dest)/4)*(f<1?19:49*Math.exp(-6*(s-q.travel)))
      if(s>=q.tail)abort()
    }
  }
  for(let i=late.length-1;i>=0;i--)if(late[i][0]<=clock)late.splice(i,1)[0][1]()
  readout-=dt
  if(readout<=0){
   readout=.057
   msg(note,role[0]+(stage?'　／　'+role[4]:''))
   for(let i=0;i<3;i++)msg(parts[i],cd[i]>.019?cd[i].toFixed(1):'')
  }
 }
 reset()
 return {
  tick,press,reset,origin,show,project(){
    if(sequence&&!charging)show.view(since)
    else if(stage&&show&&!charging)show.sync()
    if(shot)recital.paint(shot)
  },
  get cutTime(){return charging?shot.t:since},get shotTime(){return shot?.t??-1},
  get cast(){return sequence?1:min(1,elapsed/.18)*max(0,min(1,((spell==='G'?1.1:.53)-elapsed)/.31))},
  get skill(){return spell},get active(){return !!stage||!!shot||fx.busy||elapsed<1},
  get inDomain(){return !!stage},get cinematic(){return sequence},get since(){return since},
  pause(v){audio.pause(v)},wake(){audio.wake()},
  get muted(){return audio.muted},mute(){audio.toggle()},
  dispose(){reset();fx.dispose();recital?.dispose();show?.dispose();audio.dispose();hud.hidden=true;bar.replaceChildren()}
 }
}

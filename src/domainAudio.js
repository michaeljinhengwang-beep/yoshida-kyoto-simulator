// The envelope follows simulation time. When an animation is skipped or
// paused, never let an earlier chant leak into the next scene.
import base from './fathomSound.js'
import extra from './newCues.js'
import shikigami from './shadowSound.js'
const tracks={...base,...extra,...shikigami}
let ac,bus,decoded=null,muted=false
try{muted=localStorage.getItem('yoshida.sound.off')==='1'}catch{}
function wake(){
 if(muted)return
 try{
   if(!ac){
    const Context=window.AudioContext||window.webkitAudioContext
    ac=new Context({latencyHint:'interactive'})
    bus=ac.createGain();bus.gain.value=.81;bus.connect(ac.destination)
    decoded={}
    for(let [id,mp3] of Object.entries(tracks)){
     const raw=atob(mp3),buf=new Uint8Array(raw.length)
     for(let i=0;i<buf.length;i++)buf[i]=raw.charCodeAt(i)
     ac.decodeAudioData(buf.buffer).then(data=>{decoded[id]=data},e=>console.warn('音轨解码失败',id,e.message))
    }
   }
   // A touch becomes an activation on release in some mobile browsers.
   // WebKit also uses "interrupted" after another app takes the audio route.
   if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{})
 }catch(e){console.warn('无法初始化音轨',e.message)}
}
export function soundStage(h){
 const ink=h===1,enter=ink?8.5:12.387,until=ink?10.8:16
 let purple=null,shot=-1,name='purple',pending=null
 let on=false,paused=false,elapsed=0,live=new Set(),cue=null,loop=null
 wake()
 function fade(v,r=.034){
   if(!v||v.retired)return
   v.retired=true
   const now=ac.currentTime
   v.gain.cancelScheduledValues(now)
   v.gain.setTargetAtTime(0,now,r*.247)
   try{v.node.stop(now+r)}catch{}
   // A rapid scene change can discard the old source wrapper before
   // 'ended' is delivered. Hold it until the short audio ramp has elapsed.
   v.timer=setTimeout(v.unlink,Math.ceil(1000*r)+98)
 }
 function voice(key,vol=1,offset=0,rate=1,attack=.013,repeat=false){
   const buffer=decoded?.[key]
   if(muted||paused||ac?.state!=='running'||!buffer||offset>=buffer.duration&&!repeat)return
   const node=ac.createBufferSource(),f=ac.createGain(),at=ac.currentTime
   node.buffer=buffer;node.loop=repeat;node.playbackRate.value=rate
   node.connect(f);f.connect(bus)
   f.gain.value=0;f.gain.linearRampToValueAtTime(vol,at+attack)
   const handle={node,gain:f.gain,started:at-offset,repeat}
   handle.unlink=()=>{
     if(!live.delete(handle))return
     clearTimeout(handle.timer);node.onended=null
     node.disconnect();f.disconnect()
   }
   node.onended=handle.unlink
   node.start(at,offset%buffer.duration)
   live.add(handle);return handle
 }
 function stop(){pending=null;for(let v of live)fade(v);cue=loop=purple=null}
 // Never rewind a line to compensate for a slow frame or shader compilation.
 // The cinematic may catch up to its sound until the end of the close-up.
 function align(t,limit,attack=false){
   const v=attack?purple:cue
   if(!v||t>=limit||paused||muted||ac.state!=='running')return t
   const position=ac.currentTime-v.started
   return position>t+.09?Math.min(limit,position):t
 }
 function effect(key,gain,rate){
   if(muted||paused)return
   wake()
   pending={key,gain,rate,at:performance.now()}
   retry()
 }
 function retry(){
   if(!pending)return
   const {key,gain,rate,at}=pending
   if(performance.now()-at>280||voice(key,gain,0,rate))pending=null
 }
 function sync(s){
   let skip=s-elapsed>.36&&(!cue||Math.abs(ac.currentTime-cue.started-s)>.2)
   elapsed=s
   if(!on||paused||muted||ac?.state!=='running')return
   if(skip){fade(cue);cue=null;fade(loop);loop=null}
   if(s<until-.028){
    if(cue&&s-(ac.currentTime-cue.started)>.2){fade(cue);cue=null}
    if(!cue)cue=voice(ink?'garden':'intro',1,s,1,.017)
   }
   if(s>=enter&&!loop)loop=voice(ink?'ink':'loop',.771,s-enter,1,s>enter+.96?.588:until-enter,true)
 }
 function cast(t,id=name){
   if(id!==name){fade(purple);purple=null;name=id}
   shot=t
   if(t<0||t>=(decoded?.[name]?.duration??8)){fade(purple);purple=null;return}
   if(muted||paused||ac?.state!=='running')return
   if(purple&&t-(ac.currentTime-purple.started)>.2){fade(purple);purple=null}
   if(!purple)purple=voice(name,1,t,1,.009)
 }
 function resume(){sync(elapsed);cast(shot)}
 function end(){stop();on=false;elapsed=0;shot=-1}
 function pause(v){if(paused===v)return;paused=v;if(v)stop();else{wake();resume()}}
 function toggle(){
   muted=!muted
   if(muted)stop()
   else{wake();resume()}
   try{localStorage.setItem('yoshida.sound.off',muted?'1':'0')}catch{}
 }
 return {wake,sync,cast,align,retry,end,pause,toggle,dispose:end,get muted(){return muted},
  start(){end();wake();on=true;sync(0)},
  strike(h,j){effect('move'+j,.763,[1,.849,1.191][h])},
  open(h){effect('move2',.896,h===1?.686:.839)}
 }
}

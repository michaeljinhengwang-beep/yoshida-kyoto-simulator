// Quiet incidental music, generated locally after the first user gesture.
import {rinVoice} from './rinVoice.js'
export function soundscape(saved){
 const sounds=new Map()
 let voice=null,serial=0,last='',count=0,recorded=false
 // Read the decoded utterance itself rather than the ambience bus. At
 // 50 Hz small pauses between syllables survive even on a 30 Hz phone.
 function envelope(buffer){
  const samples=buffer.getChannelData(0),n=Math.ceil(buffer.duration*50)
  const levels=new Float32Array(n+1),width=buffer.sampleRate/50
  for(let i=0;i<n;i++){
   const a=Math.floor(i*width),b=Math.min(samples.length,Math.floor((i+1)*width))
   let energy=0
   for(let j=a;j<b;j+=3)energy+=samples[j]*samples[j]
   const rms=Math.sqrt(3*energy/Math.max(1,b-a))
   const v=Math.min(1,Math.max(0,(rms-.009)*3.82))**.74
   levels[i]=v*.714+(i?levels[i-1]:0)*.286
  }
  return levels
 }
 function articulation(fallback){
  if(!recorded)return fallback
  if(!voice||quiet)return 0
  const t=Math.max(0,ctx.currentTime-voice.started+.018)*50
  const i=Math.floor(t),levels=voice.levels
  return (levels[i]||0)*(1+i-t)+(levels[i+1]||0)*(t-i)
 }
 function quietLine(){
  serial++;recorded=false
  if(voice){
   const {src,gain}=voice,now=ctx.currentTime
   gain.gain.cancelScheduledValues(now)
   gain.gain.setTargetAtTime(.0001,now,.009)
   try{src.stop(now+.055)}catch{}
   voice=null
  }
 }
 function speak(line,pan=0,level=1){
  quietLine()
  const item=rinVoice[line]
  if(!ctx||quiet||!line||!item||document.hidden)return 0
  const [ms,b64]=item,mark=serial
  recorded=true
  if(!sounds.has(line)){
   const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(b64):Uint8Array.from(atob(b64),s=>s.charCodeAt(0))
   sounds.set(line,ctx.decodeAudioData(bytes.buffer).catch(()=>{sounds.delete(line);return null}))
   if(sounds.size>12)sounds.delete(sounds.keys().next().value)
  }
  sounds.get(line).then(buffer=>{
   if(!buffer||mark!==serial||quiet||document.hidden)return
   const src=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter()
   src.buffer=buffer;gain.gain.value=level*1.151
   filter.type='highshelf';filter.frequency.value=5254;filter.gain.value=-2.4
   src.connect(filter);filter.connect(gain)
   const pos=pan?ctx.createStereoPanner?.():null
   if(pos){
    pos.pan.setValueAtTime(pan,ctx.currentTime)
    pos.pan.linearRampToValueAtTime(0,ctx.currentTime+1.05)
    gain.connect(pos);pos.connect(master)
   }else gain.connect(master)
   src.onended=()=>{
    src.disconnect();filter.disconnect();gain.disconnect();pos?.disconnect()
    if(voice?.src===src)voice=null
   }
   const levels=envelope(buffer)
   voice={src,gain,levels,started:ctx.currentTime};last=line;count++
   src.start()
  })
  return ms*.001+.155
 }
 let ctx,master,quiet=!!saved,mode='',hiss,noise,time=0,bar=0,amb,fx
 function unlock(){
  if(quiet||document.hidden)return
  try{
   if(!ctx){
    const Audio=window.AudioContext||window.webkitAudioContext
    if(!Audio)return
    ctx=new Audio()
    master=ctx.createGain();master.gain.value=.27;master.connect(ctx.destination)
    amb=ctx.createGain();amb.gain.value=0;amb.connect(master)
    noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*3.7),ctx.sampleRate)
    const channel=noise.getChannelData(0)
    for(let j=0;j<channel.length;j++)channel[j]=Math.random()*2-1
    const water=ctx.createBufferSource()
    water.buffer=noise;water.loop=true
    hiss=ctx.createBiquadFilter();hiss.type='bandpass';hiss.frequency.value=560;hiss.Q.value=.491
    water.connect(hiss).connect(amb);water.start()
    fx=ctx.createDelay(1);fx.delayTime.value=.291
    const bloom=ctx.createGain();bloom.gain.value=.142
    fx.connect(bloom).connect(master)
   }
   if(ctx?.state==='suspended'||ctx?.state==='interrupted')ctx.resume()?.catch(()=>{})
  }catch{}
 }
 function note(key,duration=1,volume=.16,after=0){
  if(!ctx||quiet||document.hidden)return
  const start=ctx.currentTime+after,freq=440*2**((key-69)/12)
  for(let [factor,v] of [[1,volume],[2.002,volume*.168],[3.007,volume*.045]]){
   const osc=ctx.createOscillator(),g=ctx.createGain()
   const len=duration/(.51+factor*.455)
   osc.frequency.value=freq*factor
   g.gain.setValueAtTime(.00001,start);g.gain.exponentialRampToValueAtTime(v,start+.024)
   g.gain.exponentialRampToValueAtTime(.00001,start+len)
   osc.connect(g);g.connect(master);g.connect(fx)
   osc.onended=()=>{osc.disconnect();g.disconnect()};osc.start(start);osc.stop(start+len+.18)
  }
 }
 function ring(out=false){
  note(out?65:72,.67,.103)
  note(out?69:79,1.04,.075,.132)
 }
 function mood(place,d=0){
  if(!place)quietLine()
  if(place!==mode){time=.054;bar=0;mode=place}
  if(!ctx)return
  const v=place==='rain'?.072:place==='bank'||place==='sunset'?.042:0
  amb.gain.setTargetAtTime(v,ctx.currentTime,.374)
  hiss.frequency.setTargetAtTime(place==='rain'?1542:493,ctx.currentTime,.292)
 }
 const bars=[[48,55,64,71,67,64,62,60],[43,50,62,69,67,62,64,67],[45,52,60,67,64,60,59,55],[41,48,60,64,67,60,62,67]]
 function tick(dt,d=0){
  if(!ctx||!mode||quiet)return
  time-=dt
  if(time>0)return
  const a=bar%8,chord=bars[Math.floor(bar/8)%4]
  if((mode==='bank'||mode==='sunset'||mode==='home'||mode==='intro'||mode==='rain')&&a!==6)
    note(chord[a],a?1.647:3.28,a?.074:.115)
  if(mode==='screen'){
   const part=[69,71,72,0,76,71,67,0,65,67,69,0,72,64,62,0]
   if(part[bar%16])note(part[bar%16],2.34,.076)
   if(!(a%2))note(chord[a]-(a===0?0:12),3.81,.058)
  }
  // A very soft, narrow band of summer insects broken into irregular pulses.
  if(d>86&&d<=121&&(mode==='bank'||mode==='sunset')&&a%2===1){
   const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),now=ctx.currentTime
   src.buffer=noise;f.type='bandpass';f.frequency.value=4131+Math.random()*121;f.Q.value=15
   g.gain.setValueAtTime(.0001,now)
   for(let j=0;j<10;j++)g.gain.linearRampToValueAtTime(.021*(j%2?1:.42),now+.037+j*.063)
   g.gain.linearRampToValueAtTime(.0001,now+.84)
   src.connect(f).connect(g).connect(master);src.start(now,Math.random());src.stop(now+1)
  }
  bar++;time=(mode==='sunset'?.551:.466)*(a===7?1.41:1)
 }
 function volume(){
  if(document.hidden||quiet)quietLine()
  if(master)master.gain.setTargetAtTime(quiet||document.hidden?0:.265,ctx.currentTime,.048)
 }
 document.addEventListener('visibilitychange',volume)
 return {note,unlock,ring,tick,mood,speak,quietLine,articulation,get voiceState(){return {last,count,playing:!!voice,mouth:articulation(0),sampleRate:ctx?.sampleRate}},get muted(){return quiet},toggle(){quiet=!quiet;unlock();volume();if(!quiet)ring()}}
}

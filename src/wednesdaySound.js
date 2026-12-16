// Quiet incidental music, generated locally after the first user gesture.
export function soundscape(saved){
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
   if(ctx?.state==='suspended')ctx.resume()?.catch(()=>{})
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
  if(master)master.gain.setTargetAtTime(quiet||document.hidden?0:.265,ctx.currentTime,.048)
 }
 document.addEventListener('visibilitychange',volume)
 return {note,unlock,ring,tick,mood,get muted(){return quiet},toggle(){quiet=!quiet;unlock();volume();if(!quiet)ring()}}
}

// Short original foley cues, auditioned locally. No microphone permissions
// or recorded voices. Each edit rebuilds a ten-second mix on the same bus.
let ctx,bus,noise,playing=[],endTimer
export function stopCut(){
 clearTimeout(endTimer)
 for(const n of playing){
  try{n.stop()}catch{}
  n.disconnect()
 }
 playing=[]
 bus?.disconnect()
}
export function playCut(parts,position=1,gain=1){
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
 if(!Audio||!parts.length)return false
 try{
  stopCut()
  if(!ctx){
   ctx=new Audio()
   noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2),ctx.sampleRate)
   const pcm=noise.getChannelData(0)
   for(let n=0;n<pcm.length;n++)pcm[n]=Math.random()*2-1
  }
  if(ctx.state!=='running')ctx.resume()?.catch(()=>{})
  bus=ctx.createGain()
  bus.gain.value=.34*gain
  bus.connect(ctx.destination)
  const base=ctx.currentTime+.045
  function sound(t,len,vol,from=0,to=0,type='sine',band=2400,q=1.2){
   const envelope=ctx.createGain()
   const src=from?ctx.createOscillator():ctx.createBufferSource()
   const at=base+t
   if(from){
    src.type=type;src.frequency.setValueAtTime(from,at)
    src.frequency.exponentialRampToValueAtTime(to||from,at+.71*len)
    src.connect(envelope)
   }else{
    src.buffer=noise;src.loop=true
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass';filter.frequency.value=band;filter.Q.value=q
    src.connect(filter);filter.connect(envelope)
   }
   envelope.gain.setValueAtTime(.0001,at)
   envelope.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),at+Math.min(.03,.06*len))
   envelope.gain.exponentialRampToValueAtTime(.0001,at+len)
   envelope.connect(bus)
   src.start(at);src.stop(at+len+.01)
   playing.push(src)
  }
  parts.forEach((kind,i)=>{
   const start=parts.length===1?0:[0,3,7][i]
   const f=(...args)=>{const[delay,len,level,...rest]=args
    const v=[[1,.52,.39],[.91,1,.78],[.34,.71,1],[.49,.36,.82]][position]?.[kind]??1
    sound(start+delay,len,v*level,...rest)
    if(position>=2)sound(start+delay+.177,len*1.27,v*level*(position===3?.53:.24),...rest)
   }
   if(kind===0){
    for(const t of [0,.62,1.15,1.62,2.1,2.4,2.66]){
     f(t,.31,.69,142,68);f(t,.17,.25,323,178);f(t,.113,.891,0,0,'',845)
    }
    for(const t of [.84,1.72,2.78])f(t,.22,.087,1256,1724,'triangle')
   }
   if(kind===1){
    for(const t of [.33,.62,1.26,1.48])f(t,.17,.59,0,0,'',1685)
    for(const t of [1.96,2.17,2.55])f(t,.36,.123,1854,2281,'triangle')
    f(3.27,.472,.715,123,86);f(3.34,.552,.38,712,562,'triangle')
    f(3.41,.692,1.04,0,0,'',3464)
   }
   if(kind===2){
    for(let k=0;k<30;k++){
     const u=k/30
     f(.19+u*1.35,1.29,.38*(1-u*.56),0,0,'',546+2130*((k*13)%11)/11,.94)
     if(k%5===0)f(.23+u,.91,.054,293+k*3,472+k*6,'triangle')
    }
    for(const t of [1.42,1.55,1.76,2.12])f(t,.31,.731,0,0,'',2767)
   }
   if(kind===4){
    f(0,3.3,.09,108,107)
    f(.2,2.76,.22,0,0,'',163,3.41)
    for(const t of [.48,1.21,1.9]){f(t,.35,.58,143,69);f(t,.13,.53,0,0,'',850)}
   }
   if(kind===5){
    for(const t of [.19,1.95]){
     f(t,.51,.32,0,0,'',4520,.56)
     f(t+.18,.19,.26,0,0,'',2060,.4)
     f(t+.36,.34,.32,0,0,'',840,1.6)
    }
   }
   if(kind===3){
    for(const [hz,vol] of [[392,.3],[792,.164],[1101,.084],[1592,.064]])f(0,2.63,vol,hz)
   }
  })
  endTimer=setTimeout(stopCut,parts.length===1?4320:10420)
  return true
 }catch{stopCut();return false}
}

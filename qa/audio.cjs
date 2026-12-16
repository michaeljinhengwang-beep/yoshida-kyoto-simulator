// Run after npm run build:pages, with "desktop", "mobile", or "live".
// Verify the shipped MP3s, the actions that start them, and actual bus levels.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto')
const mode=process.argv[2]||'mobile',live=mode==='live',touch=mode!=='desktop'
const mixes={}
for(const file of ['fathomSound','newCues','shadowSound']){
 const s=fs.readFileSync('src/'+file+'.js','utf8')
 for(const [key,value] of Object.entries(JSON.parse(s.slice(s.indexOf('{')))))
  mixes[createHash('sha256').update(value,'base64').digest('hex')]=key
}
// Sample at least one window per spoken phrase, including the short calls.
const lines={blue:[.47,1.9,3.27],red:[.48,2.22],purple:[3.15,4.16],intro:[.52,3.92],
  hound:[.39],wings:[.42],tide:[.36],garden:[1.86,6]}
async function run(){
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-webgl','--disable-extensions','--mute-audio','--autoplay-policy=user-gesture-required']})
 try{
  const p=await browser.newPage(touch?{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'}:{viewport:{width:1024,height:620}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message.slice(0,140)))
  p.on('console',m=>{if(/音轨解码失败|无法初始化音轨/.test(m.text()))errors.push(m.text().slice(0,90))})
  await p.addInitScript(({mixes,lines})=>{
   const ids=new WeakMap(),decode=AudioContext.prototype.decodeAudioData
   const start=AudioBufferSourceNode.prototype.start,connect=AudioNode.prototype.connect
   window.audit={events:[],decoded:[],peaks:{},time:{},ctx:null}
   AudioContext.prototype.decodeAudioData=function(bytes,...args){
    const digest=crypto.subtle.digest('SHA-256',bytes)
    return Promise.all([decode.call(this,bytes,...args),digest]).then(([buffer,hash])=>{
     const id=mixes[Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')]
     if(id){ids.set(buffer,id);audit.decoded.push(id);audit.ctx=this}
     return buffer
    })
   }
   const active=new Map()
   AudioBufferSourceNode.prototype.start=function(at,offset=0,...rest){
    const id=ids.get(this.buffer)
    if(id){
     const time=this.context.currentTime
     audit.events.push([id,this.context.state,offset])
     if(lines[id]){
      active.set(id,{since:time-offset,context:this.context})
      if(!audit.peaks[id])audit.peaks[id]=lines[id].map(()=>0)
     }
    }
    return start.call(this,at,offset,...rest)
   }
   AudioNode.prototype.connect=function(dest,...args){
    if(this instanceof GainNode&&dest===this.context.destination){
     const ac=this.context
     const monitor=ac.createScriptProcessor(2048,2,1)
     connect.call(this,monitor);connect.call(monitor,dest)
     monitor.onaudioprocess=e=>{
      const x=e.inputBuffer.getChannelData(0)
      let sum=0
      for(let i=0;i<x.length;i++)sum+=x[i]*x[i]
      const rms=Math.sqrt(sum/x.length)
      for(const [id,{since,context}] of active){
       // The story and character menu have independent playback clocks.
       // A nominally silent story bus must never finish a combat check.
       if(context!==ac)continue
       const t=audit.time[id]=e.playbackTime-since-2048/ac.sampleRate
       lines[id].forEach((center,i)=>{
        if(Math.abs(t-center)<.19)audit.peaks[id][i]=Math.max(audit.peaks[id][i],rms)
       })
      }
     }
    }
    return connect.call(this,dest,...args)
   }
  },{mixes,lines})
  if(!live)await p.context().setOffline(true)
  await p.goto(live?'https://michaeljinhengwang-beep.github.io/yoshida-kyoto-simulator/':pathToFileURL(path.resolve(touch?'dist/touch.html':'dist/京都大学模拟器.html')).href,{waitUntil:'domcontentloaded',timeout:70000})
  await p.locator('#loading').waitFor({state:'hidden',timeout:155000})
  if(touch)await p.locator('#freeWalk').tap();else await p.locator('#freeWalk').click()
  console.log(mode,'loaded')
  const hit=async(k,selector)=>touch?p.locator(selector||'#moves button[data-move="'+k+'"]').tap({timeout:14000}):p.keyboard.press(k.toLowerCase())
  const wait=t=>p.waitForTimeout(t)
  for(const [name,names] of [['五条悟',['blue','red','purple','intro']],['伏黑惠',['hound','wings','tide','garden']]]){
   await hit('c','#role')
   const choice=p.locator('#paper .party button').filter({hasText:name})
   if(touch)await choice.tap();else await choice.click()
   await p.waitForFunction(()=>audit.decoded.length>=8&&audit.ctx?.state==='running',null,{timeout:14000})
   await wait(450)
   // Verify that a subsequent gesture wakes a suspended audio context.
   await p.evaluate(()=>audit.ctx.suspend())
   for(const [i,id] of names.entries()){
    const k='JKLG'[i]
    await hit(k)
    try{
     await p.waitForFunction(id=>audit.time[id]>0,id,{timeout:7500})
     await p.waitForFunction(([id,t])=>audit.time[id]>t,[id,lines[id].at(-1)+.28],{timeout:11000})
    }catch(e){
     console.log('audio state',await p.evaluate(()=>[audit.ctx?.state,audit.events.slice(-6),audit.peaks]))
     throw e
    }
    const {events,peaks}=await p.evaluate(id=>({events:audit.events.filter(x=>x[0]===id),peaks:audit.peaks[id]}),id)
    console.log(id,events.length,'start(s), offsets',events.map(x=>x[2].toFixed(2)),'line RMS',peaks.map(v=>v.toFixed(3)))
    assert.equal(events.length,1)
    assert(events[0][1]==='running'&&events[0][2]<.19)
    assert(peaks.every(v=>v>.012),id+' inaudible')
    if(k==='G'){await p.keyboard.press('g');await wait(470)}
    else{await p.keyboard.press('Space');await wait(1570)}
   }
  }
  // Pause part way through a line and mute. Reopening the game audio must
  // continue from the current animation time without restarting the line.
  const menu=()=>p.keyboard.press('Escape')
  const toggle=()=>p.locator('#paper button').filter({hasText:'术式声音'}).click()
  await hit('G')
  await wait(730)
  const eventCount=()=>p.evaluate(()=>audit.events.filter(x=>x[0]==='garden').length)
  const before=await eventCount()
  await menu();await toggle()
  assert.equal(await p.evaluate(()=>localStorage.getItem('yoshida.sound.off')),'1')
  await menu();await wait(640)
  assert.equal(await eventCount(),before)
  await menu();await toggle();await menu();await wait(360)
  const after=await p.evaluate(()=>audit.events.filter(x=>x[0]==='garden'))
  assert.equal(after.length,before+1)
  assert(after.at(-1)[2]>.6)
  await menu()
  await p.locator('#paper button').filter({hasText:'跳过演出'}).click()
  await wait(280)
  const last=await p.evaluate(()=>audit.events.filter(x=>x[0]==='garden').at(-1))
  assert(last[2]>=8)
  console.log('pause, mute, resume, skip OK',after.at(-1)[2],last[2])
  assert.deepEqual(errors,[])
  console.log(mode,'eight voiced mixes OK')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(String(e.stack).slice(0,850));process.exitCode=1})

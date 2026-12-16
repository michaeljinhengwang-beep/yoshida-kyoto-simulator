// Decode every Mandarin cue, check all fixed lines and verify the actual
// Web Audio levels. Context-local only. No server or microphone is involved.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
;(async()=>{
 const {rinVoice}=await import('../src/rinVoice.js')
 const {problem,explainBack}=await import('../src/calculus.js')
 const names=new Set(Object.keys(rinVoice))
 const fixed=new Set()
 for(const n of ['semester','term','campusStory','pairRun']){
  const source=fs.readFileSync('src/'+n+'.js','utf8')
  for(const [,key] of source.matchAll(/'凛[|　]([^']+)'/g))fixed.add(key)
 }
 for(let i=0;i<8;i++){
  const why=explainBack(problem(i,3,true))
  fixed.add(why.options[why.index]+'。嗯，这次我听懂了。')
 }
 for(const phrase of fixed)assert(names.has(phrase),'Missing audio for '+phrase)
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--mute-audio','--disable-extensions']})
 try{
  const page=await browser.newPage()
  await page.context().setOffline(true)
  const answer=await page.evaluate(async bank=>{
   const ac=new OfflineAudioContext(1,24000,24000)
   let seconds=0,peaks=[],quiet=1,worst=0
   for(const [key,[ms,data]] of Object.entries(bank)){
    const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
    const b=await ac.decodeAudioData(bytes.buffer)
    const pcm=b.getChannelData(0)
    let peak=0,e=0
    for(let i=0;i<pcm.length;i++){
     peak=Math.max(peak,Math.abs(pcm[i]));e+=pcm[i]*pcm[i]
    }
    const rms=Math.sqrt(e/pcm.length)
    worst=Math.max(worst,Math.abs(b.duration*1e3-ms))
    if(!Number.isFinite(rms)||rms<.012||peak<.1||Math.abs(b.duration*1e3-ms)>170)throw Error(key+' invalid gain or duration')
    peaks.push(peak);quiet=Math.min(quiet,rms);seconds+=ms/1000
   }
   return {seconds:seconds.toFixed(1),peak:Math.max(...peaks).toFixed(3),worstMs:Math.round(worst),minimumRms:quiet.toFixed(3)}
  },rinVoice)
  console.log(names.size+' lines decoded, '+fixed.size+' scripted cues matched',answer)
 }finally{await browser.close()}
})().catch(err=>{console.error(err.stack?.slice(0,570));process.exitCode=1})

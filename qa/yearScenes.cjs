'use strict'
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const {story}=await import('./year.mjs')
 const touch=process.argv.includes('mobile'),live=process.env.SITE
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-webgl','--disable-extensions','--mute-audio']})
 try{
 const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:720},isMobile:touch,hasTouch:touch})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,410))})
 p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,350))})
 if(!live)await p.context().setOffline(true)
 await p.goto(live||pathToFileURL(path.resolve(touch?'qa/touch.html':'qa/qa.html')).href,{timeout:90000,waitUntil:'domcontentloaded'})
 p.setDefaultTimeout(4200)
 const act=async k=>{const a=p.locator('[data-e="'+k+'"]').first();if(touch)await a.tap();else await a.click()}
 const shot=async (name,ms=440)=>{await p.waitForTimeout(ms);await p.screenshot({path:'qa/yr-'+(live?'web-':'')+(touch?'m-':'')+name+'.jpg',quality:92})}
 const use=async()=>touch?p.locator('#use').tap():p.keyboard.press('e')
 const phone=async()=>touch?act('y:phone'):p.keyboard.press('p')
 const year=async(pathname,track='film',options={},look=0)=>{
  const s=story(track,0,options,pathname)
  s.player.look=look
  await p.evaluate(s=>localStorage.setItem('yoshida.electives.year',JSON.stringify(s)),s)
  const launch=await p.locator('[data-e="y:launch"]').count()
  if(launch)await act('y:launch')
  await act('y:resume')
  await p.waitForTimeout(touch?500:310)
  if(live)return
  const d=await p.evaluate(()=>{
   const {world,profile,P,nearest,render}=qa.get()
   return [qa.term.state.year.at,profile,P.toArray().map(v=>+v.toFixed(2)),nearest?.id,render.calls,render.triangles,qa.stats().heap>>20]
  })
  console.log(...d)
 }
 const back=async()=>{
  if(await p.locator('#el-sheet:not([hidden])').count())await act('back')
  await phone();if(!await p.locator('[data-e="y:leave"]').count())await act('y:tab:yLife')
  await act('y:leave')
 }
 try{
  await p.locator('#freeWalk').waitFor({timeout:100000})
  const only=process.env.ONLY?.split(',')
  if(!only)await shot('title',670)
  for(const ep of only||['reunion','library','shift','training','activity','visit','stones','fair','consent','bell','spring','ending']){
   await year(ep,'film',ep==='activity'?{trip:'cycling'}:{},['library','shift','visit','activity'].includes(ep)||touch&&ep==='ending'?1:0)
   await shot(ep)
   if(['reunion','library','shift','training','activity','consent','visit','headphones','interview','project','class6','guide','winter','budget','quiz','separate','rehearsal','setsu'].includes(ep)){
    await use()
    await shot(ep+'-talk',ep==='headphones'?2350:980)
    if(ep==='training'||ep==='activity'){
     await act('y:lab');await act('y:stage');await shot(ep+'-stage',920)
     if(ep==='training'){
      await p.keyboard.down('Space');await p.waitForTimeout(858)
      await p.keyboard.up('Space');await shot('lift',110)
     }else{
      await p.keyboard.down('Space');await p.waitForTimeout(1323)
      await p.keyboard.up('Space');await shot('lane',340)
     }
     await act('y:halt')
    }
   }else if(ep==='lunch'){
    await use();await act('y:lab');await act('y:edit:slot:1');await act('y:edit:job:'+(touch?1:0))
    await act('y:submit');await act('y:concert')
    if(touch)await act('y:quiet')
    await shot('stage',2000);await shot('piano',3955);await shot('pads',4600)
    await shot('live',5050)
    if(!touch)await shot('encore',4300)
    await act('y:again');await act('y:curtain')
   }else if(ep==='ending'){
    await act('y:photo');await shot('print')
    const file=async label=>{
     const data=await p.locator('.yr-print img').getAttribute('src')
     const size=await p.locator('.yr-print img').evaluate(i=>[i.naturalWidth,i.naturalHeight])
     assert.deepEqual(size,[1350,850])
     const bytes=Buffer.from(data.split(',')[1],'base64')
     assert(bytes.length>39000)
     require('node:fs').writeFileSync('qa/yr-'+(touch?'m-':'')+label+'.jpg',bytes)
     const dl=p.waitForEvent('download')
     await p.locator('.yr-print a').click()
     const result=await dl
     assert.equal(await result.failure(),null)
     assert.deepEqual(require('node:fs').readFileSync(await result.path()),bytes)
    }
    await file('album')
    await act('y:photo:pair');await shot('double')
    await file('pair')
    await act('y:report')
   }else if(ep==='spring'){
    await phone();await act('y:tab:yMap');await act('y:to:court');await shot('kit')
   }else if(ep==='stones'){
    await phone();await act('y:tab:yMap');await act('y:to:river')
    await shot('bank',720)
   }else if(ep==='fair'||ep==='bell'){
    for(const place of ep==='bell'?['gym','band','market','room']:['band','market','room']){
     await phone();await act('y:tab:yMap');await act('y:to:'+place);await shot(ep+'-'+place,558)
     if(ep==='bell'&&place==='gym'){
      await use();await act('y:game')
      await shot('bounce',570);await shot('receive',1395)
      await shot('shot',715);await shot('net',705);await shot('score',1125)
      await act('y:angle');await act('y:again');await shot('wide',1460)
      await act('y:curtain');await act('back')
     }
     if(ep==='bell'&&place==='band'){
      await use();await act('y:concert');await shot('concert',2500);await act('y:curtain');await act('back')
     }
    }
   }
   await back()
   if(errors.length)throw Error(errors[0])
  }
  assert.equal(errors.length,0)
 }catch(e){console.log((await p.locator('body').innerText()).slice(-290));await shot('error');throw e}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

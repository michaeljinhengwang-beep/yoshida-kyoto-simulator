'use strict'
// From the public title, using only rendered buttons and keyboard / pointer
// input. Save snapshots are read-only assertions apart from optional seeds.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const {story}=await import('./year.mjs')
 const touch=process.argv.includes('mobile'),live=process.env.SITE,brief=process.argv.includes('smoke'),test=process.env.START
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-webgl','--disable-extensions','--mute-audio']})
 try{
 const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1366,height:768},isMobile:touch,hasTouch:touch})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,512))})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,230));console.log(errors.at(-1))}})
 if(!live)await p.context().setOffline(true)
 if(test)await p.addInitScript(s=>localStorage.setItem('yoshida.electives.year',JSON.stringify(s)),story(process.env.PROJECT||'film',0,{},test))
 await p.goto(live||pathToFileURL(path.resolve(touch?'qa/touch.html':'qa/qa.html')).href,{timeout:120000,waitUntil:'domcontentloaded'})
 p.setDefaultTimeout(6300)
 const elem=k=>p.locator('[data-e="'+k+'"]').first()
 const task=async a=>touch?a.tap():a.click()
 const action=async k=>task(elem(k))
 const act=async(...ks)=>{for(const k of ks)await action('y:'+k)}
 const edit=async(...ks)=>{for(const k of ks)await act('edit:'+k)}
 const snap=async (name,ms=285)=>{await p.waitForTimeout(ms);await p.screenshot({path:'qa/story-'+(live?'web-':'')+(touch?'m-':'')+name+'.jpg',quality:91})}
 const use=async()=>{
  const u=p.locator('#use')
  await u.waitFor()
  if(touch)await u.tap();else await p.keyboard.press('e')
 }
 const phone=async()=>touch?act('phone'):p.keyboard.press('p')
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('yoshida.electives.year')))
 const page=async key=>await p.locator('#el-sheet[data-page="'+key+'"]:not([hidden])').waitFor()
 const inspect=async()=>{
  const l=await p.evaluate(()=>{
   const a=document.querySelector('.yr-page')
   if(!a)return ''
   if(a.scrollWidth>a.clientWidth+3)return 'overflow '+a.clientWidth+' versus '+a.scrollWidth
   if(/undefined|NaN/.test(a.innerText))return 'undefined'
   return ''
  })
  assert.equal(l,'')
 }
 let where=''
 try{
  await p.locator('#freeWalk').waitFor({timeout:134000})
  if(!test){
   await act('launch');await snap('launch')
   await act('look:1','scope:public','start')
   await p.waitForTimeout(280)
   await phone();await page('yToday');await snap('phone');await inspect()
   await act('tab:yChat','talk:zhou')
   await p.locator('.yr-compose input').fill('最近在忙什么？<img onerror=1>')
   await act('send')
   assert.equal(await p.locator('.yr-thread img').count(),0)
   await act('ask');await snap('message');assert.equal((await state()).year.promise?.id,'zhou')
   await act('tab:yLife','job:tree')
   assert.equal((await state()).year.life[0],'tree')
   await phone();await act('scene');await page('yStory')
   await snap('start')
   await act('choice:ask');await page('yReply');await snap('reply')
   await action('back');await phone();await act('leave');await act('resume');await page('yReply')
   await act('next');await phone();await act('visit');await page('yFace')
   assert((await state()).year.mem.zhou.includes('outing'))
   await act('back');await phone();await act('scene','lab');await inspect()
   await edit('reader:1','when:1');await act('submit','next')
   assert((await state()).year.facts.goodMap)
   console.log('Quick entry, private chat, invitation, reload and library OK')
   if(brief){
    await phone();await act('leave');await action('walk')
    await p.locator('#el-sheet').waitFor({state:'hidden'})
    await snap('free')
    assert(!errors.length);console.log('Free roam restored',live||'local');return
   }
  }else await act('resume')
  const fav=process.env.PROJECT||'film',want={separate:'introduce',absence:'text',shift:'dawn',project:'defend',offer:'give',direction:'research',visit:'walk',stones:'honest',return:'revisit',deadline:fav,negotiation:'credit',interview:'cut',headphones:'love',rehearsal:'teach',guide:'inside',consent:'tone',winter:'review',setsu:'team',spring:'walk'}
  let i=0
  for(;i<55;i++){
   const s=await state(),y=s.year,key=y.at
   where=key
   if(key==='ending')break
   if(['firstTour','walk'].includes(key)){
    await phone();await act('skip')
   }else if(key==='bell'){
    await phone();await act('locate:band');await use();await page('yFace');await snap('song')
    await act('back');await phone();await act('choice:leave')
   }else{
    if(key==='stones'){
     await phone();await act('tab:yMap','to:river');await snap('stone')
    }
    await use();await page('yStory')
   }
   if(key!=='bell'){
    await inspect()
    if(await elem('y:lab').count()){
     await act('lab');await inspect()
     const x=(await state()).year.lab
     const kind=x.kind
     if(['lunch','survey','budget','helpers','ball','kitchen','wedding','sound','summer'].includes(kind))await snap(kind)
     switch(kind){
      case 'direction':await act('choice:'+want[key]);break
      case 'summer':await act('choice:'+['film','sport','wedding','shop'][y.trips.length]);break
      case 'lunch':await edit('slot:1','job:0');break
      case 'bench':
       await edit('weight:0');await act('stage')
       await p.waitForTimeout(649)
       if(!touch){
        for(let i=0;i<3;i++){
         await p.keyboard.down('Space')
         await p.waitForFunction(()=>parseFloat(document.querySelector('.yr-gauge i').style.left)>67)
         await p.keyboard.up('Space')
         await p.waitForTimeout(1127)
        }
        assert((await state()).year.lab?.reps>=2)
       }
       await act('halt');break
      case 'quiz':await edit('ans:0:1','ans:1:2');break
      case 'exam':await edit('ans:0:0','ans:1:1');break
      case 'teach':await edit('idea:1');break
      case 'survey':if(!x.rows.length)await edit('sample:0','record','sample:1','record','sample:2','record','record')
       await edit('claim:sometimes');break
      case 'budget':await edit('slip:court','slip:screen');break
      case 'helpers':for(const [t,u] of Object.entries({research:'arai',shop:'saki',film:'zhou',sport:'riku'})){
        const b=elem('y:edit:give:'+t+':'+u)
        if(await b.count()&&await b.isEnabled())await task(b)
       }break
      case 'wedding':await edit('seat:4','seat:0','seat:1','seat:3','seat:4','seat:2','host','fix:card');break
      case 'kitchen':await edit('menu:0','amount:1','staff:1','open','strategy:rush');break
      case 'sound':if(!x.parts.length)await edit('sound:3','sound:2','sound:0')
       await edit('play');break
      case 'ball':
       if(key==='final')await edit('format:rotation')
       await edit('pass:1','shoot','next','pick','pass:2','shoot','next','pick','shoot','next','swap','pass:2','shoot')
       const saved=JSON.stringify((await state()).year.lab.team)
       await act('game');await page('yMovie');await snap('replay',451)
       await act('lastplay','angle');await snap('replay3')
       await act('lastplay','lastplay')
       assert(await elem('y:lastplay').isDisabled())
       await act('nextplay','angle','curtain');await page('yLab')
       assert.equal(JSON.stringify((await state()).year.lab.team),saved)
       break
      default:throw Error(key+' / '+kind)
     }
     if(!['direction','summer'].includes(kind)){await inspect();await act('submit')}
    }else if(want[key])await act('choice:'+want[key])
    else await task(p.locator('.yr-action:enabled').first())
   }
   await page('yReply');await inspect()
   if(['shift','headphones','consent','helpers','final','graduate'].includes(key))await snap(key)
   if(key==='final'&&fav==='sport'){
    const hit=(await state()).year.team.trace.at(-1).made
    await act('game')
    await p.waitForFunction(()=>document.querySelector('.yr-live small')?.textContent.includes('球碰')||document.querySelector('.yr-live small')?.textContent.includes('两分'),null,{timeout:14000})
    const subtitle=await p.locator('.yr-live small').innerText()
    assert.equal(subtitle.includes('两分'),hit)
    await act('curtain');await page('yReply')
   }
   const next=(await state()).year.pending.next
   await act('next')
   assert.equal((await state()).year.at,next)
   if(i%4===0)console.log('Progress',key,'→',next)
   if(errors.length)throw Error(errors[0])
  }
  const y=(await state()).year
  assert.equal(y.at,'ending')
  if(!test){assert.equal(y.facts.relation,'love');assert.equal(y.relax.length,1)}
  await page('yReport');await inspect();await snap('end')
  await act('rewind','check:fair','overwrite')
  assert.equal((await state()).year.at,'fair')
  await phone();await act('leave');await action('walk');await snap('free')
  if(!live)assert.equal(await p.evaluate(()=>qa.term.active),false)
  assert.equal(errors.length,0)
  console.log('All chapters, field decisions, closure, rewind and free roam OK',touch?'mobile':'desktop',i,y.track)
 }catch(e){console.log('failed at',where,(await p.locator('body').innerText()).slice(-310));await snap('error');throw e}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

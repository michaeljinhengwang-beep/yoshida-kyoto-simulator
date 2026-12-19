const {chromium}=require('playwright-core'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const touch=process.argv.includes('mobile'),live=process.env.SITE,portrait=touch&&!process.argv.includes('wide')
;(async()=>{
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-webgl','--disable-extensions','--mute-audio']})
let p
try{
 p=await b.newPage({viewport:touch?(portrait?{width:390,height:844}:{width:844,height:390}):{width:1280,height:720},isMobile:touch,hasTouch:touch})
 const errors=[]
 const pause=ms=>p.waitForTimeout(ms),shot=async k=>{await pause(405);await p.screenshot({path:'qa/ew-'+(touch?portrait?'m-':'w-':'')+k+'.jpg',quality:86})}
 p.on('pageerror',e=>{errors.push(e.message);console.log('FAIL',String(e.stack).slice(0,430))})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-190))})
 if(!live)await p.context().setOffline(true)
 await p.goto(live||pathToFileURL(path.resolve(process.env.ELECTIVE_TEST||(touch?'qa/touch.html':'qa/qa.html'))).href,{timeout:110000,waitUntil:'domcontentloaded'})
 const click=async selector=>{const l=p.locator(selector).first();await (touch?l.tap({timeout:5500}):l.click({timeout:5500}))}
 const act=async(...codes)=>{for(const v of codes)await click('[data-e="'+v+'"]')}
 const use=async()=>{await pause(400);await click('#use')}
 await p.locator('#freeWalk').waitFor({timeout:70000})
 await shot('cover')
 await act('create','start')
 await pause(490);await shot('start')
 await use();await shot('intro');await act('door','phone','to:'+(touch?'corridor':'court'))
 await use();await act(touch?'path:corridor':'path:basket','phone','to:room')
 await shot('room')
 await use();await act('team:2','lens:'+(touch?'vending':'clock'))
 await shot('camera');await act('shoot')
 await shot('print')
 await act('listen','post:'+(touch?portrait?'group':'area':'public'))
 await use()
 if(!live&&!touch){
  await act('guide')
  await pause(300)
  await p.evaluate(()=>{
   const route=[[30,-14],[22,-14],[21,-4],[21,-1],[10,-1],[8,3],[0,3]]
   for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[u,v]=route[i]
    for(let j=1;j<=30;j++){
     const l=a+(u-a)*j/30,r=b+(v-b)*j/30
     const {P}=qa.get()
     P.x=-2.65+Math.cos(.058)*l+Math.sin(.058)*r
     P.z=-57.13-Math.sin(.058)*l+Math.cos(.058)*r
     qa.term.roam(.12,P,true)
    }
   }
  })
  await use()
  assert.equal(await p.evaluate(()=>qa.term.state.flags.helped),true)
 }else if(!live&&portrait){
  await act('redo','lens:plate')
  await pause(470)
  await act('shoot')
  assert.equal(await p.locator('#el-focus').isVisible(),true)
  await p.evaluate(()=>qa.setyaw(qa.get().yaw+.154))
  await pause(430)
  await shot('reshoot')
  await act('shoot')
  assert.equal(await p.evaluate(()=>qa.term.state.flags.reshoot),true)
 }else await act('finishTrial')
 await shot('done')
 await act('today','learn:select')
 await shot('class');await act('learn:toggle:econ','learn:toggle:sound','nav:people')
 await shot('people');await act('people:chat:mio')
 await shot('chat')
 await act('nav:today','sleep','next')
 await shot('tuesday')
 if(!touch){
  await act('slot:learn:course:seminar','learn:work:a:0','learn:work:b:0','learn:work:c:1','learn:submit:seminar','today')
 }
 await act('sleep','next','slot:wed')
 await shot('wed')
 if(!touch){
  await act('wedBall')
  await shot('ball')
  for(const v of ['pick','pass:1','shoot','next','swap','pass:2','shoot','next','pick','coach','shoot','next','pick','pass:2','shoot'])await act('learn:work:'+v)
  await shot('score')
  await act('learn:submit:sport','today')
 }else await act('wedLunch','today')
 for(let i=0;i<5;i++)await act('sleep','next')
 await shot('cafe')
 await use();await shot('consequence');await act('report');await shot('report')
 console.log('week finished',await p.locator('.el-content').innerText())
 const readSave=key=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
 const weekKey=await p.evaluate(()=>Object.keys(localStorage).find(key=>{try{return JSON.parse(localStorage.getItem(key))?.finished===true}catch{return false}}))
 const weekSave=await readSave(weekKey)
 assert(weekSave.photo&&weekSave.scope&&weekSave.finished)
 await act('y:launch','y:access:quick','y:look:1','y:access:carry','y:start')
 await pause(610)
 const yearSave=await readSave('yoshida.electives.year')
 assert(yearSave.year.carry&&yearSave.year.at==='reunion')
 assert.equal(yearSave.photo,weekSave.photo)
 assert.equal(yearSave.scope,weekSave.scope)
 assert.equal(yearSave.player.look,weekSave.player.look)
 assert.equal(yearSave.money,weekSave.money)
 assert(!((await readSave(weekKey)).year))
 await act('y:phone','y:leave')
 if(!live){
  await p.reload();await p.locator('#freeWalk').waitFor({timeout:55000})
  await act('resume');await pause(580)
  assert.equal(await p.evaluate(()=>qa.term.state.d),7)
  await act('phone','nav:life','cover')
 }
 await act('walk');await pause(410)
 console.log('walk',await p.locator('#where').textContent(),'errors',errors)
 assert.equal(errors.length,0)
} catch(e){
 if(p){console.log((await p.locator('body').innerText()).slice(-500));await p.screenshot({path:'qa/ew-fail'+(touch?'m':'')+'.jpg'})}
 throw e
} finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,750));process.exitCode=1})

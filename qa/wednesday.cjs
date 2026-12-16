// Play the story with the public controls, including the final unprompted chat.
const fs=require('node:fs'),{chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path')
const args=process.argv.slice(2),mobile=args.includes('mobile'),site=args.includes('site'),live=args.includes('live'),smoke=args.includes('smoke')
const url='https://michaeljinhengwang-beep.github.io/yoshida-kyoto-simulator/'
const prefix='qa/'+(live?'live-':site?'site-':'')+(mobile?'portable':'semester')+'-'
;(async()=>{
 const T=await import('../src/term.js'),C=await import('../src/calculus.js')
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--mute-audio','--disable-extensions']})
 const errors=[],packs=new Set(),vert={width:390,height:844},hor={width:844,height:390}
 let p
 try{
  p=await browser.newPage({viewport:mobile?vert:{width:1344,height:756},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile})
  p.setDefaultTimeout(11500)
  p.on('pageerror',e=>{if(errors.length<4)console.error(e.stack?.slice(0,530));errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error'){if(errors.length<4)console.error(m.text().slice(-363));errors.push(m.text().slice(0,80))}})
  p.on('response',r=>{if(r.url().endsWith('.bin'))packs.add(r.url().split('/').pop())})
  if(site)await p.route('https://localhost/yoshida-kyoto-simulator/**',async route=>{
   const f=new URL(route.request().url()).pathname.split('/').pop()||'index.html'
   if(!/^(?:index\.html|campus\.jpg|kyoto-[a-f0-9]+\.bin)$/.test(f))return route.abort()
   return route.fulfill({path:path.resolve('dist/pages',f)})
  })
  if(!live&&!site)await p.context().setOffline(true)
  const play=live?url:process.env.STORY_FILE?pathToFileURL(path.resolve(process.env.STORY_FILE)).href:site?'https://localhost/yoshida-kyoto-simulator/':pathToFileURL(path.resolve('qa/'+(mobile?'touch':'qa')+'.html')).href
  const wait=n=>p.waitForTimeout(n)
  const data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('yoshida.wednesday.1')||'{}'))
  const state=async()=>(await data()).game
  const go=async sel=>{
   const item=p.locator(sel).first()
   await item.waitFor({state:'visible'})
   if(mobile)await item.tap()
   else await item.click()
  }
  const button=id=>'#wednesday button[data-w="'+id+'"]'
  const act=async(...labels)=>{for(let label of labels)await go(button(label))}
  const shot=async id=>{await wait(485);await p.screenshot({path:prefix+id+'.jpg',quality:93,scale:'css'})}
  async function lesson(method){
   const s=await state(),c=C.course(s),id=C.targetUnit(s,method)
   const key=C.problem(id,s.d*7+s.p*21+c.practice+5*id+1,method==='teach'||C.level(c.units[id])>=3)
   await act('exercise:'+key.index)
   if(method==='teach')await act('reason:'+C.explainBack(key).index)
   await act('lessonFinish')
  }
  const step=()=>p.getAttribute('#wednesday','data-step')
  const phone=async()=>{if(mobile)await go('#semesterBtn');else await p.keyboard.press('p')}
  const load=async()=>{
   await p.goto(play,{waitUntil:'domcontentloaded',timeout:95000})
   await p.locator('#loading').waitFor({state:'hidden',timeout:172000})
   if(live||site){
    const which=mobile?'mobile':'desktop'
    const expected=await p.evaluate(which=>JSON.parse(document.querySelector('#kyoto-packs').textContent)[which].files.map(f=>f.name),which)
    assert.deepEqual(packs,new Set(expected))
   }
  }
  const start=Date.now();await load()
  await wait(734);await shot('cover')
  console.log('Loaded',live?'live':site?'site':'qa',mobile?'touch':'desktop',Date.now()-start,'ms',packs.size,'packs')
  await act('start','next','next')
  await shot('lecture')
  await act('skip')
  if(mobile)await go('#use');else await p.keyboard.press('e')
  assert.equal(await step(),'notice')
  await act('chat','reach')
  assert.equal((await state()).notice,2)
  const input=p.locator('#rinMessage input')
  await input.fill('三楼图书馆在哪里？ <b>我</b>')
  await input.press('Enter');await wait(2350)
  assert.match((await state()).messages.at(-1).body,/附图|图书馆|鸭川|楼/)
  assert.equal(await p.locator('.bubble b').count(),0)
  if(mobile){await p.setViewportSize(hor);await shot('chat-land')}
  else await shot('contact')
  await act('day','fast')
  assert.equal(T.eventAt(await state()),'wed')
  if(mobile)await shot('wed-land')
  await act('choose:run','skip')
  await shot('run')
  if(!mobile){await p.keyboard.down('Space');await wait(932);await p.keyboard.up('Space')}
  await act('pauseRun');assert(await p.locator('#runCaption').textContent()=='已暂停')
  await act('pauseRun','autoRun')
  await shot('april')
  await act('skip','nudge:0','sit','seatLens')
  await shot('riverbank')
  await act('depart','choose:coach')
  await shot('study');await lesson('coach');await shot('coach');await act('skip')
  if(mobile)await p.setViewportSize(vert)
  await shot('supper')
  await act('supper:udon')
  await shot('canteen')
  await act('next')
  await shot('atdinner')
  await act('skip')
  assert.equal((await state()).life.suppers,1)
  await act('places','go:books')
  assert.match(await p.locator('#where').textContent(),/2F/)
  await shot('2f')
  await phone();await act('places','go:silent')
  assert.match(await p.locator('#where').textContent(),/3F/)
  await shot('3f');await phone()
  await act('stat','book','day')
  const played=await state()
  assert.equal(played.runs,1);assert.equal(played.studied,1)
  if(!smoke){
   await load()
   await act('resume')
   assert.equal((await state()).runs,1)
   await act('plans','plan:own')
   await p.locator('[data-period="1"]').selectOption('review')
   assert.equal((await state()).custom[1],'review')
   await act('plan:balance','day')
   let turns=0,asked=false
   const common={incident:'keepPlan',unlock:'laterPlan',evening:'stroll',wed:'run',after:'coach',rain:'rainYes',invite:'dinner',cancelled:'check',night:'find',pledge:'promise',five:'run',marks:'results'}
   const tally={}
   while(++turns<120){
    const s=await state(),evt=T.eventAt(s)
    if(s.d>=121)break
    if(!evt){
      if(!asked&&T.inviteOK(s)){
       asked=true
       await act('chat','invite','ask:film')
       assert.equal((await state()).invite.id,'film')
       await shot('film-date');await act('day')
      }
      await act('fast')
      continue
    }
    tally[evt]=(tally[evt]||0)+1
    if(evt==='mid'||evt==='final'){
     await act('exam')
     if(evt==='mid')await shot('exam')
     await act('askClass')
     assert.match(await p.locator('.exam-note').textContent(),/另一个考场/)
     const paper=(await state()).life.paper
     assert.equal(paper.questions.length,5)
     for(const i of [4,0,2,1,3])await act('question:'+i,'answer:'+paper.questions[i].index)
     await act('submitExam','handIn')
     assert.equal((await state())[evt],null)
    }else{
     const id=evt==='invite'?s.invite.id:evt==='after'&&s.pledge?'teach':common[evt]
     if(evt==='rain'||evt==='cancelled'||evt==='evening')await act('chat')
     if(evt==='rain')await shot('rain-chat')
     if(!id)throw Error('No option for '+evt)
     await act('choose:'+id)
     if(id==='run')await act('autoRun')
     if(['team','coach','teach'].includes(id))await lesson(id)
     if(id==='rainYes'){await act('startRain');await shot('umbrella');await act('rainSkip')}
     if(id==='stroll'){await act('amble');await shot('walk');await act('depart')}
     if(evt==='night'||s.invite?.rain||id==='film'||evt==='five'){
       await act('next');await shot(evt==='night'?'night':evt==='five'?'five':id)
     }
    }
    await act('skip')
    if(errors.length)throw Error(errors[0])
   }
   console.log('Calendar',tally)
   const last=await state()
   assert.equal(last.d,121);assert.equal(T.nextEvent(last),null);assert.equal(last.ran5,true)
   assert(last.results&&last.final>=60&&last.nightTalk)
   await phone();await shot('blank')
   assert.equal(await p.locator(button('fast')).count(),0)
   assert.match(await p.locator('.no-duty').textContent(),/暂无任务/)
   if(args.includes('bench')){
    await act('places','river','waitHere')
    await p.waitForSelector(button('answerBench:4'),{timeout:35500})
    await shot('text')
    await act('answerBench:4')
    await p.waitForSelector(button('bottles'),{timeout:33500})
    await act('bottles');await wait(1382);await shot('water')
    await act('walkNext','trueAnswer','confessHere')
   }else{
   await act('chat','last:0','last:1','last:2');await shot('august')
   await input.fill('因为我想见你。');await input.press('Enter')
   }
   await act('next','next');await shot('confess')
   await act('skip');await shot('ending')
   const close=await data()
   assert.equal(close.game.ending,0);assert.deepEqual(close.endings,[0])
   assert(close.records.length>=8)
   await act('book','records','saveCheck:1','restore:1')
   assert.equal(T.eventAt(await state()),'wed')
   assert.deepEqual((await data()).endings,[0])
   console.log('Final',close.game.final,close.game.runs,'runs',close.album.length,'films',close.records.length,'saves, restored OK')
  }
  assert.deepEqual(errors,[])
  console.log('Wednesday playthrough OK',mobile,Date.now()-start)
 }catch(e){
  if(p){
   await p.screenshot({path:prefix+'fail.jpg',quality:92,scale:'css',timeout:5400}).catch(()=>{})
   console.error(await p.evaluate(()=>[document.querySelector('#status')?.textContent,document.querySelector('#wednesday')?.dataset.step,document.querySelector('#wednesday')?.innerText?.slice(0,258)]).catch(()=>{}))
  }
  throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e.stack||e).slice(0,560));process.exitCode=1})

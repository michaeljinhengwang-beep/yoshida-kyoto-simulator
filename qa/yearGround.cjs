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
 const shot=async (name,ms=440)=>{await p.waitForTimeout(ms);await p.screenshot({path:'qa/pair-'+(live?'web-':'')+(touch?'m-':'')+name+'.jpg',quality:92})}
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
 const {timetable}=await import('../src/yearIntervals.js')
 const {keys,cue}=await import('../src/yearScript.js')
 await p.locator('#freeWalk').waitFor({timeout:100000})
 await year('reunion')
 const entries=keys.filter(e=>!['walk','firstTour','stones','guide','visit','bell'].includes(e)).map(ep=>{
  const s=story('film',0,{},ep)
  return {s,plan:timetable(s).out,q:cue(s)}
 })
 const check=await p.evaluate(states=>{
  qa.manual=true
  const {P,world,physics,c}=qa.get(),a=qa.term,s=a.state
  const issues=[],labels=new Set()
  let tested=0
  for(const {s:seed,plan,q} of states){
   Object.assign(s,seed)
   const sites=new Set(Object.values(plan).map(v=>v.place))
   for(const loc of sites){
    const v=a.site(loc)
    if(!v){issues.push([q.id,loc,'missing']);continue}
    P.set(v[0],world.height(v[0],v[1],v[4]),v[1])
    a.roam(.02,P,true)
    for(const [id,slot] of Object.entries(plan)){
     if(slot.place!==loc)continue
     tested++
     const person=qa.scene.children.find(o=>o.name==='吉田 · '+id&&o.visible)
     if(!person){issues.push([q.id,loc,id,'invisible']);continue}
     const {x,y,z}=person.position
     const near=person.position.distanceTo(P)
     const events=[]
     if(near>9)events.push('distant')
     if(loc!=='band'){
      if(Math.abs(y-world.height(x,z,y))>.106)events.push('elevation')
      if(physics.hit(x,y,z,1.58,.175,.12)||c.solid(x,z,.17))events.push('fixed')
      if(a.scenery(x,y,z,.16)&&loc!=='market')events.push('temporary')
     }
     const others=qa.scene.children.filter(o=>o.name.startsWith('吉田 · ')&&o!==person&&o.visible&&o.position.distanceTo(person.position)<.656)
     events.push(...others.map(o=>o.name.slice(5)))
     const label=id+'-'+loc+'-'+events.join('-')
     if(events.length&&!labels.has(label)){
      labels.add(label)
      issues.push([q.id,loc,id,...events,+x.toFixed(2),+z.toFixed(2),+y.toFixed(2)])
     }
    }
   }
  }
  return {issues,tested}
 },entries)
 console.log('Principal scene check',check.tested,JSON.stringify(check.issues))
 assert.deepEqual(check.issues,[])
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

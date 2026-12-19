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
 const {interlude,timetable,whereabouts}=await import('../src/yearIntervals.js')
 const {sites,keys,cue}=await import('../src/yearScript.js')
 const {userName}=await import('../src/yearRecord.js')
 const tests=new Map(),issues=[]
 for(const ep of keys){
  const s=story('film',0,{},ep),{event,out}=timetable(s)
  if(!event)continue
  assert(event.duo.every(id=>out[id].tag==='pair'),ep)
  assert(event.place!==cue(s).place)
  if(!tests.has(event.k))tests.set(event.k,ep)
  s.year.promise={id:event.duo[1],place:'gate',due:s.year.serial}
  assert(!interlude(s))
 }
 assert.equal(tests.size,9)
 await p.locator('#freeWalk').waitFor({timeout:100000})
 for(const [test,ep] of tests){
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(test))continue
  await year(ep)
  const s=story('film',0,{},ep),a=interlude(s),id=a.duo[0]
  await phone();await act('y:tab:yChat');await act('y:talk:'+id);await act('y:where')
  const reply=whereabouts(s,id)
  assert((await p.locator('#el-sheet').innerText()).includes(reply),reply)
  assert(reply.includes(sites[a.place]))
  if(test==='key'||test==='bell')await shot(test+'-message',223)
  await act('y:to:'+a.place)
  await p.waitForTimeout(236)
  const loc=await p.evaluate(a=>{
   const {P,physics,world,c}=qa.get()
   qa.term.roam(.05,P,true)
   const who=id=>qa.scene.children.find(o=>o.name==='吉田 · '+id&&o.visible)
   const info=a.duo.map(id=>{
    const o=who(id)
    if(!o)return {id,missing:true}
    const {x,y,z}=o.position,h=world.height(x,z,y)
    return {id,e:+(h-y).toFixed(3),d:+P.distanceTo(o.position).toFixed(2),bad:!!physics.hit(x,h,z,1.61,.193,.17)||c.solid(x,z,.204)}
   })
   const valid=()=>a.duo.includes(qa.term.nearby?.id?.split(':')[1])
   if(!valid()&&who(a.duo[0])){
    const {x,y,z}=who(a.duo[0]).position
    const angle=Math.atan2(x-P.x,P.z-z)
    for(const dir of [0,.59,-.59,1.04,-1.04,1.57,-1.57]){
     const hd=angle+dir
     qa.go(x-1.241*Math.sin(hd),z+1.241*Math.cos(hd),hd,-.08,y)
     qa.term.roam(.058,P,true)
     if(valid())break
    }
   }
   return {info,near:qa.term.nearby?.id,ok:valid()}
  },a)
  console.log(test,JSON.stringify(loc))
  if(loc.info.some(v=>v.bad||v.missing||Math.abs(v.e)>.12)||!loc.ok)issues.push(test)
  if(loc.ok){
   await shot(test+'-world',329)
   await use()
   for(const [i,line] of a.lines.entries()){
    if(i)await act('y:aside:'+i)
    const body=await p.locator('#el-sheet').innerText()
    assert(body.includes(line)&&body.includes(userName(a.duo[i%2])),body)
    if(i===0||test==='office')await shot(test+'-'+i,265)
   }
   const data=await p.evaluate(()=>JSON.parse(localStorage.getItem('yoshida.electives.year')).year)
   const sender=a.duo[a.lines.length%2]
   assert.equal(data.echo['overheard/'+test],data.serial)
   assert.equal(data.chats[sender].at(-1).text,a.after)
   assert.equal(data.journal[0].reply,a.after)
   assert(a.duo.every(id=>data.mem[id].includes('witness/'+test)))
  }
  await back()
 }
 assert.deepEqual(issues,[])
 assert.deepEqual(errors,[])
 console.log('Walked up to both speakers, asked for their location, completed scenes and checked messages')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

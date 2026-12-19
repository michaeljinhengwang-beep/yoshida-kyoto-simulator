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
 const shot=async (name,ms=440)=>{await p.waitForTimeout(ms);await p.screenshot({path:'qa/passer-'+(live?'web-':'')+(touch?'m-':'')+name+'.jpg',quality:92})}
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
 const {regulars}=await import('../src/campusRoster.js')
 const cases={
  reunion:['singer','reserve','guide','runner','drummer','cellist','porter','reader','clerk','writer','painter'],
  exam:['bakery','botany'],headphones:['theatre','coffee','tutor']
 }
 const failures=[]
 await p.locator('#freeWalk').waitFor({timeout:100000})
 for(const [ep,ids] of Object.entries(cases)){
  await year(ep)
  for(const id of ids){
   const r=regulars[id]
   await phone();await act('y:tab:yMap');await act('y:to:'+r.place)
   await p.waitForTimeout(176)
   const info=await p.evaluate(id=>{
    const {P,world,physics,c}=qa.get()
    qa.term.roam(.04,P,true)
    const actors=qa.scene.children.filter(o=>o.visible&&o.children[0]?.userData.figure===id)
    const person=actors.find(o=>o.name==='吉田 · '+id)||actors.find(o=>o.name===''&&P.distanceTo(o.position)<3)
    if(!person)return {error:'missing',actors:actors.map(o=>[o.name,o.position.distanceTo(P).toFixed(1)])}
    const {x,y,z}=person.position
    const aside=Math.hypot(P.x-x,P.z-z)
    const atWarp=qa.term.nearby?.id
    let reach=false
    const dx=P.x-x,dz=P.z-z,angle=Math.atan2(-dx,dz)
    for(const dir of [0,.56,-.56,1.15,-1.15,2.3,-2.3,3.14]){
     const a=angle+dir
     qa.go(x-1.05*Math.sin(a),z+1.05*Math.cos(a),a,-.09,y)
     qa.term.roam(.035,P,true)
     if(qa.term.nearby?.id==='ya-regular:'+id){reach=true;break}
    }
    const g=world.height(x,z,y)
    return {id,atWarp,reach,near:qa.term.nearby?.id,d:+aside.toFixed(2),delta:+(g-y).toFixed(2),
     block:physics.hit(x,g,z,1.61,.217,.13)||c.solid(x,z,.23),
     twins:actors.filter(o=>o!==person&&person.position.distanceTo(o.position)<15).map(o=>o.name||'crowd')}
   },id)
   console.log(id,JSON.stringify(info))
   if(!info.reach||Math.abs(info.delta)>.11||info.block||info.twins?.length)failures.push(id)
   if(!info.reach)continue
   await p.waitForTimeout(255)
   if(['reader','bakery','cellist','clerk','singer','runner','guide','reserve','drummer','writer'].includes(id))await shot(id+'-where',188)
   await use()
   await p.locator('#el-sheet[data-page=yFace]').waitFor()
   const str=await p.locator('#el-sheet').innerText()
   assert(str.includes(r.name)&&str.includes(r.first),str)
   if(['reader','tutor','reserve','drummer','singer'].includes(id))await shot(id,361)
   await act('y:back')
   assert(await p.evaluate(id=>!!JSON.parse(localStorage.getItem('yoshida.electives.year')).year.echo['met/'+id],id))
  }
  await back()
 }
 assert.deepEqual(failures,[])
 assert.deepEqual(errors,[])
 console.log('Checked 16 regulars, interaction prompts, their models, ground and saved memories')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

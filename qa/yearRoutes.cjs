'use strict'
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const {story}=await import('./year.mjs')
 const touch=process.argv.includes('mobile')
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-webgl','--disable-extensions','--mute-audio']})
 try{
 const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:720},isMobile:touch,hasTouch:touch})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,410))})
 await p.context().setOffline(true)
 await p.goto(pathToFileURL(path.resolve(touch?'qa/touch.html':'qa/qa.html')).href,{timeout:90000,waitUntil:'domcontentloaded'})
 p.setDefaultTimeout(6300)
 const act=async k=>p.locator('[data-e="'+k+'"]').first().click()
 const shot=async name=>p.screenshot({path:'qa/route-'+(touch?'m-':'')+name+'.jpg',quality:92})
 const states=[['firstTour','rain'],['walk','court'],['firstTour','gallery'],['stones','bridge']]
 await p.waitForFunction(()=>!!window.qa,null,{timeout:90000})
 let n=0
 for(const [ep,route] of states){
  if(process.env.ROUTE&&!process.env.ROUTE.includes(route))continue
  const s=story('research',0,{guide:route==='rain'?'inside':'raise'},ep)
  s.player.look=n++%2
  await p.evaluate(s=>localStorage.setItem('yoshida.electives.year',JSON.stringify(s)),s)
  if(await p.locator('[data-e="y:launch"]').count())await act('y:launch')
  await act('y:resume');await p.waitForTimeout(310)
  const result=await p.evaluate(route=>{
   qa.manual=true
   const {P,player,world,move}=qa.get(),{cos,sin,atan2,hypot}=Math
   const A=.058,C=cos(A),S=sin(A),x0=-2.65,z0=-57.13
   const local=()=>route==='bridge'?[P.x+4760,P.z+56]:[(P.x-x0)*C-(P.z-z0)*S,(P.x-x0)*S+(P.z-z0)*C]
   const hall=([x,z])=>route==='bridge'?[x-4760,z-56]:[x0+x*C+z*S,z0+z*C-x*S]
   const routes={
    court:[[22.3,-13.5],[21.96,-10.27],[21.7,-4.22],[21.27,-1.41],[18.6,-1.55],[9.2,-1.55],[7,2.71],[0,3.67]],
    gallery:[[32.92,-12.7],[32.94,-8.655],[32.94,-1],[32.97,3.58],[23,6],[5,5],[0,3.67]],
    rain:[[32.92,-12.7],[32.42,-6.9],[28.113,-6.9],[25.116,-6.735],[22.4,-4.206],[22.4,-.79],[10.521,-.801],[8.515,3.086],[.394,3.416]],
    bridge:[[.12,-10.4],[1.111,-14.67],[2.871,-15],[5.8,-14.83],[8.532,-14.82],...Array.from({length:15},(_,i)=>[4.37+1.396*(4+i),-15+.22*Math.sin((4+i)*.64)]),[31,-15],[35.4,-15],[34.614,-12.013],[35.311,-15],[31,-15],...Array.from({length:16},(_,i)=>[4.37+1.396*(18-i),-15+.22*Math.sin((18-i)*.64)]),[4.86,-14.93],[1.05,-14.771]]
   }
   const dt=.044,step=()=>{move(dt);qa.term.roam(dt,P,true)}
   const poses=[],rounded=v=>v.map(x=>+x.toFixed(2))
   let maxGap=0
   const follower=qa.scene.children.find(o=>o.name==='新生周 · junior')
   for(const wp of routes[route]){
    const [a,b]=hall(wp)
    let count=0
    qa.keys.add('KeyW');qa.keys.add('ShiftLeft')
    while(hypot(P.x-a,P.z-b)>.264&&count++<114){
     qa.setyaw(atan2(a-P.x,P.z-b));step()
     if(follower?.visible)maxGap=Math.max(maxGap,follower.position.distanceTo(P))
    }
    qa.keys.clear();for(let k=0;k<9;k++)step()
    if(route==='bridge'&&wp[0]===35.4){
     if(!qa.term.state.year.facts.crossed||qa.term.nearby?.id!=='ya-scene')return {stuck:'far shore',near:qa.term.nearby?.id,poses}
    }
    poses.push(rounded(local()))
    if(count>=114)return {stuck:wp,poses}
   }
   qa.setyaw(route==='bridge'?.947:-A)
   for(let i=0;i<=30;i++)step()
   qa.draw(.04)
   return {end:rounded(local()),maxGap,near:qa.term.nearby?.id,goal:qa.term.destination?.id}
  },route)
  await p.waitForTimeout(210)
  await shot(route)
  console.log(route,JSON.stringify(result))
  if(!result.stuck&&result.near==='ya-scene'){
   await p.keyboard.press('e')
   const choice=p.locator('[data-e^="y:choice:"]').first()
   if(await choice.isVisible()){
    await choice.click()
    const v=await p.evaluate(()=>{const y=qa.term.state.year;return {guided:y.facts.guided,skipped:y.skipped,detail:y.pending.detail}})
    if(ep==='firstTour')assert.equal(v.guided,true)
    if(ep==='walk')assert.ok(v.detail.includes('脚步声'))
   }else errors.push('No field dialogue at exit of '+route)
  }else errors.push('Route: '+route)
  await p.evaluate(()=>qa.manual=false)
  if(await p.locator('#el-sheet:not([hidden])').count())await act('back')
  await p.keyboard.press('p');await act('y:leave')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

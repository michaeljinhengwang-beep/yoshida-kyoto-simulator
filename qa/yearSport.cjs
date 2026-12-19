// Full-length input checks. No edits to the live clock, camera or lab state.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const {story}=await import('./year.mjs')
 const touch=process.argv.includes('mobile'),win=process.env.EXPECT!=='fall'
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-webgl','--mute-audio','--disable-extensions']})
 try{
  const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:720},isMobile:touch,hasTouch:touch})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.context().setOffline(true)
  await p.goto(pathToFileURL(path.resolve(touch?'qa/touch.html':'qa/qa.html')).href,{timeout:90000,waitUntil:'domcontentloaded'})
  p.setDefaultTimeout(10000)
  const act=async k=>p.locator('[data-e="y:'+k+'"]').first().click()
  const shot=async name=>p.screenshot({path:'qa/sport-'+(touch?'m-':'')+name+'.jpg',quality:91})
  await p.waitForFunction(()=>!!window.qa,null,{timeout:90000})
  const press={},loc={},controls={push:'Space',left:'a',right:'d'}
  const cdp=await p.context().newCDPSession(p)
  async function getCoords(){
   for(const k in controls){
    const el=p.locator('[data-held="'+k+'"]')
    if(await el.count()){
     const {x,y,width,height}=await el.boundingBox()
     assert.ok(x>0&&y>0&&x+width<=p.viewportSize().width+1&&y+height<=p.viewportSize().height+1)
     loc[k]={x:x+width*.5,y:y+height*.5,id:1+Object.keys(controls).indexOf(k)}
    }
   }
  }
  async function hold(id,active){
   if(!!press[id]===!!active)return
   press[id]=active
   if(!touch)return p.keyboard[active?'down':'up'](controls[id])
   const points=Object.keys(press).filter(k=>press[k]).map(k=>loc[k])
   await cdp.send('Input.dispatchTouchEvent',{type:active?'touchStart':'touchEnd',touchPoints:active?points:[]})
   if(!active){
    if(points.length)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points})
   }
  }
  const scenes=process.env.SPORT||'activity,training'
  for(const ep of scenes.split(',')){
   const s=story('film',0,{trip:'cycling'},ep)
   s.player.look=touch?0:1
   await p.evaluate(s=>localStorage.setItem('yoshida.electives.year',JSON.stringify(s)),s)
   if(await p.locator('[data-e="y:launch"]').count())await act('launch')
   await act('resume');await p.waitForTimeout(457)
   if(touch)await p.locator('#use').tap();else await p.keyboard.press('e')
   await act('lab')
   if(ep==='training')await act('edit:weight:0')
   await act('stage')
   await getCoords()
   await p.waitForTimeout(635)
   await shot(ep+'-start')
   if(ep==='activity'){
    let live,next=6
    const before=Date.now()
    await hold('push',true)
    do{
     await p.waitForTimeout(40)
     live=await p.evaluate(()=>qa.term.state.year.lab)
     if(live.finished)break
     if(live.distance>next&&live.distance<28){
      if(Math.abs(live.balance)<.29&&!press.left&&!press.right){
       await shot('lane-'+next);next+=9
      }
     }
     const correction=Math.abs(live.balance)>.214
     await hold('left',win&&correction&&live.balance>0)
     await hold('right',win&&correction&&live.balance<0)
     if(win&&live.speed>=1.48)await hold('push',false)
     else if(!win||live.speed<1.089)await hold('push',true)
    }while(Date.now()-before<61000)
    for(const k in controls)await hold(k,false)
    console.log(touch?'touch':'keyboard','cycle',JSON.stringify(live))
    await shot('finish')
    assert.equal(live.finished,true)
    if(win){assert.equal(live.hits,0);assert.ok(live.time>=17)}else assert.ok(live.hits>0||live.time<17)
   }else{
    for(let i=0;i<3;i++){
     await hold('push',true)
     await p.waitForFunction(()=>parseFloat(document.querySelector('.yr-gauge i').style.left)>68)
     await hold('push',false)
     await p.waitForTimeout(1387)
    }
    const x=await p.evaluate(()=>qa.term.state.year.lab)
    console.log(touch?'touch':'keyboard','bench',JSON.stringify(x))
    assert.ok(x.done&&x.reps>=2)
   }
   await act('halt');await act('submit')
   const live=await p.evaluate(()=>qa.term.state.year)
   if(ep==='activity')assert.equal(live.facts.wash,win)
   await p.locator('[data-e="back"]').first().click()
   await act('phone');await act('leave')
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

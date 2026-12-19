const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-webgl','--disable-extensions','--mute-audio']})
 try{
 const touch=process.argv.includes('mobile'),live=process.env.SITE
 const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:720},isMobile:touch,hasTouch:touch})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,390))})
 if(!live)await p.context().setOffline(true)
 await p.goto(live||pathToFileURL(path.resolve(touch?'qa/touch.html':'qa/qa.html')).href,{timeout:90000,waitUntil:'domcontentloaded'})
 const act=async k=>{const a=p.locator((k.startsWith('album:')&&await p.locator('.el-roster').count()?'.el-roster ':'')+'[data-e="'+k+'"]');const b=await a.count()?a.first():p.locator('[data-e="'+k+'"]').first();if(touch)await b.tap();else await b.click()}
 const shot=async name=>{await p.waitForTimeout(410);await p.screenshot({path:'qa/ew-'+(live?'web-':'')+(touch?'m-':'')+name+'.jpg',quality:91})}
 try{
  await p.locator('#freeWalk').waitFor({timeout:100000})
  for(const name of ['mio','riku','aoi','kiryu','zhou','arai','saki','chiharu','new0','new1']){
   await act('album:'+name);await shot(name)
   if(name==='mio'){await act('zoomModel');await shot('full')}
   if(name==='new1'||name==='new0'){await act('moveModel');await shot(name+'-walk');await act('moveModel');await shot(name+'-run')}
  }
  await act('kitModel');await shot('team');await act('kitModel')
  for(const name of ['singer','reserve','guide','runner','bakery','drummer','cellist','porter','reader','botany','clerk','writer','theatre','painter','coffee','tutor']){
   await act('album:'+name)
   assert(await p.locator('.el-roster .selected svg').count()===1)
   if(['singer','runner','cellist','reader','theatre','coffee'].includes(name))await shot('day-'+name)
   if(name==='reserve'){await act('kitModel');await shot('reserve')}
  }
  await act('back');await act('create');await shot('join');await act('pick:look:1');await shot('join1');await act('pick:look:0');await act('start');await shot('wear')
  const use=p.locator('#use')
  if(touch)await use.tap();else await use.click()
  await shot('closeup');await act('door');await shot('after')
  assert.equal(errors.length,0)
  console.log('Verified album, outfit and opening conversation',touch?'touch':'desktop',p.url().slice(-74))
 }catch(e){console.error((await p.locator('body').innerText()).slice(-320));throw e}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

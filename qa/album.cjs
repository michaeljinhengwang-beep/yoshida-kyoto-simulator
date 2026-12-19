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
 const act=async k=>{const a=p.locator('[data-e="'+k+'"]').first();if(touch)await a.tap();else await a.click()}
 const shot=async name=>{await p.waitForTimeout(410);await p.screenshot({path:'qa/ew-'+(live?'web-':'')+(touch?'m-':'')+name+'.jpg',quality:91})}
 try{
  await p.locator('#freeWalk').waitFor({timeout:100000})
  for(const name of ['mio','riku','aoi','kiryu','new0','new1']){
   await act('album:'+name);await shot(name)
   if(name==='mio'){await act('zoomModel');await shot('full')}
  }
  await act('back');await act('create');await act('start');await shot('wear')
  const use=p.locator('#use')
  if(touch)await use.tap();else await use.click()
  await shot('closeup');await act('door');await shot('after')
  assert.equal(errors.length,0)
  console.log('Verified album, outfit and opening conversation',touch?'touch':'desktop',p.url().slice(-74))
 }catch(e){console.error((await p.locator('body').innerText()).slice(-320));throw e}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

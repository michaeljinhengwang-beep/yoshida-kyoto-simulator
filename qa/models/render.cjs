const {chromium}=require('playwright-core')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--disable-extensions','--mute-audio']})
 try{
  const page=await browser.newPage()
  await page.context().setOffline(true)
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('console',msg=>{if(msg.type()==='error'){console.error(msg.text().slice(0,1250));errors.push(msg.text())}})
  const js=require('esbuild').buildSync({entryPoints:['qa/models/preview.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
  await page.addScriptTag({content:js})
  await page.waitForFunction(()=>!!window.studio,null,{timeout:5000})
  for(const item of process.argv.slice(2)){
   const [id,a=0,v=0,e=0]=item.split(':')
   const data=await page.evaluate(opts=>window.studio(...opts),[id==='all'?null:id.split(','),+a,+v,+e])
   fs.writeFileSync('qa/models/'+item.replaceAll(':','_')+'.jpg',Buffer.from(data,'base64'))
  }
  assert.equal(errors.length,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

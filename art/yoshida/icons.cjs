const {chromium}=require('playwright-core'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-webgl','--disable-extensions','--mute-audio']})
 try{
  const p=await browser.newPage()
  await p.context().setOffline(true)
  p.on('pageerror',e=>console.error(String(e.stack).slice(0,512)))
  const src=require('esbuild').buildSync({entryPoints:['art/yoshida/icons.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
  await p.addScriptTag({content:src})
  await p.waitForFunction(()=>!!window.icons,null,{timeout:15000})
  const icons=await p.evaluate(()=>window.icons)
  fs.writeFileSync('src/campusIcons.js','// Rendered with art/yoshida/icons.cjs\nexport default '+JSON.stringify(icons)+'\n')
  console.log('Cast thumbnails',Object.keys(icons).length)
 }finally{await browser.close()}
})().catch(e=>{console.log(e);process.exitCode=1})

// Exercise the actual motion controller and look at the public library from eye height.
const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--mute-audio','--disable-extensions']})
 try{
  const page=await browser.newPage({viewport:{width:1056,height:608}})
  page.on('pageerror',e=>console.error(e.stack?.slice(0,610)))
  page.on('console',m=>{if(m.type()==='error') console.error(m.text().slice(0,310))})
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(path.resolve('qa/qa.html')).href,{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>window.qa!=null,null,{timeout:60000})
  await page.evaluate(()=>{document.querySelector('#freeWalk')?.click();qa.manual=true;qa.visit(0,0);qa.draw(0)})
  console.log(await page.evaluate(()=>{
   const {world,move,P}=qa.get(),{L,levels}=world.stacks
   let rows=[]
   for(let [u,v,length,i] of [[4.356,-7.79,7.53,0],[11.205,-21.422,7.52,0],[11.205,-21.422,7.52,1]])for(let dir of [1,-1]){
    const [x,z]=L.p(u,dir===1?v-.001+1.19:v-length-1.19)
    qa.go(x,z,(dir===1?0:Math.PI)-L.a,0,levels[i+(dir<0)])
    const start=P.y
    qa.keys.add('KeyW')
    for(let j=0;j<196;j++)move(1/30)
    qa.keys.clear()
    let ok=Math.abs(P.y-levels[i+(dir>0)])<.13
    rows.push([ok?'ok':'blocked',u,dir,start,...L.inv(P.x,P.z).map(v=>v.toFixed(2)),P.y])
   }
   for(let v of world.stacks.views){
    qa.go(...v.slice(1));rows.push([v[0],...L.inv(P.x,P.z).map(v=>v.toFixed(2)),P.y,Math.hypot(v[1]-P.x,v[2]-P.z).toFixed(1)])
   }
   return rows
  }))
  await page.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}'})
  const views={first:[.7,-7.3,.17,1],bottom:[4.356,-5.6,0,1,.23],landing:[4.35,-17.19,Math.PI,2,-.29],second:[-3,-25,-.68,2],desk:[8,-6.6,-2.23,2],third:[15.5,-17.72,1.1,3],media:[10.3,-7.71,-2.105,3],group:[18.52,-45.05,-.28,3],rear:[11.205,-19.48,0,2,.14],study:[-6.84,-3.86,-1.27,1],book:[13.63,-41.688,-.31,2],cafe:[1.16,-1.4,-.48,0],cafeext:[3,8,-.25,0],room:[0,-10,0,-1],paper:[8,-5.08,-.31,-2]}
  for(const [id,v] of Object.entries(views)){
   if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
   await page.evaluate(([u,v,a,i,p=-.105])=>{
    const {L,levels}=qa.get().world.stacks
    let [x,z]=L.p(u,v),y=levels[i-1]||.059,angle=L.a
    if(i===0){angle=Math.PI+.019;x=-30.011+u*Math.cos(angle)+v*Math.sin(angle);z=-11.949-u*Math.sin(angle)+v*Math.cos(angle)}
    if(i<0){x=u;z=v;angle=0}
    qa.resume();qa.go(x,z,a-angle,p,y);qa.draw(.032);qa.snap(x,y+1.575,z,a-angle,p)
   },v)
   await page.screenshot({path:'qa/lib-'+id+'.jpg',quality:92,timeout:10000})
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,570));process.exitCode=1})

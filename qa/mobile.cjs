const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path')
const testSite=process.argv[2]==='site',live=process.argv[2]==='live'||testSite,prefix=testSite?'site':live?'live':'phone'
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-webgl','--disable-extensions','--mute-audio']})
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2.5,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'})
 const errors=[],packs=new Set()
 p.on('pageerror',e=>{errors.push(e.message.slice(0,150));console.log(e.message.slice(0,150))})
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){console.log(m.type(),m.text().slice(0,190));if(m.type()==='error')errors.push(m.text().slice(0,120))}})
 p.on('response',r=>{if(r.url().endsWith('.bin'))packs.add(r.url().split('/').pop())})
 const cdp=await p.context().newCDPSession(p)
 const fingers=new Map()
 const send=kind=>cdp.send('Input.dispatchTouchEvent',{type:kind,touchPoints:[...fingers.values()]})
 async function finger(id,pos){
   if(!pos){fingers.delete(id);await send('touchEnd');return}
   const fresh=!fingers.has(id)
   fingers.set(id,{id,x:pos[0],y:pos[1],radiusX:4,radiusY:4,force:.7})
   await send(fresh?'touchStart':'touchMove')
 }
 const center=async s=>{const r=await p.locator(s).boundingBox();if(!r)throw Error('Missing '+s);return [r.x+r.width/2,r.y+r.height/2]}
 const shot=name=>p.screenshot({path:'qa/'+prefix+'-'+name+'.jpg',type:'jpeg',quality:87,scale:'css'})
 const tap=selector=>p.locator(selector).tap({timeout:6500})
 const wait=t=>p.waitForTimeout(t)
 const get=()=>p.evaluate(()=>{const {P,air,flight,ground,yaw,combat,profile,camera}=qa.get();return {pos:P.toArray().map(n=>+n.toFixed(3)),alt:+(P.y-ground).toFixed(3),yaw,air,flight,profile,spell:combat?.skill,cin:combat?.cinematic,domain:combat?.inDomain,view:camera.aspect}})
 const step=async(n=2)=>{if(live)await wait(n*34);else await p.evaluate(n=>{for(let i=0;i<n;i++)qa.draw(1/30)},n)}
 const choose=async(name)=>{await tap('#role');await step();await p.locator('#paper .party button').filter({hasText:name}).tap({timeout:8000});await step(3)}
 const key=s=>'#moves button[data-move="'+s+'"]'
 const start=Date.now()
 if(!live)await p.context().setOffline(true)
 if(testSite)await p.route('https://localhost/yoshida-kyoto-simulator/**',async route=>{
   const filename=new URL(route.request().url()).pathname.split('/').pop()||'index.html'
   if(!/^(?:index\.html|campus\.jpg|kyoto-[a-f0-9]+\.bin)$/.test(filename))return route.abort()
   await route.fulfill({path:path.resolve('dist/pages',filename)})
 })
 await p.goto(testSite?'https://localhost/yoshida-kyoto-simulator/':live?'https://michaeljinhengwang-beep.github.io/yoshida-kyoto-simulator/':pathToFileURL(path.resolve('qa/touch.html')).href,{waitUntil:'domcontentloaded',timeout:65000})
 if(live){await wait(510);await shot('load')}
 await p.locator('#loading').waitFor({state:'hidden',timeout:165000})
 await tap('#freeWalk')
 assert.equal(await p.locator('html.mobile #stick').count(),1)
 if(!live)await p.evaluate(()=>qa.manual=true)
 else{
  const required=await p.evaluate(()=>JSON.parse(document.querySelector('#kyoto-packs').textContent).mobile.files.map(x=>x.name))
  assert.deepEqual(packs,new Set(required))
 }
 console.log('Loaded',prefix,Date.now()-start,'ms',packs.size,'packs',await p.evaluate(()=>[world.width,world.height,innerWidth,innerHeight]))
 await shot('start')
 const a=await center('#stick'),origin=live?null:await get()
 await finger(1,a);await finger(1,[a[0],a[1]-58]);await step(5)
 await finger(2,[461,196]);await finger(2,[522,177]);await step(5)
 await finger(2);await step(2)
 await finger(3,await center('#leap'));await step(4)
 if(!live){
  const mid=await get();console.log('multitouch',mid)
  assert(mid.air&&mid.pos[2]<origin.pos[2]-.75&&mid.yaw>origin.yaw+.1)
 }
 await finger(3);await finger(1);await step(24)
 await tap('#role');await step();await shot('cast')
 await p.locator('#paper .party button').filter({hasText:'五条悟'}).tap({timeout:8500});await step(7)
 await shot('gojo')
 await tap(key('F'));await step(12)
 await finger(1,await center('#leap'));await step(19)
 await finger(1);await step(4);await shot('flight')
 const up=live?null:await get()
 await finger(1,await center('#descend'));await step(15);await finger(1)
 if(!live){
  const down=await get()
  console.log('altitude',up.alt,down.alt)
  assert(up.flight&&up.alt>3&&down.alt<up.alt)
 }
 await tap(key('F'));await step(48)
 if(!live)assert(!(await get()).flight)
 await tap(key('L'));await step(7);await shot('purple')
 await tap('#skip');await step(8)
 if(!live)assert(!(await get()).cin)
 await p.setViewportSize({width:390,height:844})
 await step(7);await wait(310);await shot('tall')
 await tap(key('G'));await step(10);await shot('cut')
 await tap('#skip');await step(5);await shot('domain')
 await tap(key('G'));await step(5)
 await tap('#role');await step(2);await wait(300);await shot('tallcast')
 await p.locator('#paper .party button').filter({hasText:'伏黑惠'}).tap({timeout:8500});await step(7)
 await shot('meg')
 await tap(key('G'));await step(4)
 await tap('#skip');await step(5)
 await tap(key('K'));await step(4);await shot('nue')
 if(!live){const g=await get();assert(g.domain&&g.cin&&g.spell==='K')}
 await tap('#skip');await step(10);await tap(key('G'));await step(5)
 await tap('#mini');await step(2);await shot('map')
 await tap('#cross');await step(2)
 await tap('#pause');await wait(156);await shot('pause')
 assert.equal(await p.locator('#paper[data-panel=pause]').count(),1)
 await p.locator('#paper button').filter({hasText:'乘车'}).first().tap();await wait(310)
 await p.locator('#paper .choice').first().tap();await step(6);await shot('bus')
 await tap('#advance');await step(2)
 assert.equal(await p.locator('#paper[data-panel=stop]').count(),1)
 await tap('#cross');await step(4)
 if(!live){
  await p.setViewportSize({width:844,height:390});await wait(120)
  await p.evaluate(()=>{qa.visit(0);qa.visit(0,qa.get().world.views.findIndex(v=>v[0].includes('投篮')));qa.draw(.04)})
  await tap('#use')
  await p.locator('#paper button').filter({hasText:'开始训练'}).first().tap()
  await p.waitForSelector('#drill[data-touch]',{timeout:10000})
  await finger(1,await center('[data-aim="1"]'));await step(3)
  await finger(2,await center('#drill .throw'));await step(4);await finger(1);await step(12);await shot('drill');await finger(2);await step(32)
  await tap('#drill .leave');await step(3)
  assert.equal(await p.locator('#drill').count(),0)
  await p.setViewportSize({width:667,height:335});await wait(180)
  await p.evaluate(()=>{qa.visit(2);qa.draw(.03)});await step(3);await shot('small')
  const a=await center('#stick')
  await finger(4,a);await finger(4,[a[0],a[1]-44]);await step(3)
  fingers.clear();await send('touchCancel');await step(18)
  assert(!(await p.locator('#stick').evaluate(x=>x.classList.contains('moving'))))
  console.log('gpu',await p.evaluate(()=>[qa.renderer.getContext().getError(),qa.preset.name,qa.renderer.info.render.calls]))
 }
 assert.deepEqual(errors,[])
 console.log('OK - mobile input, rotation, combat, map and transit')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,840));process.exitCode=1})

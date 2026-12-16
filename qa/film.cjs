// Actual WebGL views of the opening, dates and campus, on an isolated profile.
const {chromium}=require('playwright-core'),path=require('path'),{pathToFileURL}=require('url')
const mobile=process.argv.includes('phone')
const ids=process.argv.slice(2).filter(s=>s!=='phone')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--mute-audio','--disable-extensions']})
 const errors=[]
 try{
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile})
  p.on('pageerror',e=>{if(errors.length<3)console.error(e.stack?.slice(0,530));errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error'&&errors.length<6){errors.push(m.text().slice(0,80));console.error(m.text().slice(-600))}})
  await p.context().setOffline(true)
  await p.goto(pathToFileURL(path.resolve('qa/'+(mobile?'touch':'qa')+'.html')).href,{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>!!window.qa,null,{timeout:60000})
  const act=(...ids)=>p.evaluate(ids=>{for(const key of ids)qa.term.action(key)},ids)
  let n=0
  async function snap(id,prepare){
   if(ids.length&&!ids.includes(id))return
   if(prepare)await prepare()
   await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1))))))
   await p.waitForTimeout(n++?365:1200)
   await p.screenshot({path:'qa/'+(mobile?'touch-':'film-')+id+'.jpg',quality:94,timeout:10000})
   const state=await p.evaluate(()=>[qa.term.menu,qa.term.movie?.place,qa.term.movie?.k,document.querySelector('.handset-body')?.scrollHeight])
   console.log(id,state.join(' '))
  }
  await snap('cover');await act('start')
  for(let id of ['gate','room','hall','score','tree','pinned']){
   await snap(id)
   await act('next')
  }
  await snap('roam')
  await p.keyboard.press('e');await snap('notice')
  await act('chat','reach');await snap('chat')
  await act('day');await snap('day');await act('fast');await snap('wed')
  await act('choose:run');await snap('meet');await act('skip');await snap('jog')
  await act('autoRun');await snap('first');await act('skip','sit','depart','choose:coach','lessonFinish');await snap('commons')
  await act('skip')
  for(const place of ['books','night','media','cafe','sunset','gym','shelf','silent','rain','bank','home']){
    await snap(place,()=>p.evaluate(place=>{
     const t=qa.term
     t.info.album.push({lines:['凛|今天也一起回去吧。','凛|下次见。'],pair:true,k:0,d:88,p:2,emotional:place==='night',place,title:'每周三，鸭川见'})
     t.action('replay:'+(t.info.album.length-1))
    },place))
  }
  const additional={
   lamp:['gate',3,67],desk:['books',3,66],dusk:['tree',2,29],umbrellas:['cafe',2,44],kitchen:['cafe',3,75],
   hand:['sunset',2,121,1],smile:['sunset',2,121,4],cinema:['media',2,36],close:['media',2,36,1],
   tear:['night',3,65,2],study:['books',1,93,1],summer:['gate',1,109]
  }
  for(const [name,setup] of Object.entries(additional)){
   await snap(name,()=>p.evaluate(([place,p,d,k=0])=>{
     const t=qa.term
     const lines=['只要今天。','那张画着乌龟的蓝色车票。','凛|想到这里，我忽然有些不好意思。','我|今天之后呢？','凛|那么，明天也见。']
     t.info.album.push({lines,pair:d!==67&&d!==109&&d!==29,k:0,d,p,emotional:place==='night'||place==='sunset',end:place==='sunset',rainy:d===44,place,title:'每周三，鸭川见'})
     t.action('replay:'+(t.info.album.length-1))
     for(let i=0;i<k;i++)t.action('next')
   },setup))
  }
  await snap('stat',()=>act('stat'));await snap('book',()=>act('book'))
  if(errors.length)throw Error('Unexpected errors '+errors.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,330));process.exitCode=1})

const {chromium}=require('playwright-core'),path=require('path'),{pathToFileURL}=require('url')
const width=960
;(async()=>{
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-webgl','--disable-extensions','--mute-audio']})
try{
const p=await b.newPage({viewport:{width,height:Math.round(width*9/16)}})
p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,1950))})
p.on('pageerror',e=>console.log('FAIL',String(e.stack).slice(0,430)))
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-610))})
await p.context().setOffline(true)
await p.goto(pathToFileURL(path.resolve('qa/qa.html')).href)
await p.waitForFunction(()=>window.qa||document.querySelector('#status').textContent.includes('Error'),null,{timeout:50000})
if(!await p.evaluate(()=>!!window.qa))throw Error(await p.textContent('#status'))


await p.locator('#freeWalk').click()
const results=await p.evaluate(()=>{
 const check=(ok,why)=>{if(!ok)throw new Error(why)}
 const advance=n=>{for(let i=0;i<n;i++)qa.draw(.05)}
 const key=k=>qa.press('Key'+k)
 qa.manual=true;qa.setGraphics(0);qa.visit(0,0);advance(1)
 window.choose=label=>{
 qa.press('KeyC')
 const button=Array.from(document.querySelectorAll('#paper button')).find(b=>b.textContent.includes(label))
 if(!button)throw Error('Missing '+label)
 button.click()
 qa.draw(.035)
}
 const results=[]
 const target=()=>qa.get().cast.find(a=>Math.abs(a.root.position.x-2.877)<.01&&Math.abs(a.root.position.z+13.771)<.01)
 for(const hero of ['五条悟','伏黑惠','虎杖悠仁']){
   choose(hero)
   const id=qa.get().profile
   for(const move of 'JKL'){
     qa.visit(0)
     const at=target(),pos=at.root.position
     check(!at.dead&&qa.get().crowd.down===0,'fresh scene')
     const near=id===12&&move!=='L'
     qa.go(pos.x,near?pos.z-1.201:-7.8,near?Math.PI:0,-.024)
     advance(2)
     key(move);advance(2)
     let {combat,crowd}=qa.get()
     check(!at.dead&&combat.skill===move,'early impact '+id+move)
     if(id!==12){
        check(combat.cinematic,'intro '+move)
        qa.press('Space');advance(1)
        check(!combat.cinematic&&!qa.get().air,'skip '+move)
     }
     let frames=0
     for(;!at.dead&&frames<24;frames++)advance(1)
     check(at.dead&&at.fall&&crowd.down>0,'missed '+id+move)
     let count=crowd.down
     advance(5)
     check(at.dead&&crowd.down>=count,'state lost')
     advance(56)
     check(!at.fall&&!at.root.visible&&at.dead,'cleanup '+id+move)
     check(!qa.renderer.getContext().isContextLost()&&qa.renderer.getContext().getError()===0,'WebGL '+id+move)
     results.push([id+move,frames,crowd.down])
     if(move==='L'){
       choose(hero);advance(2)
       check(at.dead&&!at.root.visible,'respawn after C')
       qa.visit(0,1);advance(1)
       check(at.dead&&!at.root.visible,'respawn after fast travel')
     }
   }
   qa.visit(0);qa.go(2.877,-7.8,0);advance(1)
   const start=qa.get().P.clone()
   key('G');advance(2)
   if(id!==12){
     check(qa.get().combat.cinematic,'domain missing')
     qa.press('Space');advance(2)
   }
   key('J');advance(2)
   if(id!==12)qa.press('Space')
   advance(18)
   check(qa.get().crowd.down===0,'NPC hit outside domain')
   key('G');advance(1)
   check(!qa.get().combat.inDomain&&qa.get().P.distanceTo(start)<.01&&qa.get().c.group.visible,'return')
 }
 // Isolate a moving person and exercise the occlusion gate on a swept segment.
 const {crowd,cast,physics}=qa.get()
 const walker=cast.find(a=>a.walk)
 const pos=walker.root.position.clone();pos.y+=1
 const line=pos.clone();line.x+=.33
 const original=physics.rayDist
 try{
   physics.rayDist=()=>0
   crowd.hit(line,line,'10K',.5)
   check(!walker.dead,'wall ignored')
 }finally{physics.rayDist=original}
 const left=pos.clone(),right=pos.clone();left.x-=2;right.x+=2
 crowd.hit(left,right,'10L',.5)
 check(walker.dead,'walker missed')
 const before=crowd.down
 crowd.hit(left,right,'10L',.5)
 check(before===crowd.down,'double hit')
 advance(51)
 check(!walker.root.visible&&!walker.fall,'walker returned')
 let shops=0
 for(let i=0;i<3;i++){
   qa.visit(i);advance(2)
   for(const s of qa.get().c.spots.filter(s=>s.items)){
     if(s.title.includes('自动售货机'))check(!s.vendor,'vending machine linked')
     else {check(s.vendor,'no vendor for '+s.title);shops++}
   }
 }
 check(shops===10,'merchant count')
 check(!qa.renderer.info.programs.some(m=>m.diagnostics?.runnable===false),'shader')
 return {results,shops}
})
if(errors.length)throw Error(JSON.stringify(errors))
console.log('OK',JSON.stringify(results))
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

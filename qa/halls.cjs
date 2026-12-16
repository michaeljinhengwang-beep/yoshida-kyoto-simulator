// Check the much harder case than fast travel: can one reach every activity
// from outside using the same solids, proxy glazing and vertical clearance?
const {chromium}=require('playwright-core'),path=require('path'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--mute-audio','--disable-extensions']})
 try{
  const page=await b.newPage({viewport:{width:1056,height:608}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message.slice(0,185)))
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(path.resolve('qa/qa.html')).href,{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>!!window.qa,null,{timeout:58000})
  await page.locator('#freeWalk').click()
  const result=await page.evaluate(()=>{
   qa.manual=true
   const {P,move,world,c,physics,cast}=qa.get()
   const {L,levels,afloat}=world.stacks
   const fmt=v=>+v.toFixed(2),report=[],miss=[]
   function check(name,f,minX,maxX,minZ,maxZ,y,start,doors,level,r=.226,h=1.79){
    const first=level===1
    const s=.296,nx=Math.floor((maxX-minX)/s)+1,nz=Math.floor((maxZ-minZ)/s)+1
    const pos=(u,v)=>Math.round((u-minX)/s)+nx*Math.round((v-minZ)/s)
    const XX=i=>minX+i%nx*s,ZZ=i=>minZ+Math.floor(i/nx)*s
    const blocked=new Int8Array(nx*nz),seen=new Int32Array(nx*nz)
    let tested=0
    const people=cast.filter(a=>a!==qa.get().player).map(a=>a.root.position).filter(p=>Math.abs(p.y-y)<1.58&&Math.abs(p.x-f.p(0,0)[0])<62)
    function fit(i){
     if(i<0||i>=nx*nz)return false
     if(blocked[i])return blocked[i]>0
     const [x,z]=f.p(XX(i),ZZ(i)),g=world.height(x,z,y)
     tested++
     let clear=Math.abs(g-y)<(first?.997:.286)
     if(first&&ZZ(i)<0&&g<.65)clear=false
     if(clear&&(!afloat(x,z,g)&&c.solid(x,z,r)||physics.hit(x,g,z,h,r,.289)))clear=false
     if(clear)for(let p of people)if((x-p.x)**2+(z-p.z)**2<.225){clear=false;break}
     blocked[i]=clear?1:-1
     return clear
    }
    let i0=pos(...start)
    if(!fit(i0)){
     for(let j=0;j<nx*nz;j++){
      const n=j%nx-(nx>>1),m=Math.floor(j/nx)-(nz>>1)
      if(Math.abs(n)>4||Math.abs(m)>4)continue
      if(fit(i0+n+nx*m)){i0+=n+nx*m;break}
     }
    }
    let queue=[i0],cursor=0
    seen[i0]=1
    while(cursor<queue.length){
     const i=queue[cursor++]
     for(const j of [i-1,i+1,i-nx,i+nx]){
      if(seen[j]||Math.abs(j%nx-i%nx)>1||!fit(j))continue
      queue.push(j);seen[j]=seen[i]+1
     }
    }
    const tags=[]
    const targets=[...doors]
    for(let p of c.spots){
     const [u,v]=f.inv(p.x,p.z)
     if(Math.abs(p.y-y-1.5)>1.09||u<minX||u>maxX||v<minZ||v>maxZ||!p.id)continue
     targets.push([p.id,u,v,p.radius])
    }
    for(const [id,u,v,limit=.68] of targets){
     let dist=Infinity,cell=-1
     for(let j of queue){
      let d=(XX(j)-u)**2+(ZZ(j)-v)**2
      if(d<dist){dist=d;cell=j}
     }
     dist=Math.sqrt(dist)
     if(dist>limit)miss.push([name,id,fmt(u),fmt(v),fmt(dist),fmt(XX(cell)),fmt(ZZ(cell))])
     tags.push(id+':'+fmt(dist))
    }
    report.push({name,reached:cursor,tested,start:[fmt(XX(i0)),fmt(ZZ(i0))],tags:tags.join(' ')})
   }
   for(let j=0;j<3;j++){
    let stairs=[['rear',11.205,j===2?-29.99:-20.547]]
    if(j<2)stairs.push(['front',4.356,j===1?-16.444:-6.952])
    if(j===1)stairs.push(['fromRear',11.205,-29.99])
    if(j===2)stairs.push(['room1',23.913,-47.436],['room2',18.327,-47.436],['room3',-18.867,-9.093],['room4',-23.768,-9.02],['room5',-16.45,-4.46],['theatre door',-9.211,-8.326],['theatre aisle',-9.181,-3.129],['theatre front',-11.048,-2.781],['AV desk',-4.964,-3.015,1.43])
    check('L'+(j+1),L,-25.374,25.374,-52.293,j?0:5.292,levels[j],[[3.331,4.302],[4.356,-16.295],[11.205,-30.194]][j],stairs,j+1)
   }
   const a=Math.PI+.019,X=-30.011,Z=-11.949,U=Math.sin(a),V=Math.cos(a)
   const C={p:(x,z)=>[X+V*x+U*z,Z-U*x+V*z],inv:(x,z)=>[(x-X)*V-(z-Z)*U,(x-X)*U+(z-Z)*V]}
   check('Dining',C,-14.64,14.64,-14.115,4.5,.064,[0,3.884],[['counter',-.685,-8.751],['east',-12,-3.52],['west',12,-3.52]],0)
   return {report,miss}
  })
  for(const r of result.report)console.log(r.name,r.reached+'/'+r.tested,r.start,r.tags)
  console.log('miss',result.miss)
  if(errors.length||result.miss.length)throw Error(errors[0]||'Inaccessible locations')
 }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack||e).slice(0,410));process.exitCode=1})

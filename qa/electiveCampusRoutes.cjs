// Run from repository root with node qa/electiveCampusRoutes.cjs.
// Headless scene check using real campus meshes, avatars, trunks and raycasts.
// The HTML fixture is served from memory so it never overwrites QA or release files.
const {chromium}=require('playwright-core'),fs=require('node:fs'),esbuild=require('esbuild')
;(async()=>{
 const shim={name:'campus-only',setup(build){
   build.onLoad({filter:/[\\/]elective\.js$/},args=>({contents:`
    import {electiveCampus} from './electiveCampus.js'
    import {hall,local} from './electiveCampusSet.js'
    export function elective(host){
      const set=electiveCampus(host)
      return {set,hall,local,host,front(){},roam(){},limitCamera:set.limitCamera,blocked:()=>false,hold:(x,y,z)=>set.solid(x,z,.33)}
    }`,resolveDir:require('path').dirname(args.path)}))
 }}
 const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,
    plugins:[shim,require('../light-packing.cjs')],target:'es2021',external:['node:module'],legalComments:'none',
    define:{'globalThis.process':'undefined',DEBUG:'true'}})).outputFiles[0].text
 const html=fs.readFileSync('index.html','utf8').replace('<!--game-->',()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
 const server=require('node:http').createServer((req,res)=>{
   if(req.url!=='/'){res.writeHead(404);return res.end()}
   res.setHeader('content-type','text/html;charset=utf-8');res.end(html)
 })
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 server.unref()
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--mute-audio','--disable-extensions']})
 try{
 const p=await b.newPage({viewport:{width:1100,height:620}}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message.slice(0,180));console.log(errors.at(-1))})
 await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000})
 server.close()
 await p.waitForFunction(()=>!!window.qa,null,{timeout:90000})
 const base=await p.evaluate(()=>{
 qa.manual=true
 const {world,c,cast,physics,P}=qa.get(),{set,hall,local}=qa.term
 const s={step:0,d:0,rain:true,flags:{},time:512,scope:'',path:''}
 const [x,z]=set.points.lock
 P.x=x;P.z=z;P.y=world.height(x,z)
 set.update(s,.016,P)
 const can=(x,z)=>{
   const y=world.height(x,z)
   if(c.solid(x,z,.246))return 'solid'
   if(physics.hit(x,y,z,1.79,.226,.289))return 'physics'
   if(set.solid(x,z,.33))return 'set'
   if(cast.some(a=>a!==qa.get().player&&Math.abs(y-a.root.position.y)<1.58&&Math.hypot(x-a.root.position.x,z-a.root.position.z)<.5))return 'person'
   return ''
 }
 const check=(from,to)=>{
   let count=0,misses=[]
   for(let i=0;i<=100;i++){
     const pos=from.map((v,j)=>v+(to[j]-v)*i/100)
     const [x,z]=hall(...pos),err=can(x,z)
     if(err){count++;if(misses.length<2)misses.push([pos.map(k=>+k.toFixed(2)),err])}
   }
   return count?{from,to,count,misses}:null
 }
 const routes={court:[[30,-14.2],[22.3,-13.5],[21.96,-10.27],[21.7,-4.22],[21.27,-1.41],[18.6,-1.55],[9.2,-1.55],[7,2.71],[0,3.67],[0,-24]],
   corridor:[[30,-14.2],[32.92,-12.7],[32.94,-8.655],[32.94,-1],[32.97,3.58],[23,6],[5,5],[0,3.67],[0,-24]],
   rain:[[32.9,-6.9],[26.6,-6.9],[23,-6.9],[21.7,-4.22]]}
 const blocked=[]
 for(const seq of Object.values(routes))for(let i=1;i<seq.length;i++){
   let fail=check(seq[i-1],seq[i]);if(fail)blocked.push(fail)
 }
 const warps=Object.fromEntries(Object.entries(set.points).map(([k,v])=>[k,can(...v)||'ok']))
 window.sim={P,s,set,c,world,can,local,hall,routes}
 return {blocked,warps}
 })
 console.log(JSON.stringify(base))
 if(process.argv.includes('--shots'))for(const [id,x,y,z,a,pitch] of [['first',27.32,2.04,-69.422,-.13,-.08],['door',26.6,1.6,-73,-.058,0],['walk',29.73,1.6,-73.64,3.08,0],['branch',18.48,1.634,-71,2.86,-.14],['vend',15.8,1.61,-59.7,-.09,-.04],['cafe',-31.856,1.61,-8.7,-1.24,-.16],['class',-4,2.25,-81,-.058,0]]){
   await p.evaluate(([id,x,y,z,a,pitch])=>{
     const {s,P,set}=sim
     P.set(x,y-1.55,z)
     if(id==='cafe'){s.step=7;s.d=7;s.scope='public'}
     set.update(s,.05,P);qa.snap(x,y,z,a,pitch)
   },[id,x,y,z,a,pitch])
   await p.waitForTimeout(170)
   await p.screenshot({path:'qa/electiveCampus-'+id+'.jpg',quality:91})
 }
 const check=await p.evaluate(()=>{
   const {s,set,P,world,can,routes,hall,local}=sim
   s.step=0;s.d=0;s.scope='';s.path=''
   const [gx,gz]=hall(31.344,-6.9),hits=[]
   const at=(u,v,dt=.05)=>{
     const [x,z]=hall(u,v)
     P.set(x,world.height(x,z),z)
     set.update(s,dt,P)
   }
   const crowd=id=>qa.scene.children.filter(o=>o.visible&&o.name.startsWith('新生周 · '+id))
   const waitAt=(u,v,frames=22)=>{for(let i=0;i<frames;i++)at(u,v)}
   // Both leaves and collision reopen after rain, and never close on the player.
   s.rain=true;waitAt(32.6,-6.9)
   if(set.solid(gx,gz,.33))hits.push('rain door is closed')
   s.rain=false;waitAt(31.34,-6.9)
   if(set.solid(gx,gz,.33))hits.push('dry door trapped player')
   waitAt(32.6,-6.9)
   if(!set.solid(gx,gz,.33))hits.push('dry door is open')
   s.rain=true;waitAt(32.6,-6.9)
   if(!set.sheltered(P))hits.push('gallery not sheltered')
   s.step=5;s.scope='area'
   for(const route of ['court','corridor']){
     const nodes=routes[route]
     s.path=route;s.flags.helpRiku=route==='court';s.flags.helping=false
     at(30,-14.2)
     s.flags.helping=true
     const j=set.spots.find(a=>a.id==='junior')
     let maxGap=0,collided=0
     for(let i=1;i<nodes.length-1;i++){
       const [a,b]=nodes[i-1],[u,v]=nodes[i],frames=Math.ceil(Math.hypot(a-u,b-v)/.245)
       for(let f=1;f<=frames;f++){
         at(a+(u-a)*f/frames,b+(v-b)*f/frames)
         const gap=Math.hypot(P.x-j.x,P.z-j.z)
         maxGap=Math.max(maxGap,gap)
         if(can(j.x,j.z))collided++
       }
     }
     waitAt(0,3.67)
     if(maxGap>5||collided||!set.arrived)hits.push({route,maxGap,collided,arrived:set.arrived})
   }
   s.step=6;s.flags.helping=false;s.flags.helped=false;s.flags.photoQuality=3
   for(const route of ['court','corridor']){
     s.path=route;s.step=5;at(30,-14.2)
     s.step=6
     let pos,blocked,known=false
     for(let k=0;k<528;k++){
       at(13,6,.12)
       const j=crowd('junior')[0]
       if(j){
         pos=local(j.position.x,j.position.z)
         if(!blocked&&can(j.position.x,j.position.z))blocked=pos
         if(pos[1]< -20&&Math.abs(pos[0])<2)known=true
       }
     }
     if(blocked||!known)hits.push({route,pos,blocked,known})
   }
   const food=[]
   s.step=7;s.d=7
   for(const scope of ['public','area','group']){
     s.scope=scope
     const [x,z]=set.points.cafe
     P.set(x,world.height(x,z),z);set.update(s,.06,P)
     food.push(crowd('food').length)
   }
   if(food.join()!=='6,1,0')hits.push({food})
   set.hide()
   if(set.solid(gx,gz,.31)||crowd('').length)hits.push('hidden state')
   set.dispose()
   return {hits,food}
 })
 console.log('Follow, side door, independent rehearsal and cafeteria',JSON.stringify(check))
 if(check.hits.length)process.exitCode=1
 if(errors.length||base.blocked.length||Object.values(base.warps).some(v=>v!=='ok'))process.exitCode=1
 }finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(0,550));process.exitCode=1})

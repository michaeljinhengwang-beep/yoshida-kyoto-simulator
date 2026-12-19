// Standalone, offline render/animation check on the game's real student rigs.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import data from '../src/studentKitData.js'
for(const rows of Object.values(data))for(const [key,col,xyz,index] of rows){
 assert.ok(key&&Number.isInteger(col))
 assert.ok(xyz.every(v=>Number.isFinite(v)&&Math.abs(v)<2))
 assert.equal(index.length%3,0)
 assert.ok(index.every(i=>Number.isInteger(i)&&i>=0&&i*3<xyz.length))
}
const source=await build({stdin:{contents:`
 import * as T from 'three'
 import {makeStudent} from './src/student.js'
 import {dressPlayer} from './src/studentKit.js'
 window.testKit=async()=>{
  const make=await makeStudent()
  const scene=new T.Scene()
  scene.background=new T.Color(0xacb4ae)
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(780,630)
  document.body.appendChild(renderer.domElement)
  const cam=new T.PerspectiveCamera(31,780/630,.02,10)
  const key=new T.DirectionalLight(0xffead1,2.5)
  key.position.set(1,3,4)
  scene.add(key,new T.HemisphereLight(0xfff6e8,0xcbbcb2,1.48))
  let reports=[],clean=[]
  for(let id=0;id<2;id++){
   const a=make(id)
   scene.add(a.root)
   a.root.position.x=id?.253:-.253
   const first=dressPlayer(id,a)
   const remove=dressPlayer(id,a)
   first()
   const details=a.root.getObjectByName('YoshidaKit'+id)
   const pack=a.root.getObjectByName('CampusKit')
   const skin=pack.geometry.getAttribute('skinWeight')
   let fixed=-1
   for(let i=0;i<skin.count;i++)if(Math.abs(skin.getX(i)-.54)<1e-4){fixed=i;break}
   if(fixed<0||details.skeleton!==pack.skeleton)throw Error('Backpack rig not found')
   let e=0,low=99,high=-99
   for(let n=0;n<45;n++){
    a.update(1/30,{speed:n<15?0:n<30?2:4,time:n/30})
    a.root.updateMatrixWorld(true)
    const point=new T.Vector3(-.082,1.117,-.323)
    const p=pack.applyBoneTransform(fixed,point.clone())
    const q=details.applyBoneTransform(0,point.clone())
    e=Math.max(e,p.distanceTo(q))
    low=Math.min(low,q.y);high=Math.max(high,q.y)
   }
   for(let n=0;n<21;n++)a.update(1/30,{time:2+n/30})
   reports.push({id,error:e,movement:high-low,vertices:details.geometry.attributes.position.count})
   clean.push(()=>{remove();remove();if(a.root.getObjectByName('YoshidaKit'+id))throw Error('remove() failed');a.dispose()})
  }
  const render=(angle=0)=>{
   cam.position.set(1.42*Math.sin(angle),1.33,1.42*Math.cos(angle))
   cam.lookAt(0,1.122,.22)
   renderer.render(scene,cam)
  }
  window.showKit=render
  window.cleanKit=()=>{clean.forEach(fn=>fn());renderer.dispose()}
  render()
  return reports
 }`,resolveDir:process.cwd()},write:false,bundle:true,format:'iife',minify:true})
const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--mute-audio','--disable-extensions']})
try{
 const p=await b.newPage({viewport:{width:780,height:630}})
 await p.context().setOffline(true)
 p.on('pageerror',e=>console.log(e.message))
 await p.setContent('<body style="margin:0"></body>')
 await p.addScriptTag({content:source.outputFiles[0].text})
 const reports=await p.evaluate(()=>window.testKit())
 console.log(reports)
 assert.ok(reports.every(r=>r.error<.00001&&r.movement>.001))
 if(process.argv.includes('--show')){
  for(const angle of [0,.46]){
   await p.evaluate(x=>window.showKit(x),angle)
   console.log('img:'+(await p.screenshot({type:'jpeg',quality:84})).toString('base64'))
  }
 }
 await p.evaluate(()=>window.cleanKit())
}finally{await b.close()}

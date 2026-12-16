const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright-core')
const code=`
import * as T from 'three'
import {makeRin} from './src/rin.js'
let scene=new T.Scene(),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(620,780);r.outputColorSpace=T.SRGBColorSpace
document.body.append(r.domElement);scene.background=new T.Color(0xd1dfde)
const camera=new T.PerspectiveCamera(29,620/780,.01,20)
const figs=[makeRin(false),makeRin(true)]
window.test=(id,angle,dist,y,up,opt)=>{
 const f=figs[id]
 for(const a of figs)scene.remove(a.root)
 scene.add(f.root)
 f.root.rotation.y=Math.PI+angle
 for(let i=0;i<36;i++)f.update(.025,{time:2.7+i*.025,...opt})
 camera.position.set(0,y+up,dist);camera.lookAt(0,y,0)
 r.render(scene,camera)
}
`
;(async()=>{
 const js=(await require('esbuild').build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false})).outputFiles[0].text
 fs.writeFileSync('qa/fig.html','<meta charset=utf-8><body style="margin:0"><script>'+js+'</script>')
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--mute-audio','--disable-extensions']})
 try{
  const p=await browser.newPage({viewport:{width:620,height:780}})
  p.on('pageerror',e=>console.error(String(e).slice(0,260)));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-560))})
  await p.context().setOffline(true)
  await p.goto(pathToFileURL(path.resolve('qa/fig.html')).href)
  for(const [k,...params] of [['shy',0,.146,1.643,1.301,.164,{shy:true,mood:.56,look:-.26}],['joy',0,-.137,1.452,1.389,.059,{joy:true,mood:.92}],['give',0,.318,2.039,1.241,.119,{mood:.66,give:1}],['desk',0,-.827,1.912,1.024,.28,{reading:true,seated:true,pose:'night',mood:-.623}],['face',0,0,.738,1.51,.03,{}],['body',0,-.39,3.82,.85,.226,{}],['run',1,1.23,3.94,.85,.067,{speed:3.2}],['sit',0,.83,2.995,.645,.225,{seated:true,reading:true}],['side',0,1.34,.997,1.5,.014,{talking:true}],['hi',0,-.273,1.85,1.29,.122,{wave:true,mood:.6}],['back',1,2.961,3.7,.853,.166,{speed:2.7}]]){
   if(process.argv[2]&&!process.argv[2].includes(k))continue
   await p.evaluate(args=>window.test(...args),params)
   await p.screenshot({path:'qa/rin-'+k+'.png'})
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e));process.exitCode=1})

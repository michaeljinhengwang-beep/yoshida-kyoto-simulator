const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright-core')
const code=`
import * as T from 'three'
import {makeRin} from './src/rin.js'
import {softFocus} from './src/softFocus.js'
import {kamo} from './src/kamo.js'
import {texturesReady} from './src/space.js'
import {quality} from './src/quality.js'
let r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(1152,648);r.outputColorSpace=T.SRGBColorSpace;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
document.body.append(r.domElement)
const camera=new T.PerspectiveCamera(41,1152/648,.04,900)
const figs=[makeRin(false),makeRin(true)]
async function prepare(){
 await texturesReady(()=>{},r,quality(r,-1,{}))
 const {scene,draw}=kamo(),focus=softFocus(r)
 window.test=(id,a,d,y,h,p,fov,shift,x,z,gold,sit=false,speed=0)=>{
 const f=figs[id]
 for(const fig of figs)scene.remove(fig.root)
 scene.add(f.root)
 f.root.position.set(x,speed?.504:.468,z)
 f.root.rotation.y=speed?0:sit?Math.PI/2+.254:Math.PI+a-.108
 f.light.value.set(1.06,.988-.134*gold,.964-.167*gold)
 for(let i=0;i<30;i++)f.update(.024,{time:2.7+i*.025,seated:sit,mood:.36,speed})
 camera.position.set(x+Math.sin(a)*d,y+h,z+Math.cos(a)*d);camera.lookAt(x,y,z);camera.rotateY(shift)
 camera.fov=fov;camera.updateProjectionMatrix()
 draw(r,camera,p,gold,x,z,gold<.62,true)
 focus(scene,camera,d,d>4?.6:gold>.7?5.24:3.42)
 return [r.info.memory.geometries,r.info.memory.textures]
 }
}
prepare().catch(e=>console.error(e.stack))
`
;(async()=>{
 const js=(await require('esbuild').build({stdin:{contents:code,resolveDir:process.cwd()},define:{DEBUG:'false'},bundle:true,minify:true,write:false})).outputFiles[0].text
 fs.writeFileSync('qa/river.html','<meta charset=utf-8><body style="margin:0"><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--mute-audio','--disable-extensions']})
 try{
  const p=await browser.newPage({viewport:{width:1152,height:648}})
  p.on('pageerror',e=>console.error(String(e).slice(0,320)));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-1000))})
  await p.context().setOffline(true)
  await p.goto(pathToFileURL(path.resolve('qa/river.html')).href)
  await p.waitForFunction(()=>!!window.test,null,{timeout:22000})
  for(const [k,...params] of [['spring',0,.627,2.13,1.676,.11,1.22,38,.291,7.661,7.34,.153],['sunset',0,.957,1.617,1.822,.091,2.68,34,.037,7.679,8.194,1],['run',1,1.817,3.442,1.414,.151,4.17,39,.114,9.21,-6.444,.217,false,3.04],['bench',1,-.839,2.64,1.451,.186,3.19,36,.057,7.225,10.045,.24,true],['high',0,.5,13.9,1.73,11.71,4.17,47,.093,2.471,6.84,.09]]){
   if(process.argv[2]&&!process.argv[2].includes(k))continue
   console.log(k,await p.evaluate(args=>window.test(...args),params))
   await p.screenshot({path:'qa/kamo-'+k+'.jpg',quality:95})
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e));process.exitCode=1})

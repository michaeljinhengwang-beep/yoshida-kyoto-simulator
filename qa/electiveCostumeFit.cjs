const {chromium}=require('playwright-core'),{build}=require('esbuild'),fs=require('node:fs')
;(async()=>{
 const dressed=!process.argv.includes('--before')
 const js=(await build({stdin:{contents:`
 import * as T from 'three'
 import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
 import {actors} from './src/studentData.js'
 ${dressed?"import {dressCast,models} from './src/electiveCostume.js'":""}
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),scene=new T.Scene(),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const camera=new T.OrthographicCamera(-1.15,1.15,.528,-.528,.1,7)
 r.setSize(1650,770);r.setClearColor(0xc9d9dc);document.body.appendChild(r.domElement)
 camera.position.set(0,1.57,3.3);camera.lookAt(0,1.57,0)
 const light=new T.DirectionalLight(0xffeaca,2.2);light.position.set(1,2,3);scene.add(light,new T.HemisphereLight(0xeaf3ff,0xffdeba,2.16))
 const ids=${dressed?"Object.values(models)":"[5,1,8]"}
 Promise.all(ids.map(async(id,i)=>{
 const {scene:model}=await loader.parseAsync(Uint8Array.from(atob(actors[id][1]),k=>k.charCodeAt(0)).buffer,'')
 model.updateMatrixWorld(true)
 const root=new T.Group();root.add(model)
 ${dressed?"dressCast(Object.keys(models)[i],{root})":""}
  if(${dressed}){
   model.updateWorldMatrix(true,true)
   let count=0
   model.traverse(m=>{
     if(!m.name.includes('.')||!m.geometry?.boundingSphere)return
     const q=m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrixWorld)
     if(!Number.isFinite(q.y)||q.y<.92||q.y>1.9)throw Error('Costume drift '+m.name+' '+q.y)
     count++
   })
   if(count<(id===1?3:1))throw Error("Missing sockets "+id)
 }
 root.position.x=(i-(ids.length-1)/2)*.442
 scene.add(root)
 })).then(()=>{r.render(scene,camera);window.ready=true})
 `,resolveDir:process.cwd()},bundle:true,minify:true,target:'es2021',write:false})).outputFiles[0].text
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--mute-audio']})
 try{
 const p=await b.newPage({viewport:{width:1670,height:790}})
 p.on('pageerror',e=>console.log(e.stack.slice(0,320)))
 await p.context().setOffline(true)
 await p.addScriptTag({content:js})
 await p.waitForFunction(()=>!!window.ready)
 await p.screenshot({path:'qa/electiveCostume-'+(dressed?'fit':'before')+'.jpg',quality:95})
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,870));process.exitCode=1})
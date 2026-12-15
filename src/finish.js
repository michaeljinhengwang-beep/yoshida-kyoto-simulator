import * as T from 'three'
import {profiles} from './quality.js'
import {RenderGraph} from './renderGraph.js'
import {horizon,filterAO} from './horizons.js'
import {screenVS,gatherLight,riseLight,finishFS} from './filmic.js'
import {frameMeter,trackStorage} from './gpuWatch.js'
import {mobile} from './platform.js'

const value=v=>({value:v}),vec=()=>value(new T.Vector2())
const {max,min,round}=Math
function fullScreen(renderer){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2))
 const flat=new T.OrthographicCamera(-1,1,1,-1,0,2),scene=new T.Scene()
 const plane=new T.Mesh(g,null);plane.frustumCulled=false;scene.add(plane)
 return {draw:(mat,dest)=>{
   plane.material=mat
   renderer.setRenderTarget(dest)
   renderer.render(scene,flat)
  },dispose:()=>g.dispose()}
}

export function finishing(renderer,camera){
 const gl=renderer.getContext(),meter=frameMeter(gl),storage=trackStorage(gl)
 const floating=renderer.extensions.has('EXT_color_buffer_float')
 const discardDepth=[gl.DEPTH_ATTACHMENT]
 const post=fullScreen(renderer),size=new T.Vector2(),materials=new Map()
 const capabilities=renderer.capabilities
 const outputs={
  key:d=>[d.w,d.h,d.depth,d.sampleDepth,d.samples,d.type,d.format,d.linear].join(':'),
  create(d,id){
   const {w,h,depth,samples,format,type,linear}=d
   const filter=linear?T.LinearFilter:T.NearestFilter
   const target=new T.WebGLRenderTarget(w,h,{samples,format,type,depthBuffer:depth,stencilBuffer:false,
      magFilter:filter,minFilter:filter,generateMipmaps:false})
   target.texture.name='KY / '+id
   if(d.sampleDepth){
    target.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
    target.depthTexture.name='KY / scene depth'
   }
   return target
  },
  destroy(t){t.dispose()}
 }
 let graph=null,signature='',settings
 const common={invSize:vec(),viewExtent:vec(),depthParams:vec(),zBuffer:value(null)}
 const reflect=p=>p?.texture
 const frame={scene:null,camera}
 function material(id,fragmentShader,uniforms,defines={}){
  const key=id+JSON.stringify(defines)
  if(!materials.has(key)){
   const mat=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{...common,...uniforms},defines,vertexShader:screenVS,fragmentShader})
   mat.name='KY / '+key
   materials.set(key,mat)
  }
  return materials.get(key)
 }
 function create(config){
  const g=new RenderGraph(outputs,meter)
  const {w,h,msaa,ao,bloom,hdr}=config
  const extent=(scale,format=T.RGBAFormat,type=T.HalfFloatType,linear=true,depth=false,samples=0)=>({
    w:max(1,round(w*scale)),h:max(1,round(h*scale)),linear,type,depth,samples,format,
    sampleDepth:depth&&(!mobile||ao>0)
  })
  g.pass('scene',{title:'场景与阴影',output:extent(1,T.RGBAFormat,hdr?T.HalfFloatType:T.UnsignedByteType,true,true,msaa),
   run({scene,camera},_,out){
    renderer.setRenderTarget(out)
    renderer.render(scene,camera)
    // AO is off on phones. Keep depth testing in the scene pass but let
    // tiled GPUs discard its attachment before storing colour to memory.
    if(mobile&&!out.depthTexture&&!msaa)gl.invalidateFramebuffer(gl.FRAMEBUFFER,discardDepth)
    // Resolves multisample colour and the depth attachment before sampling.
    renderer.setRenderTarget(null)
    common.zBuffer.value=out.depthTexture
   }})
  const flags={},combine=['scene']
  if(!msaa)flags.NO_MSAA=1
  if(ao){
   const quality=ao>1,ratio=quality?1:.5
   const ahead=extent(ratio,T.RGBAFormat,T.HalfFloatType,false)
   const m=material('horizon',horizon,{},{DIRECTIONS:quality?3:2,STEPS:quality?5:4})
   const f=material('bilateral',filterAO,{raw:value(null),pixelSize:vec()})
   g.pass('horizon',{title:'地平线遮蔽',reads:['scene'],output:ahead,run:(_,__,out)=>post.draw(m,out)})
   g.pass('ambient',{title:'空间降噪',reads:['horizon'],output:extent(ratio,T.RGFormat,T.HalfFloatType,false),
    run:(_,{horizon},out)=>{
     f.uniforms.raw.value=horizon.texture
     f.uniforms.pixelSize.value.set(1/out.width,1/out.height)
     post.draw(f,out)
    }})
   combine.push('ambient');flags.USE_OCCLUSION=1
   if(!quality)flags.HALF_AO=1
  }
  let glow=null
  if(bloom){
   const gather=material('bloomDown',gatherLight,{source:value(null),stepSize:vec(),first:value(0)})
   const spread=material('bloomUp',riseLight,{source:value(null),layer:value(null),stepSize:vec()})
   const n=bloom>1?4:3,start=bloom>1?.5:.25
   for(let i=0;i<n;i++){
     const id='small'+i,from=i?'small'+(i-1):'scene'
     g.pass(id,{title:'辉光采样 '+(i+1),reads:[from],output:extent(start*2**-i),run:(_,inputs,out)=>{
      const a=gather.uniforms,k=inputs[from]
      a.stepSize.value.set(1/k.width,1/k.height)
      a.first.value=i?0:1;a.source.value=k.texture
      post.draw(gather,out)
     }})
     glow=id
   }
   for(let i=n-2;i>=0;i--){
     const id='up'+i,from=glow,layer='small'+i
     g.pass(id,{title:'辉光扩散 '+(i+1),reads:[from,layer],output:extent(start*2**-i),run:(_,inputs,out)=>{
      const a=spread.uniforms,k=inputs[from]
      a.stepSize.value.set(.947/k.width,.947/k.height)
      a.source.value=k.texture;a.layer.value=inputs[layer].texture
      post.draw(spread,out)
     }})
     glow=id
   }
   combine.push(glow);flags.GLOW=1
  }
  const resolve=material('composite',finishFS,{photo:value(null),occlusion:value(null),soft:value(null),aoTexel:vec(),
    look:value(0),strength:value(.678),glow:value(.066),exposure:value(1)},flags)
  g.pass('screen',{title:'抗锯齿与调色',reads:combine,run:(_,inputs)=>{
    const a=resolve.uniforms
    a.photo.value=inputs.scene.texture
    a.occlusion.value=reflect(inputs.ambient)
    if(inputs.ambient)a.aoTexel.value.set(1/inputs.ambient.width,1/inputs.ambient.height)
    a.soft.value=glow?inputs[glow].texture:null
    a.look.value=settings.look??0
    a.strength.value=settings.sharp??.8
    a.glow.value=settings.gain??.091
    a.exposure.value=settings.exposure??1
    post.draw(resolve,null)
  }})
  return g.compile()
 }
 renderer.info.autoReset=false
 function compose(scene,camera,level=0,active=profiles[level]){
  renderer.info.reset()
  renderer.getDrawingBufferSize(size)
  const w=size.x,h=size.y
  const ao=floating?(active.occlusion??(2-level)):0
  const bloom=floating?(active.bloom??(2-level)):0
  const msaa=min(active.samples,capabilities.maxSamples)
  const hdr=floating&&((!mobile&&level!==2)||ao>0||bloom>0)
  const key=w+':'+h+':'+msaa+':'+ao+':'+bloom+':'+hdr
  if(key!==signature||!graph){
   const next=create({w,h,msaa,ao,bloom,hdr})
   graph?.dispose()
   graph=next;signature=key
   compose.config={w,h,msaa,ao,bloom,hdr}
  }
  settings=active
  common.invSize.value.set(1/w,1/h)
  common.viewExtent.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
  common.depthParams.value.set(camera.near,1-camera.near/camera.far)
  frame.scene=scene;frame.camera=camera
  graph.render(frame)
 }
 // Prepare the initial turn while the entry card is still up. Draw just
 // a tiny scissor of the same FP format to allocate vertex state and compile
 // material variants. Nothing is copied to the canvas or into later frames.
 async function prime(scene,from,select,release){
  const dest=graph?.tasks.find(t=>t.id==='scene')?.output
  if(!dest||gl.isContextLost())return
  const view=from.clone(),old=renderer.getRenderTarget(),rect=dest.scissor.clone(),test=dest.scissorTest
  const start=performance.now()
  view.aspect=1.535
  view.fov=87
  view.updateProjectionMatrix()
  dest.scissor.set(0,0,8,8);dest.scissorTest=true
  try{
   renderer.setRenderTarget(dest)
   // Prelink even uncommon program variants, such as canopy pane and
   // bicycle frames that are behind the gate until the orbit moves.
   await renderer.compileAsync(scene,view)
   for(let i of [1,2,3,0]){
    view.rotation.set(.092,from.rotation.y+Math.PI*i*.5,0,'YXZ')
    select(view)
    try{renderer.render(scene,view)}finally{release()}
   }
  }finally{
   dest.scissor.copy(rect);dest.scissorTest=test
   renderer.setRenderTarget(old)
  }
  const painted=performance.now()
  // Poll the first frame's fence without blocking the UI thread.
  const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  if(fence){
   gl.flush()
   while(performance.now()-painted<900&&!gl.isContextLost()&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)
    await new Promise(r=>setTimeout(r,9))
   gl.deleteSync(fence)
  }
  compose.warmTime=[painted-start,performance.now()-painted].map(Math.round)
 }
 // Issue shader links while the character chooser is visible. Material
 // templates are shared with the skinned clones in student.js.
 function prepare(root,scene,camera){
  const dest=graph?.tasks.find(t=>t.id==='scene')?.output
  if(!dest||gl.isContextLost())return
  const old=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(dest)
   renderer.compile(root,camera,scene)
  }finally{renderer.setRenderTarget(old)}
 }
 return Object.assign(compose,{prime,prepare,
  meter,storage,layout:()=>graph?.describe()||[],
  dispose(){graph?.dispose();post.dispose();for(let m of materials.values())m.dispose();materials.clear();meter.dispose();storage.dispose()}
 })
}

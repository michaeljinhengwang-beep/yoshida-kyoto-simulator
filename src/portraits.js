import * as T from 'three'
import {mobile} from './platform.js'
// Portraits are generated once, from the same skinned meshes used for gameplay.
const cards=[]
export function portrait(renderer,spawn,i){
 if(cards[i])return cards[i].cloneNode()
 const W=488,H=298,target=new T.WebGLRenderTarget(W,H,{samples:mobile?0:4})
 target.texture.colorSpace=T.SRGBColorSpace
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(23,W/H,.08,6)
 const actor=spawn(i+10),model=actor.root
 model.rotation.y=Math.PI+[.36,-.37,.31][i]
 scene.add(model)
 const head=[1.771,1.641,1.643][i]
 cam.position.set(0,head+.015,1.46);cam.lookAt(0,head-.086,0)
 scene.background=new T.Color([0x2b4255,0x2c4a48,0x5c3739][i])
 const key=new T.DirectionalLight(0xffeddf,2.97),rim=new T.DirectionalLight([0x95dfff,0x7effda,0xff8d7b][i],4.4)
 key.position.set(-2,3,5);rim.position.set(1.3,1,-3)
 scene.add(key,rim,new T.HemisphereLight(0xf3f9ff,0xc29c9b,1.44))
 actor.update(.035,{time:.91,skill:'G',cast:0})
 const pixels=new Uint8Array(W*H*4),out=document.createElement('canvas')
 out.width=W;out.height=H
 const ctx=out.getContext('2d'),pic=ctx.createImageData(W,H)
 const before=renderer.getRenderTarget()
 try{
  renderer.setRenderTarget(target);renderer.render(scene,cam)
  renderer.readRenderTargetPixels(target,0,0,W,H,pixels)
  for(let y=0;y<H;y++)pic.data.set(pixels.subarray((H-y-1)*W*4,(H-y)*W*4),y*W*4)
  ctx.putImageData(pic,0,0)
 }finally{
  renderer.setRenderTarget(before);target.dispose()
  actor.dispose()
 }
 const img=new Image();img.alt='';img.src=out.toDataURL('image/jpeg',.96)
 cards[i]=img
 return img.cloneNode()
}

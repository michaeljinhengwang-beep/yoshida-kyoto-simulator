import * as T from 'three'
import {mobile} from './platform.js'

// In close-up the eyes, hairlines and frets are often sub-pixel wide.
// Resolve a single screen-size target, with no extra scene renders.
export function lens(renderer){
 const screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const pass=new T.MeshBasicMaterial({depthTest:false,depthWrite:false,toneMapped:false})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),pass))
 let aa=null
 function render(scene,camera){
  const r=renderer,{width:w,height:h}=r.domElement
  if(!aa)aa=new T.WebGLRenderTarget(w,h,{samples:mobile?2:4,colorSpace:T.SRGBColorSpace})
  if(aa.width!==w||aa.height!==h)aa.setSize(w,h)
  const old=r.getRenderTarget()
  r.setRenderTarget(aa)
  try{r.render(scene,camera)}finally{r.setRenderTarget(old)}
  pass.map=aa.texture
  r.render(screen,flat)
 }
 function release(){aa?.dispose();aa=pass.map=null}
 function dispose(){release();screen.children[0].geometry.dispose();pass.dispose()}
 return {render,release,dispose}
}

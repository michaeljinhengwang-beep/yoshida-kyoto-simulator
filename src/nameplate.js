// Shallow cast metal and patina, with gaps for real shadow and relief.
// Outlines from OFL Yuji Boku and Bitter (see license in the bundle).
import {MeshStandardMaterial,ExtrudeGeometry,Shape,Path,Vector2} from 'three'
import names from './nameplate.json'
import {grains} from './cladding.js'
export function casting(c,color,metal=.693,shine=.39,aged=true){
 const maps=grains()
 const m=c.keep(new MeshStandardMaterial({color,metalness:metal,roughness:shine}))
 m.userData.scale=.78
 if(maps?.sabi){
  m.onBeforeCompile=s=>{
    s.uniforms.oxides={value:maps.sabi}
    s.uniforms.wear={value:aged?1:.12}
    s.fragmentShader='uniform sampler2D oxides;uniform float wear;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 atCast=cameraPosition-vViewPosition*mat3(viewMatrix);
      vec3 castAxis=abs(inverseTransformDirection(normalize(vNormal),viewMatrix));
      vec2 coords=castAxis.y>.76?atCast.xz:vec2(castAxis.z<castAxis.x?atCast.z:atCast.x,atCast.y);
      vec4 oc=texture2D(oxides,coords*1.597);
      vec4 dxMat=texture2D(oxides,coords*vec2(.519,.179));
      float verdigris=smoothstep(.644,.991,dxMat.g*.734+oc.g*.19+oc.r*.228)*wear;
      diffuseColor.rgb=mix(diffuseColor.rgb*(.765+.38*oc.r+.096*oc.b),vec3(.057,.137,.118),.61*verdigris);
     `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.057*(oc.g-.52)+.191*verdigris,.19,.91);')
  }
  m.customProgramCacheKey=()=>'Yoshida / verdigris'
 }
 return m
}
export function castingType(c,f,key,x,y,z,w,h,d,m){
 const fit=loop=>loop.map(([a,b])=>new Vector2(w*a*.0001220703125,h*b*.0001220703125))
 const shapes=names[key].map(([rim,...holes])=>{
  let poly=new Shape(fit(rim));poly.holes=holes.map(g=>new Path(fit(g)));return poly
 })
 const bevelSize=Math.min(h*.0078,d*.17)
 const geo=new ExtrudeGeometry(shapes,{depth:d,bevelSize,bevelThickness:bevelSize,bevelEnabled:true,bevelSegments:1,curveSegments:1})
 c.mesh(geo,m,...f.v(x,y,z),f.a)
 geo.dispose()
}

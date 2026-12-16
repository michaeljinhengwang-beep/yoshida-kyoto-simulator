import {airUniforms,haze} from './air.js'
// Convert the distance to the camera to metres in the same coordinate frame
// as the topography, so vegetation at the edge of the playable patch does
// not turn into a bright silhouette in front of the city.
const distanceVertex=`
#include <fog_vertex>
vValleyRay=mvPosition.xyz * mat3(viewMatrix);
`
const localSky=`
#ifdef USE_FOG
 float valLen=length(vValleyRay);
 outgoingLight=atmosphereMix(outgoingLight,vValleyRay/max(.02,valLen),valLen,cameraPosition.y+vValleyRay.y);
#endif
#include <opaque_fragment>`
const leafCoverage=`
 #ifdef ALPHA_TO_COVERAGE
   float alphaWidth=clamp(fwidth(diffuseColor.a)*.67,.063,.341);
   diffuseColor.a=smoothstep(alphaTest-alphaWidth,alphaTest+alphaWidth,diffuseColor.a);
   if(diffuseColor.a<.013)discard;
 #else
   #include <alphatest_fragment>
 #endif
`
const season=`
 #include <color_fragment>
 float awake=min(1.,yDay.x+yDay.y);
 if(awake>.001){
   vec3 leaf=diffuseColor.rgb;
   float warm=smoothstep(.64,1.85,leaf.r/(.009+leaf.g));
   float lightness=dot(leaf,vec3(.36,.527,.113));
   vec3 newLeaf=lightness*mix(vec3(.638,1.13,.339),vec3(.35,.781,.24),yDay.y);
   vec3 pink=vec3(2.56,1.54,1.688)*lightness+vec3(.076,.032,.042);
   vec3 fresh=mix(newLeaf,pink,yDay.x*smoothstep(2.21,4.16,leaf.r/(.003+leaf.g)));
   diffuseColor.rgb=mix(leaf, fresh, warm*awake);
 }
`
const leafLight=`
 // Thin leaf transmission towards the sun, with stronger warm colours at
 // the lit margins of the crown and a cooler lower hemisphere.
 vec3 skyL=inverseTransformDirection(normal,viewMatrix);
 float skyFace=dot(skyL,hazeSun);
 float veil=pow(max(.0,dot(normalize(vValleyRay),hazeSun)),4.);
 vec3 leafRGB=diffuseColor.rgb;
 vec3 transmitted=leafRGB*vec3(1.29,1.12,.71)*(.146+.56*veil)*(.23+.77*max(0.,-skyFace));
 float kdRel=dot(leafRGB,vec3(.2126,.7152,.0722));
 transmitted*=(.26+.74*smoothstep(.014,.21,kdRel))*(1.-.949*yDay.z)*(1.-.711*yDay.w);
 outgoingLight=reflectedLight.directDiffuse*1.086+reflectedLight.indirectDiffuse*vec3(.81,.94,1.12)+totalEmissiveRadiance*.45+transmitted;
`
export function unifyDistance(c){
 const seen=new Set(),undo=[]
 c.group.traverse(o=>{
   let m=o.material
   if(!m||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial)||!m.fog||seen.has(m))return
   seen.add(m)
   let raw=m.onBeforeCompile,cache=m.customProgramCacheKey,old=cache.call(m)
   let leaf=m.isMeshLambertMaterial&&m.alphaTest>0&&!m.userData.railing,edge=leaf||m.userData.railing||m.isMeshBasicMaterial&&m.alphaTest>0&&m.vertexColors
   const priorCoverage=m.alphaToCoverage
   if(edge)m.alphaToCoverage=true
   m.onBeforeCompile=function(shader,renderer){
     raw.call(this,shader,renderer)
     Object.assign(shader.uniforms,airUniforms)
     shader.vertexShader='varying vec3 vValleyRay;\n'+shader.vertexShader.replace('#include <fog_vertex>',distanceVertex)
     let f='varying vec3 vValleyRay;\n'+haze+shader.fragmentShader
     if(leaf)f=f.replace('#include <color_fragment>',season)
     if(edge)f=f.replace('#include <alphatest_fragment>',leafCoverage)
     shader.fragmentShader=f.replace('#include <fog_fragment>','').replace('#include <opaque_fragment>',(leaf?leafLight:'')+localSky)
   }
   m.customProgramCacheKey=()=>old+'|terrain-haze'+!!leaf+!!edge
   m.needsUpdate=true
   undo.push(()=>{m.onBeforeCompile=raw;m.customProgramCacheKey=cache;m.alphaToCoverage=priorCoverage;m.needsUpdate=true})
 })
 return ()=>{for(let f of undo)f()}
}

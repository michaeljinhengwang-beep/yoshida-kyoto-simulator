// One-time local capture per scene. Dielectrics take a filtered specular
// lobe and a limited diffuse bounce. Glass uses parallax-corrected local
// collections at doors, courtyard and library with no frame history.
import * as T from 'three'
const at=(x,y,z)=>new T.Vector3(x,y,z)
const none=()=>{}
function site(idx,P){
  if(idx===0)return {
    street:at(-85.1,2.67,-124.2),yard:at(-7.6,4.74,-43.68),inner:at(-8.27,4.61,-133.4),lab:at(118.3,7.71,-110.23),room:at(-113.9,2.82,-124.57),
    low:at(-140,.68,-147.8),high:at(-92.86,4.49,-100.08)
  }
  if(idx===2)return {
    street:at(84.16,32.45,-5.49),room:at(80.151,32.32,-5.047),
    low:at(70.91,30.79,-9.25),high:at(81.55,33.7,-.82)
  }
  return {street:at(P.x,P.y+2.62,P.z)}
}
function response(m){
  if(!m||m.envMap)return null
  if(m.userData?.relief)return 'mineral'
  if(m.userData?.rooms)return 'classroom'
  if(m.isMeshPhongMaterial&&m.transparent&&m.opacity<.45&&m.shininess>=50)return 'clear'
  if(!m.isMeshStandardMaterial||m.transparent||m.metalness<.11)return null
  if(m.roughness<=.34&&!m.map&&m.color.r<.35)return 'tinted'
  if(m.roughness<.62||m.roughnessMap)return 'metal'
  return null
}
// Reconstruct surface position using the built-in view vector. No extra
// geometry attributes or collision with other shaders' varyings.
function layer(kind,uniforms){
  let room=!!uniforms.yRoom,yard=!!uniforms.yYard,inner=!!uniforms.yInner
  let source=Object.entries(uniforms).map(([name,u])=>
    'uniform '+(u.value.isVector3?'vec3':'samplerCube')+' '+name+';').join('\n')
  let lobe=kind==='metal'? 'clamp(roughnessFactor*6.0,1.0,5.5)' : kind==='clear'?'.02':'.22'
  let response=kind==='classroom'
    ? 'outgoingLight=mix(outgoingLight,yRef*vec3(.64,.84,.91),(.162+.394*yRim)*(1.-.81*frm)*(.51+.49*rmKey.z));'
    :kind==='metal'
    ? 'outgoingLight += yRef * ((1.-smoothstep(.28,.72,roughnessFactor))*(.072+.17*yRim));'
    : kind==='clear'
      ? 'outgoingLight = mix(outgoingLight*.81,yRef*vec3(.86,.96,1.03),.58+.34*yRim); diffuseColor.a*=1.+.93*yRim;'
      : 'outgoingLight = mix(outgoingLight*.86,yRef*vec3(.66,.82,.94),.223+.39*yRim);'
  const indoor=room?`
    vec3 yQ=yPos+yN*.17;
    ${yard?'yQ.x-=.058*(yQ.z+124.);':''}
    if(all(greaterThan(yQ,yLow))&&all(lessThan(yQ,yHigh))){
      // Box projection: anchor reflections of shelves as the viewer moves.
      vec3 yWall=mix(yLow,yHigh,step(vec3(0.),yRay));
      vec3 yD=abs(yWall-yQ)/max(abs(yRay),vec3(.0001));
      vec3 yHit=yQ+yRay*min(min(yD.x,yD.y),yD.z);
      yRef=textureLod(yRoom,yHit-yRoomAt,yLod).rgb;
    }else`:''
  const outdoor=yard?`
    bool yLib=abs(yOffset.z)<35.&&yOffset.x<17.&&yOffset.x> -59.;
    if(!yLib)yOffset=yPos-yYardAt;
    ${inner?'bool yNorth=abs(yPos.x+7.)<54.1&&abs(yPos.z+128.)<33.8;if(yNorth)yOffset=yPos-yInnerAt;bool yScience=abs(yPos.x-119.)<64.&&abs(yPos.z+97.)<88.;if(yScience)yOffset=yPos-yLabAt;':''}`:''
  const sample=inner?'yScience?textureLod(yLab,yLook,yLod).rgb:yNorth?textureLod(yInner,yLook,yLod).rgb:yLib?textureLod(yStreet,yLook,yLod).rgb:textureLod(yYard,yLook,yLod).rgb':yard?'yLib?textureLod(yStreet,yLook,yLod).rgb:textureLod(yYard,yLook,yLod).rgb':'textureLod(yStreet,yLook,yLod).rgb'
  let body=`
    {
      vec3 yPos=cameraPosition-vViewPosition*mat3(viewMatrix);
      vec3 yN=inverseTransformDirection(normal,viewMatrix);
      vec3 yRay=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float yRim=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
      float yLod=${lobe};
      vec3 yRef;
      ${indoor}
      {
        vec3 yOffset=yPos-yStreetAt;
        ${outdoor}
        vec3 yLook=yRay+yOffset*clamp(.052-length(yOffset)*.0017,0.,.046);
        yRef=${sample};
      }
      ${response}
    }
  `
  return shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.fragmentShader=source+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',body+'\n#include <opaque_fragment>')
  }
}
export default function probes(renderer,scene,camera,c,idx,P){
  const kinds=new Map(),targets=[],revert=[]
  c.group.traverse(o=>{
    if(!o.isMesh)return
    for(let m of Array.isArray(o.material)?o.material:[o.material]){
      let k=response(m)
      if(k)kinds.set(m,k)
    }
  })
  if(!kinds.size||renderer.getContext().isContextLost())return none
  const positions=site(idx,P||camera.position),uniforms={}
  const cleanup=()=>{
    for(let f of revert.splice(0))f()
    for(let t of targets.splice(0))t.dispose()
  }
  try{
    const shadow=renderer.shadowMap,auto=shadow.autoUpdate,dirty=shadow.needsUpdate
    const before=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
    const hidden=[],staticMeshes=[],lights=[],sky=[],xr=renderer.xr.enabled
    const hide=o=>{if(o.visible){o.visible=false;hidden.push(o)}}
    // No sampler references a cube target until every face has finished.
    try{
      shadow.autoUpdate=false;shadow.needsUpdate=false
      scene.updateMatrixWorld(true)
      for(let o of scene.children){
        // A fresh camera can be outside the gameplay shadow atlas, or the
        // very first frame can run before that atlas has been initialized.
        if(o.isLight&&o.shadow){lights.push([o.shadow,o.shadow.intensity]);o.shadow.intensity=0}
        if(o.isMesh&&o.renderOrder<0)sky.push([o,o.position.clone()])
        if(o!==c.group&&!o.isLight&&!(o.isMesh&&o.renderOrder<0))hide(o)
      }
      c.group.traverse(o=>{
        if(!o.isMesh)return
        // The Inari distance culler can be centered on the summit when
        // capturing the street. Preserve its original per-mesh flags.
        if(!o.visible&&!(idx===2&&o.parent===c.group&&!o.userData.panorama))return
        const kind=kinds.get(o.material)
        if(kind==='clear'||kind==='tinted'||kind==='classroom'||o.material?.transparent){hide(o);return}
        const bounds=o.isInstancedMesh?o:o.geometry
        if(bounds&&!bounds.boundingSphere)bounds.computeBoundingSphere()
        const sphere=bounds?.boundingSphere
        if(sphere)staticMeshes.push([o,sphere.clone().applyMatrix4(o.matrixWorld),o.visible])
      })
      function capture(name,point,res){
        const rt=new T.WebGLCubeRenderTarget(res,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:true})
        targets.push(rt)
        rt.texture.name='Yoshida '+name
        const cube=new T.CubeCamera(.12,1100,rt)
        for(let [mesh,sphere] of staticMeshes)mesh.visible=sphere.distanceToPoint(point)<(name==='yRoom'?29:86)
        for(let [o] of sky)o.position.copy(point)
        cube.position.copy(point)
        cube.update(renderer,scene)
        uniforms[name]={value:rt.texture};uniforms[name+'At']={value:point}
      }
      capture('yStreet',positions.street,idx===1?128:256)
      if(positions.yard)capture('yYard',positions.yard,384)
      if(positions.inner)capture('yInner',positions.inner,256)
      if(positions.lab)capture('yLab',positions.lab,256)
      if(positions.room){
        capture('yRoom',positions.room,64)
        uniforms.yLow={value:positions.low};uniforms.yHigh={value:positions.high}
      }
    }finally{
      for(let [mesh,,visible] of staticMeshes)mesh.visible=visible
      for(let [o,pos] of sky)o.position.copy(pos)
      for(let [light,intensity] of lights)light.intensity=intensity
      for(let o of hidden)o.visible=true
      renderer.xr.enabled=xr
      renderer.setRenderTarget(before,face,level)
      shadow.autoUpdate=auto;shadow.needsUpdate=dirty
    }
    let radiance
    if(positions.yard&&renderer.extensions.has('EXT_color_buffer_float')){
      const gen=new T.PMREMGenerator(renderer)
      try{
        radiance=gen.fromCubemap(uniforms.yYard.value)
        radiance.texture.name='吉田 / 楠樹・時計台 / GGX'
        targets.push(radiance)
      }catch(e){console.warn('庭院预滤波不可用',e)}
      finally{gen.dispose()}
    }
    for(let [m,kind] of kinds){
      // This material may have had a capture variant on a previous visit.
      // A Three program hit can reuse the uniforms of the last compiled
      // variant, including sampler types. Invalidate bindings as a unit.
      m.dispose()
      const prev=m.onBeforeCompile,cache=m.customProgramCacheKey,key=m.customProgramCacheKey()
      if(kind==='mineral'){
        if(!radiance)continue
        const oldValue=m.envMapIntensity,oldMap=m.envMap
        m.envMap=radiance.texture
        m.envMapIntensity=.916
        const diffuse=T.ShaderChunk.lights_fragment_maps
          .replace('iblIrradiance += getIBLIrradiance( geometryNormal );',
                   'irradiance *= .817; iblIrradiance += .312 * getIBLIrradiance( geometryNormal );')
        m.onBeforeCompile=function(shader,r){
          prev.call(this,shader,r)
          shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_maps>',diffuse)
        }
        m.customProgramCacheKey=()=>key+'|GGX/campus1'
        m.needsUpdate=true
        revert.push(()=>{m.envMap=oldMap;m.envMapIntensity=oldValue;m.onBeforeCompile=prev;m.customProgramCacheKey=cache;m.dispose();m.needsUpdate=true})
        continue
      }
      const extend=layer(kind,uniforms)
      m.onBeforeCompile=function(shader,r){prev.call(this,shader,r);extend(shader)}
      m.customProgramCacheKey=()=>key+'|staticCube:'+idx+':'+kind
      m.needsUpdate=true
      revert.push(()=>{m.onBeforeCompile=prev;m.customProgramCacheKey=cache;m.dispose();m.needsUpdate=true})
    }
    cleanup.targets=targets
    return cleanup
  }catch(error){
    cleanup()
    console.warn('Static reflections unavailable',error)
    return none
  }
}


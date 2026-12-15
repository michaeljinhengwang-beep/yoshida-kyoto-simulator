// Surface shading for exposed clay pantiles. Real rolls and ridge caps
// supply silhouette. The overlapping ceramic courses on each roll get
// individual fired-colour and roughness variation and filtered lap seams.
import {budget} from './quality.js'
const modules=new WeakMap()
export function pantile(c,tint){
 if(!modules.has(c))modules.set(c,new Map())
 const pal=modules.get(c)
 if(pal.has(tint))return pal.get(tint)
 const m=c.mat('concrete',tint).clone()
 m.name='Soot-fired ceramic'
 m.normalScale.setScalar(.218)
 m.roughness=.689
 m.onBeforeCompile=s=>{
  s.uniforms.tileTier=budget
  s.vertexShader='varying vec2 tileUnits;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tileUnits=uv;')
  s.fragmentShader=`
   varying vec2 tileUnits;
   uniform float tileTier;
   float tileHash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1063,.0973));
    q+=dot(q,q.yzx+29.213);return fract((q.x+q.z)*q.y);
   }
  `+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 tc=tileUnits*vec2(8.,7.);
   vec2 tw=max(fwidth(tc),vec2(.003));
   vec2 sub=fract(tc);
   vec2 cell=floor(tc);
   float tileVar=tileHash(cell);
   float tileLocal=1.-smoothstep(.19,.79,max(tw.x,tw.y));
   float fired=(tileVar-.5)*tileLocal;
   float tx=texture2D(map,vMapUv).r;
   float lit=dot(diffuseColor.rgb,vec3(.257,.642,.101));
   diffuseColor.rgb=mix(vec3(lit)*vec3(.923,.977,1.09),diffuseColor.rgb,.543);
   float trough=abs(sub.x-.5);
   float lap=min(sub.y,1.-sub.y);
   float lip=(1.-smoothstep(.011-tw.y*.43,.035+tw.y*.582,lap))*(1.-smoothstep(.119,.471,tw.y));
   float crest=(1.-smoothstep(.023-tw.x*.42,.173+tw.x*.519,.5-trough))*(1.-smoothstep(.175,.656,tw.x));
   float soot=mix(.88,1.02,sub.y)*.987;
   float col=tileHash(vec2(cell.x,8.6))-.5;
   float glaze=tileHash(cell+6.57)-.5;
   vec3 tileRGB=vec3(1.+fired*.11,1.+fired*.04,1.-fired*.136);
   float rollShine=smoothstep(.236,.472,trough)*(1.-smoothstep(.269,.724,tw.x));
   diffuseColor.rgb*=tileRGB*mix(1.,soot,tileLocal)*(1.+.341*fired+.127*col*tileLocal+.253*rollShine-.471*lip-.114*crest);
  `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(.621+tileLocal*(glaze*.249+lip*.133-crest*.076)-rollShine*.131+tx*.21,.321,.91);
  `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    #if defined(USE_NORMALMAP_TANGENTSPACE)
    float shine=tileTier<1.5?.054:.098;
    normal=normalize(normal+shine*tbn[1]*(1.-smoothstep(.12,.22,sub.y))*tileLocal-.204*tbn[1]*lip);
    #endif
  `)
 }
 m.customProgramCacheKey=()=>'Pantile/2'
 pal.set(tint,m)
 return c.keep(m)
}

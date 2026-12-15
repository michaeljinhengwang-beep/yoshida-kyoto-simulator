// Blue rim lighting at the seal, then the red reflected ink under the brow.
import * as T from 'three'
const light=`
uniform vec3 shadowTime;
float st(float a,float b,float t){return smoothstep(a,b,t);}
float blackLine(float x,float rad,float aa){return 1.-smoothstep(rad-aa,rad+aa,abs(x));}
vec3 inky(vec3 skin,vec3 n,vec3 eye){
 float t=shadowTime.x;
 float red=st(3.13,3.62,t);
 float edge=pow(1.-clamp(abs(dot(n,eye)),0.,1.),2.7);
 vec3 light=mix(vec3(.196,.317,.65),vec3(1.74,.152,.038),red);
 float cut=dot(n,vec3(.61,-.72,.35));
 float k=.21+st(.29,.346,cut)*.74;
 float f=.1+.9*st(.04,.71,n.z);
 vec3 color=skin*(vec3(.29,.301,.413)*f+light*k);
 color+=edge*(.015+.492*st(-.04,.59,abs(n.x)))*light;
 color+=light*(.027+.061*red)*st(-.26,.81,-n.y)*st(.12,.36,cut);
 return color;
}
#ifdef SHADOW_FACE
vec3 shadowPortrait(vec2 p,vec3 skin,vec3 n){
 float t=shadowTime.x,glare=shadowTime.y,talk=shadowTime.z;
 float aa=max(.06,length(fwidth(p))*.43);
 if(p.y>202.&&p.y<226.&&abs(p.x)<27.)skin=mix(skin,vec3(.98,.741,.627),blackLine(p.y-214.,9.,2.1)*blackLine(p.x,21.,3.));
 float lit=st(1.27,1.48,t)*(1.-st(1.76,2.71,t));
 float side=st(16.,32.,p.x+.29*(p.y-151.)+2.6*sin(.051*p.y));
 float angle=st(.18,.26,n.z+.846*n.x);
 float shade=st(141.,164.,p.y-.231*p.x+lit*33.);
 vec3 warm=vec3(1.01,.839,.649)*(.53+.36*angle)*(.019+.963*shade);
 vec3 red=vec3(.009,.006,.012)+side*vec3(1.29,.378,.143)*(.04+.83*angle);
 vec3 face=skin*mix(warm,red,glare);
 float mark=blackLine(p.x-46.+.081*(p.y-133.)-2.*sin(p.y*.132),4.-.049*(p.y-142.),aa)
 +blackLine(p.x-56.+.119*(p.y-147.),3.8-.023*(p.y-142.),aa);
 face=mix(face,vec3(.079,.002,.005),min(1.,mark*st(102.,137.,p.y)*(1.-st(180.,221.,p.y))));
 vec2 e=vec2(abs(p.x)-36.,p.y-146.);
 float h=e.x/26.,bell=max(0.,1.-h*h);
 float upper= -.5-7.*h-2.7*bell-2.52*glare;
 float lower=upper+bell*(10.91+3.78*glare);
 float mask=blackLine(h,1.,aa/26.);
 float irisMask=mask*st(upper-aa,upper+aa,e.y)*(1.-st(lower-aa,lower+aa,e.y));
 float iris=length(e-vec2(-.52,1.7));
 vec3 sclera=vec3(.581,.735,1.12)*(.253+st(upper,lower+.41,e.y));
 sclera=mix(sclera,vec3(.04,.135,.698)*(.392+.068*e.y+.29*pow(abs(sin(atan(e.y,e.x)*29.)),5.)),blackLine(iris,7.51,aa));
 sclera=mix(sclera,vec3(.002,.003,.018),blackLine(iris,3.77,aa));
 float spec=length(e-vec2(6.61,3.732));
 sclera+=vec3(2.316,2.738,3.237)*blackLine(spec,1.67,aa);
 float hot=glare*st(0.,18.,p.x);
 sclera=mix(sclera*.001,sclera,1.-glare);
 sclera=mix(sclera,vec3(2.51,.279,.484)+vec3(.4,.754,.611)*st(0.,6.,e.y),hot);
 sclera=mix(sclera,vec3(.058,.004,.037),hot*blackLine(iris,2.52,aa));
 face=mix(face,sclera,irisMask);
 float brow=blackLine(e.y-upper+5.97+6.*h,2.45-.947*h,aa)*blackLine(h,1.18,aa*.038);
 face=mix(face,vec3(.003,.002,.006),max(brow,mask*blackLine(e.y-upper+1.,1.762,aa)));
 face+=vec3(.821,.017,.042)*hot*exp(-dot(e,e)*.0039)*.392;
 float hatch=blackLine(mod(p.x+.346*p.y,1.92)-.96,.181,aa);
 float scratch=st(43.,52.,abs(p.x))*(1.-st(63.,76.,abs(p.x)))*blackLine(p.y-173.-e.x*.169,5.14,aa);
 face*=1.-.643*hatch*scratch;
 if(p.y>193.&&p.y<227.){
   float u=p.x/27.,d=p.y-207.8+(glare*4.-1.3)*u*u+talk*2.64;
   float gap=(2.2+talk*7.38)*max(0.,1.-u*u);
   float clip=blackLine(u,1.,aa*.037)*blackLine(d-.5*gap,.5*gap+.81,aa);
   vec3 mouth=mix(vec3(.036,.005,.015),vec3(.906,.779,.616),blackLine(d-1.76,1.237,aa));
   face=mix(face,mouth*mix(.87,.137,glare),clip);
 }
 return face;
}
#endif
`
const syllables=[1.454,1.806,2.067,2.389,2.676,2.99,5.591,5.897,6.133,6.47,6.753,7.031]
export function shadeMegumi(model){
 const state={value:new T.Vector3(-1,0,0)},copies=[]
 model.traverse(o=>{
   if(!o.isSkinnedMesh||!o.material.isMeshStandardMaterial)return
   const face=o.name==='Face-1'
   const prev=o.material.onBeforeCompile
   if(!face){o.material=o.material.clone();copies.push(o.material)}
   o.material.customProgramCacheKey=()=>o.name+'|ShadowPortrait'
   o.material.onBeforeCompile=function(shader,renderer){
     prev.call(this,shader,renderer)
     shader.uniforms.shadowTime=state
     shader.fragmentShader=(face?'#define SHADOW_FACE\n':'')+light+shader.fragmentShader.replace('#include <opaque_fragment>',`
       if(shadowTime.x>=0.){
        #ifdef SHADOW_FACE
         vec2 mm=vec2((vMapUv.x-.5)*512.,(1.-vMapUv.y)*288.);
         outgoingLight=shadowPortrait(mm,diffuseColor.rgb,normal);
        #else
         outgoingLight=inky(diffuseColor.rgb,normal,normalize(vViewPosition));
        #endif
       }
       #include <opaque_fragment>
     `)
   }
 })
 return {update(on,t){
  let talk=0
  if(t>=0)for(const s of syllables)talk+=Math.exp(-(((t-s)*11.74)**2))
  state.value.set(on?(t>=0?t:12):-1,T.MathUtils.smoothstep(t,4.83,5.16)*(1.-T.MathUtils.smoothstep(t,7.31,7.62)),talk)
 },dispose(){copies.forEach(m=>m.dispose())}}
}

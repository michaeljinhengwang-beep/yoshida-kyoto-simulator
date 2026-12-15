// All eye coordinates are on the character's UVs in millimetres. These
// paths survive close camera cuts and arbitrary rotations of the skull.
import * as T from 'three'
const eyes=/* glsl */`
float sixHash(float x){
 x=fract(x*.1031);
 x*=x+33.33;
 x*=x+x;
 return fract(x);
}
float sixRandom(vec2 x){
 vec3 p=fract(vec3(x.xyx)*vec3(.1031,.1099,.1013));
 p+=dot(p,p.yzx+19.19);
 return fract((p.x+p.y)*p.z);
}
float silk(vec2 x){
 vec2 a=floor(x),f=fract(x);
 f=f*f*(3.-2.*f);
 return mix(mix(sixRandom(a),sixRandom(a+vec2(1,0)),f.x),
            mix(sixRandom(a+vec2(0,1)),sixRandom(a+vec2(1)),f.x),f.y);
}
float sixCore(vec2 v){return dot(v,v);}
float stroke(float d,float edge,float aa){
 return 1.-smoothstep(edge-aa,edge+aa,d);
}
float fibre(float theta,float r,float n){
 float x=theta*n;
 float id=floor(x);
 float u=sixHash(mod(id,n));
 float d=abs(fract(x)-.5);
 return (1.-smoothstep(.03,.417,d))*smoothstep(.16+.5*u,.23+.5*u,r)*(1.-smoothstep(.72+.21*u,1.,r))*(.27+u);
}
vec3 sixIris(vec2 uv,float t,float aa){
 float radius=length(uv);
 float a=atan(uv.y,uv.x+.00001);
 float theta=a*.159154943+.5;
 float flare=exp(-13.*abs(t-1.956));
 float r=radius+.012*sin(6.*a+t*1.31)+.018*cos(13.*a-t*1.13);
 float grain=silk(uv*13.+sin(t)*.43);
 float cloud=silk(uv*4.3+vec2(.38*t,.086*t)+grain*.34);
 float broken=silk(uv*21.+cloud*2.+t*.14);
 float glint=smoothstep(.16,.79,uv.y+.47*cloud+.24*grain);
 float cap=smoothstep(-.44,.06,uv.y+.15*cloud+.053*broken);
 float rough=max(0.,1.-aa*4.);
 float th=theta+.002*grain+.007*sin(r*2.+t*.73);
 float strands=(fibre(th,r,99.)+.83*fibre(th-.19,r,181.)+.36*fibre(th+.051,r,319.))*rough;
 vec3 color=mix(vec3(.001,.029,.073),vec3(.004,.339,.57),.2*cloud+.78*cap);
 color+=vec3(.01,.163,.262)*cloud*grain;
 color+=vec3(.08,.689,.765)*glint*(.55+.6*cloud);
 color=mix(color,vec3(.001,.028,.079),.71*strands);
 color+=vec3(.221,.86,1.11)*(.24+.76*cap)*fibre(th+.073,r,121.)*rough;
 float chip=smoothstep(.57,.869,grain*.3+broken*.67+cloud*.17);
 color+=vec3(.684,1.57,1.79)*chip*(.09+glint);
 // Fine snow-like filaments and a caustic around the iris.
 float border=abs(r-(.58+.15*cloud+.067*grain));
 color+=vec3(.091,.876,.953)*exp(-border*48.)*(.42+broken)*cap;
 color+=vec3(.027,.392,.655)*exp(-abs(r-.837)*43.)*(.39+grain);
 color=mix(color,vec3(.002,.033,.076),smoothstep(.783,.918,r));
 color+=vec3(.011,.18,.218)*exp(-abs(radius-.951)*112.)*(.47+grain);
 float pupil=.285-.085*flare+.019*sin(t*3.14)+.008*broken;
 color+=vec3(.21,.85,1.11)*exp(-abs(r-pupil-.027)*34.)*.72;
 color=mix(color,vec3(.0007,.004,.021),stroke(radius,pupil,aa+.008));
 // Movement in the two specular reflections is independent of the iris.
 vec2 v=uv-vec2(-.498+.161*sin(t*1.843),-.155+.051*cos(t*2.3));
 v.y+=.26*v.x+.18*v.x*v.x;
 color+=vec3(.382,1.,1.04)*exp(-sixCore(v*vec2(2.,6.)))*.569;
 color+=vec3(3.4,4.,4.)*stroke(length(v*vec2(.56,1.84)),.136,aa+.009);
 color+=vec3(1.74,2.,2.)*stroke(length(v+vec2(.31,.008)),.046,aa);
 color+=vec3(2.41,3.,3.)*stroke(length(uv-vec2(.398,.407)),.057,aa);
 color+=vec3(1.6,3.,3.4)*flare*exp(-abs(uv.y+.116)*16.);
 return color;
}
vec3 animateFace(vec3 skin,vec2 p,float t,float lidOpen,float voice,float cine){
 float aa=max(.043,length(fwidth(p))*.481);
 vec2 e=vec2(abs(p.x)-36.,p.y-146.);
 float h=e.x/25.8;
 float wide=step(1.5,polarity);
 float arch=pow(max(0.,1.-h*h),.807);
 float height=-2.74*h-.42;
 float upper=height+(5.9-13.37*lidOpen-4.847*wide)*arch;
 float lower=height+(5.9+2.58*lidOpen+3.364*wide)*arch;
 float lid=stroke(abs(h),1.,aa/27.);
 vec3 ink=vec3(.024,.005,.016);
 vec3 rose=vec3(.349,.071,.057);
 // The forehead, brow, bridge and castWeight nose shadow are fixed to the UVs.
 float brow=abs(e.y-(-18.7-6.58*h+6.75*h*h+1.6*(1.-lidOpen)));
 skin*=1.-cine*vec3(.148,.217,.235)*(1.-smoothstep(-22.,-3.4,e.y+3.97*h));
 float line=stroke(brow,1.44+1.19*arch,aa)*stroke(abs(h-.062),1.161,aa/27.);
 skin=mix(skin,vec3(.319,.178,.185),.74*line);
 skin=mix(skin,vec3(.751,.524,.463),stroke(brow,.973,aa)*line);
 float shade=smoothstep(-11.,-.7,e.y-upper)*(1.-smoothstep(-1.,2.,e.y-upper));
 skin*=1.-shade*vec3(.16,.29,.34)*arch;
 float crease=stroke(abs(e.y-upper+4.49+arch*2.3),.317,aa)*lid*arch;
 skin=mix(skin,rose,.78*crease);
 vec2 nose=vec2(p.x+.12*(p.y-154.),p.y-169.);
 float bridge=stroke(abs(nose.x+5.),3.4+max(0.,nose.y+22.)*.072,aa+.87)
    *smoothstep(-39.,-14.,nose.y)*(1.-smoothstep(12.,16.,nose.y-.27*nose.x));
 skin*=1.-vec3(.51,.64,.62)*bridge*cine;
 skin+=vec3(.331,.288,.21)*exp(-sixCore((nose-vec2(3.,10.))*vec2(.35,.18)))*cine;
 // Eyelid clipping, reflected sclera and cornea.
 if(abs(h)<1.35&&abs(e.y)<29.){
   float white=lid*stroke(upper-e.y,0.,aa)*stroke(e.y-lower,0.,aa)*smoothstep(.01,.118,lidOpen);
   vec2 v=vec2(e.x*sign(p.x)+sign(p.x)*.62,e.y+.742)/10.05;
   v*=1.+wide*.257;
   float r=length(v);
   vec3 sclera=mix(vec3(.932,.917,.856),vec3(.339,.297,.392),.69*pow(abs(h),1.53));
   vec3 ball=mix(sclera,sixIris(v,t,aa/11.34),stroke(r,1.,aa/11.34));
   ball+=vec3(.139,.389,.612)*wide*smoothstep(.204,.507,r)*(1.-smoothstep(.51,1.113,r));
   if(polarity==2.)ball=mix(ball,vec3(.002,.006,.009),stroke(r,.423,aa*.08));
   float shadow=1.-smoothstep(1.334,4.827,e.y-upper);
   ball*=1.-vec3(.627,.566,.45)*shadow;
   skin=mix(skin,ball,white);
   float upperInk=stroke(abs(e.y-upper+.694),1.18+.81*h+.42*arch,aa)*lid;
   float lowerInk=stroke(abs(e.y-lower),.49,aa)*lid*.86;
   skin=mix(skin,ink,max(upperInk,lowerInk));
   // Tapered lashes. The lower arc has shorter isolated strokes.
   for(int i=0;i<23;i++){
     float n=float(i);
     float u=-.848+.08*n+.022*sixHash(n);
     float center=-2.74*u-.61;
     float a=pow(max(0.,1.-u*u),.807);
     float y=center+(5.9-13.37*lidOpen-4.847*wide)*a;
     float k=(y-e.y-.74)/(1.942+2.84*sixHash(n+13.));
     float d=abs(e.x-u*25.8-k*(1.72*u+.427)-k*k*1.23*u);
     float lash=stroke(d,.629*(1.-k),aa)*stroke(abs(k-.49),.49,aa*.16);
     skin=mix(skin,mix(vec3(.169,.078,.072),ink,n/24.),lash);
     float z=e.y-center-(5.9+2.58*lidOpen+3.364*wide)*a;
     float little=stroke(abs(e.x-u*25.8-z*.29*u),.29,aa)*stroke(abs(z-1.37),.52+sixHash(n)*.714,aa);
     skin=mix(skin,rose,little*.79*lidOpen);
   }
   float flick=stroke(abs(e.y+3.34+.684*(e.x-24.7)),1.97-.179*(e.x-24.),aa)
      *stroke(abs(e.x-27.94),4.38,aa);
   skin=mix(skin,ink,flick);
   skin+=vec3(.043,.313,.458)*exp(-sixCore(e*vec2(.057,.069)))*lidOpen*.21;
 }
 if(p.y>193.&&p.y<237.){
   float u=p.x/(24.681+voice*2.);
   float arc=max(0.,1.-u*u);
   float mouth=205.1+4.1*arc-1.42*u-.48*sin(5.*u)-voice*arc*2.8;
   if(polarity>.5)mouth+=3.29-5.81*arc+1.48*u;
   float d=p.y-mouth;
   float depth=arc*(2.+voice*8.73);
   float line=stroke(abs(u),1.,aa*.046);
   float shape=stroke(abs(d-depth*.5),depth*.5+.58,aa)*line;
   vec3 lip=mix(vec3(.082,.013,.023),rose,smoothstep(3.9,7.,d+.4*u));
   lip=mix(lip,vec3(1.,.931,.858),stroke(abs(d-1.27),.827,aa)*stroke(abs(u),.742,aa*.06));
   skin=mix(skin,lip,shape);
   skin=mix(skin,ink,stroke(abs(d),.638,aa)*line);
   skin=mix(skin,rose,stroke(abs(d-depth-4.82+.13*p.x),.44,aa)*stroke(abs(u),.343,.076)*.74);
 }
  if(polarity>1.5){
   float side=polarity>2.5?1.:-1.;
   vec2 mark=vec2(p.x*side,p.y);
   float track=abs(mark.x-56.+.216*(mark.y-152.)+2.1*sin(.261*mark.y));
   float track2=abs(mark.x-47.+.22*(mark.y-141.)+1.66*cos(.125*mark.y));
   float a=1.-smoothstep(2.,5.,track+1.45*silk(mark*1.2));
   a+=.63*stroke(track2,1.153,.61);
   a*=smoothstep(147.,159.,p.y)*(1.-smoothstep(181.,215.,p.y));
   float hatching=stroke(mod(mark.x+.43*mark.y,2.41)-1.2,.16,aa);
   float m=smoothstep(33.,61.,mark.x)*(1.-smoothstep(67.,85.,mark.x))*stroke(mark.y-170.+.571*(mark.x-52.),9.71,2.);
   skin=mix(skin,vec3(.113,.011,.034),min(1.,a*.77+m*hatching*.78));
 }
 return skin;
}
`

const lighting=/* glsl */`
vec3 gojoLight(vec3 ordinary,vec3 pigment,vec3 n,vec3 viewDir,float t){
 float facing=abs(dot(viewDir,n));
 float edge=pow(1.-min(1.,facing),3.);
 float warm=1.-smoothstep(5.426,6.17,t);
 float purple=smoothstep(6.59,7.19,t)*(1.-smoothstep(11.28,11.67,t));
 float cold=smoothstep(11.31,11.736,t);
 float front=smoothstep(.01,.87,n.z);
 float key=dot(n,normalize(vec3(.557,-.397,.682)));
 float halfLight=smoothstep(.048,.161,key);
 vec3 bounce=mix(vec3(.811,.535,.517),vec3(1.61,.824,.463),warm);
 bounce=mix(bounce,vec3(.319,.517,.92),cold);
 vec3 rim=mix(vec3(1.259,.33,.082),vec3(1.413,.668,.883),1.-warm);
 rim=mix(rim,vec3(.19,.471,.894),cold);
 vec3 shade=vec3(.16,.055,.152);
 #ifdef SIX_HAIR
   float stripe=smoothstep(.31,.368,n.y-.49*n.x);
   vec3 roots=mix(vec3(.243,.112,.267),vec3(.154,.069,.064),warm);
   vec3 hair=mix(roots,mix(vec3(1.36,.916,1.583),vec3(1.98,1.387,.862),warm),
          .44*halfLight+.391*front+.165*(1.-stripe));
   hair=mix(hair,vec3(.643,.918,1.417)*(.36+.65*front),cold);
   return pigment*hair+rim*edge*.342+vec3(.426,.195,.87)*purple*edge;
 #endif
 #ifdef SIX_COAT
   if(pigment.r<.247){
    float fold=.391+.54*front+.28*halfLight+.53*abs(n.y);
    float silk=smoothstep(.4,.54,n.x*.632-n.y*.51);
    vec3 tint=mix(vec3(.32,.229,.59),vec3(.48,.252,.257),warm);
    vec3 lit=pigment*fold*(tint+.136+.54*silk);
    lit+=rim*edge*(.123+.25*cold)+rim*.018*silk*silk;
    lit+=vec3(.117,.004,.072)*purple*pow(1.-facing,1.7);
    lit+=vec3(.023,.038,.089)*cold*(1.-facing);
    return lit+.16*ordinary;
   }
 #endif
 #ifdef SIX_FACE
   float ang=dot(n,normalize(vec3(.39,-.267,.86)));
   float castWeight=smoothstep(.112,.236,ang);
   vec3 base=mix(shade,bounce,.38+.416*castWeight+.23*ang);
   base+=vec3(.27,.034,.14)*purple;
   return pigment*base+rim*edge*.198;
 #else
   float cut=smoothstep(.58,.664,n.z-.49*n.x+.31*n.y);
   vec3 fill=mix(shade,bounce,.223+.232*halfLight+.38*cut);
   fill*=.64+.31*front+.25*key;
   return pigment*fill+rim*edge*.217;
 #endif
}
`
const moveCollar=/* glsl */`
  // Pull only the front lip of the standing collar toward the gripping
  // hand. The back, the neck and the arm skeleton are left in place.
  float splitGrip=(1.-step(.5,polarity))*smoothstep(1.423,1.574,position.y)*smoothstep(.046,.107,position.z)
    *(1.-smoothstep(.08,.131,abs(position.x)))*sixState.x
    *(1.-smoothstep(10.69,11.96,sixState.y));
  float tug=smoothstep(.92,3.4,sixState.y);
  transformed.y-=splitGrip*(.019+.044*tug)*(.91+position.x*5.4);
  transformed.z+=splitGrip*(.048+.019*tug);
  transformed.x+=splitGrip*.031;
`
const lines={J:[.311,.547,.798,1.026,1.262,1.722,1.931,2.247,2.475,2.696,3.328,3.601],
 K:[.314,.576,.831,1.134,1.33,2.293,2.518],
 L:[.71,1.026,1.248,1.585,1.812,2.975,3.172,3.341,4.17,4.34,4.551]}
const cue=[[.113,.249,.37,.71],[.331,.497,.587,.5],[.561,.686,.829,.89],[.802,.938,1.126,.6],
 [3.39,3.506,3.686,.73],[3.643,3.821,4.124,.64],[4.153,4.32,4.51,.71],[4.467,4.681,4.934,.99]]
export function stageLook(model){
 const state={value:new T.Vector4(0,0,1,0)},polarity={value:0},materials=[]
 model.traverse(o=>{
   if(!o.isSkinnedMesh||!o.material.isMeshStandardMaterial||o.name==='Blindfold')return
   const face=o.name==='Face-0',coat=o.name==='Uniform'
   const hair=o.name==='Fringe'||o.name==='Hair-0'||o.name==='Nape'
   const prior=o.material.onBeforeCompile
   if(!face){
    o.material=o.material.clone()
    materials.push(o.material)
   }
   const mat=o.material
   mat.customProgramCacheKey=()=>o.name+'|GojoSequence'
   mat.onBeforeCompile=function(shader,renderer){
    prior.call(mat,shader,renderer)
    shader.uniforms.sixState=state;shader.uniforms.polarity=polarity
    const header='uniform float polarity;uniform vec4 sixState;\n'
    if(coat)shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+moveCollar)
    const role=face?'#define SIX_FACE':hair?'#define SIX_HAIR':coat?'#define SIX_COAT':''
    shader.fragmentShader=header+role+'\n'+lighting+(face?eyes:'')+shader.fragmentShader
     .replace('#include <opaque_fragment>',`
       if(sixState.x>.5)outgoingLight=gojoLight(outgoingLight,diffuseColor.rgb,normal,normalize(vViewPosition),sixState.y);
       if(polarity>.5){
        float l=sixState.y;
        vec3 n=normal;
        float edge=pow(1.-min(1.,abs(dot(n,normalize(vViewPosition)))),2.);
        bool blue=polarity<1.5, red=polarity>1.5&&polarity<2.5;
        vec3 key=blue?vec3(.052,.521,1.314):red?vec3(1.42,.096,.049):vec3(.771,.357,1.427);
        float side=max(0.,dot(n,normalize(vec3(-.648,.19,.71))));
        float under=red?1.-smoothstep(1.21,2.081,l):0.;
        float pulse=blue?.5+.43*sin(l*15.3):.54+.353*sin(l*11.8);
        vec3 lit=key*(side*.39+.586*edge)*(.94+pulse*.56);
        #ifdef SIX_HAIR
         outgoingLight=diffuseColor.rgb*(vec3(.472,.46,.713)+lit*1.851+under*.91)+edge*key;
        #elif defined(SIX_COAT)
         outgoingLight=diffuseColor.rgb*(vec3(.42,.481,.93)+lit*2.3)+key*(.047*side+.704*edge)+under*.06;
        #else
         outgoingLight=diffuseColor.rgb*(vec3(.751,.657,.812)*(.37+.567*n.z)+lit*.865+under*.344);
         outgoingLight+=key*.31*edge;
        #endif
       }
       #ifdef SIX_FACE
        vec2 mm=vec2((vMapUv.x-.5)*512.,(1.-vMapUv.y)*288.);
        outgoingLight=animateFace(outgoingLight,mm,sixState.y,sixState.z,sixState.w,sixState.x);
        if(polarity==2.){
          float charge=smoothstep(1.452,2.217,sixState.y);
          vec3 ink=outgoingLight*vec3(.193,.067,.076);
          float r=length(vec2(abs(mm.x)-36.,mm.y-146.));
          outgoingLight=mix(outgoingLight,ink,charge*smoothstep(7.,23.,r));
        }
       #endif
       #include <opaque_fragment>
     `)
   }
 })
 return {
   update(on,elapsed,time,blink,castWeight,skill){
     polarity.value=elapsed<0?0:1+'JKL'.indexOf(skill)
     const t=elapsed<0?(on?13.2+time:time):elapsed,S=T.MathUtils.smoothstep
     const lidOpen=elapsed<0?1.-blink*(1.-castWeight):polarity.value?1:S(t,1.558,1.895)
     let talk=0
     if(elapsed>=0&&t<5)for(const [a,b,c,w] of cue)talk+=w*(S(t,a,b)-S(t,b,c))
     if(polarity.value)talk=lines[skill].reduce((v,q)=>v+.91*Math.exp(-(((q-t)*12.)**2)),0)
     state.value.set(+(on||polarity.value>0),t,lidOpen,talk)
   },
   dispose(){materials.forEach(m=>m.dispose())}
 }
}

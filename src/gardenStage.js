// A cavern grown around a liquid shadow. All coordinates stay in the
// barrier's own frame. The molten pillars and their reflected silhouettes
// share the same centres and radii; no environment image or render target.
import * as T from 'three'
import {skyCode} from './cosmos.js'
const {sin,cos,PI,pow}=Math,tau=PI*2
const shared=skyCode+`
 uniform vec3 feet;
 varying vec3 pos;
 float wave(float t){return 19.6*smoothstep(3.127,5.28,t);}
 float surge(float t){return smoothstep(3.06,3.49,t);}
 vec3 glow(float t){
  float k=smoothstep(3.13,4.63,t);
  return mix(vec3(.092,.054,.037),vec3(.928,.059,.019),k);
 }
`
const out=`
 gl_FragColor=vec4(max(vec3(0.),c),1.);
 #include <colorspace_fragment>
}`
const cavernV=`
 varying vec3 pos;
 varying vec3 n;
 varying vec2 crag;
 void main(){
   pos=position;n=normal;crag=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const cavernF=shared+`
 varying vec3 n;
 varying vec2 crag;
 void main(){
   float t=seconds,r=length(pos.xz),h=max(.0,pos.y);
   float heat=surge(t);
   vec3 N=normalize(n);
   vec3 V=normalize(eye-pos);
   #ifdef DOME
     vec2 v=pos.xz*.135+vec2(.17,.14)*pos.y;
   #else
     vec2 v=crag*vec2(.693,.308)+vec2(.191,.029)*pos.z;
   #endif
   vec2 a=fields(v*.767);
   vec2 q=v+(.36*a-.18);
   vec2 b=fields(2.982*q+fields(q)*.42);
   vec2 chip=fields(6.84*q+b*.194);
   float cut=abs(flake(q*1.07+.6*b)-.493);
   float fissures=smoothstep(.007,.083,cut);
   float micro=flake(v*27.+.61*chip);
   float pores=smoothstep(.09,.257,chip.y*.77+b.y*.32);
   float g=dot(a,vec2(.52,.29))+.176*b.r+.162*chip.g+.059*micro;
   float lit=smoothstep(.426,.856,g)*(.672+.42*micro)*(.36+.64*pores);
   float facing=sat(dot(N,normalize(vec3(.84,-.57,.374))));
   float side=sat(dot(N,normalize(vec3(-.76,-.43,-.531))));
   float rough=pow(1.-sat(abs(dot(N,V))),2.);
   float shadow=.158+.84*smoothstep(.17,.396,max(facing,.593*side)+.19*b.g);
   float edge=pow(sat(1.-cut*13.),1.7);
   float ember=pow(sat(g*1.53-.55),2.)*(edge+.31*chip.x);
   float shiver=.931+.056*sin(t*1.77+pos.z+pos.y*.32)+.093*flake(v*.78+vec2(.024,-.19)*t);
   float roots=exp(-h*(.188+.089*b.y))*(.86+.241*cos(pos.x*.63+pos.z*.58));
   float rays=.53+.51*smoothstep(.26,.746,a.x*.83+chip.x*.24);
   float distant=smoothstep(19.,36.,r);
   vec3 rock=vec3(.0033,.0031,.0061)+vec3(.012,.009,.023)*(lit+.272*b.x)*(1.-.5*heat);
   vec3 emberCol=glow(t);
   float flare=exp(-sq((t-4.904)*2.79));
   vec3 fire=emberCol*roots*shiver*shadow*rays*(.097+lit*fissures*1.426+.37*ember)*(1.+.649*flare);
   fire+=vec3(.76,.262,.047)*sq(lit)*edge*roots*shadow*(.35+.76*heat);
   fire+=vec3(.116,.029,.013)*rough*roots*(.42+.54*b.g)*heat;
   float ash=exp(-h*.45)*(.19+.81*flake(q*.207-t*.021));
   vec3 c=rock+fire*(1.-.728*distant);
   c+=ash*mix(vec3(.004,.008,.019),vec3(.086,.008,.006),heat)*(.41+.961*distant);
   #ifdef DOME
     c=rock*.49+vec3(.099,.013,.008)*lit*rays*(.17+heat)*(.66+.37*sin(pos.x*.334));
   #endif
   c*=.706+.401*smoothstep(.0,1.4,h);
`+out

// Merged fluted shapes. The root flares and individual ribs twist by
// unequal amounts so that the regular, angular arena is hard to pick out.
function cavern(pylons,random){
 const vertices=[],coords=[],index=[]
 function trunk(x,z,rad,seed,wall=false){
  const sides=wall?156:rad>1.44?31:19,levels=wall?27:23
  const base=vertices.length/3
  const bend=seed*76,twist=sin(seed*169)*.228
  const dx=wall?0:sin(seed*77)*.072,dz=wall?0:cos(seed*58)*.069
  for(let k=0;k<=levels;k++){
   const f=k/levels,h=27*pow(f,1.48)-1.48
   const crown=pow(f,8),baseFlare=Math.exp(-Math.max(.0,h)*.432)
   for(let j=0;j<=sides;j++){
    const a=tau*j/sides+seed
    const rib=pow(.5+.5*sin(7*a+twist*h+bend+.41*cos(a*5.11+h*.46)),2)
    const root=.68*baseFlare+1.33*crown
    const flute=.103*cos(4*a+twist*h)+.063*sin(a*9+h*.58+.24*sin(a*3.))+rib*.146
    const stone=.037*cos(13*a+.16*h)*sin(h*3)+.053*sin(7.43*h+6*a)
    const radius=rad*(wall?1.+.032*sin(23*a+h*.149)+.038*cos(a*14.+sin(h*.167)*2.):.862+flute+stone+root*(.364+.75*rib))
    const y=h+.282*sin(3*a+h*.896)+.078*cos(14*a*.5+h*5.13)
    vertices.push(x+radius*sin(a)+dx*h,y,z+radius*cos(a)+dz*h)
    coords.push(rad*a+seed*11.,y)
    if(j&&k){
     const t=base+k*(sides+1)+j
     index.push(t-sides-2,t-sides-1,t-1,t-sides-1,t,t-1)
    }
   }
  }
 }
 for(let p of pylons)trunk(p.x,p.y,p.z,p.w)
 for(let j=0;j<23;j++){
  const a=(j+.49+random()*.7)*tau/23,r=24.91+random()*4
  trunk(r*sin(a),-r*cos(a),1.49+random()*2.71,random())
 }
 trunk(0,0,34.,.42,true)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 g.setIndex(index);g.computeVertexNormals()
 return g
}

const waterV=`
 varying vec3 pos;
 uniform vec3 feet;
 uniform float seconds;
 void main(){
  vec3 p=position; float t=seconds;
  float r=length(p.xz);
  float f=length(p.xz-feet.xz);
  float radius=19.6*smoothstep(3.127,5.28,t);
  float d=radius-r+.47*sin(2.11*p.x+.49*p.z)+.21*sin(3.8*p.z);
  float rise=exp(-abs(d)*1.51)*smoothstep(3.17,3.45,t)*(1.-smoothstep(4.84,5.3,t));
  float wake=.034*exp(-.792*f)*sin(12.3*f-5.796*t);
  p.y+=-.037+(.043*sin(p.x*2.339+p.z*.637+t*.922)+.026*cos(p.z*2.89-.67*p.x+t*1.446))*smoothstep(.3,2.,f);
  p.y+=.41*rise+wake;
  pos=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }
`
const waterF=shared+`
 uniform vec4 column[12];
 void main(){
  vec2 p=pos.xz;
  vec3 V=normalize(eye-pos);
  float r=length(p),t=seconds;
  vec2 move=p-feet.xz;
  float foot=length(move);
  float heat=surge(t);
  vec2 s=p*.247+vec2(.011,.031)*t;
  vec2 w=fields(s);
  vec2 a=fields(s*1.419+w*.47-vec2(.065,.093)*t);
  vec2 q=s*2.243+.61*a+vec2(.089,-.058)*t;
  vec2 b=fields(q);
  vec2 c0=fields((q+.35*b)*vec2(2.08,1.311));
  float small=flake(s*17.2+c0*.41);
  float front=wave(t)-r+1.36*(a.x-.5)+.437*b.x;
  float k=smoothstep(-.04,.136,front)*smoothstep(3.105,3.207,t);
  float attacking=heat*(1.-smoothstep(4.751,5.25,t));
  float push=sin(front*4.677)*exp(-.398*abs(front))*attacking;
  vec2 v=move/(foot+.001);
  float local=exp(-1.037*foot)*exp(-4.*max(.0,feet.y));
  float ripple=sin(foot*14.-6.17*t+.403*a.x);
  vec2 grad=vec2(.088,.061)*(a-.5)+vec2(.056,.041)*(b-.5)+.014*(c0-.5);
  grad+=v*.112*local*ripple+push*.156*p/(r+.007);
  vec3 N=normalize(vec3(grad.x,1.,grad.y));
  vec3 D=reflect(-V,N);
  // Intersect reflected rays with one shared cylinder and project onto
  // each fluted centre. Near-grazing angles show the low bright roots.
  vec2 R=normalize(D.xz+vec2(.00001));
  float tmp=dot(p,R);
  float dist=sqrt(max(.0,tmp*tmp+16.61*16.61-dot(p,p)))-tmp;
  vec2 hit=p+max(.0,dist)*R;
  float viewH=abs(D.y)*max(.0,dist)/max(.101,length(D.xz));
  float toStone=21.,power=.0;
  for(int i=0;i<12;i++){
    vec4 tree=column[i];
    float f=length(hit-tree.xy)/tree.z;
    if(f<toStone){toStone=f;power=.226+.792*tree.w;}
  }
  float edge=smoothstep(.39,1.87,toStone);
  float cord=(1.-edge)*exp(-.32*viewH)*power;
  float sheen=pow(1.-sat(dot(V,N)),3.);
  float grain=sat(.38*b.x+.271*c0.y+.64*small);
  float lathe=1.-smoothstep(.0,.145,abs(a.x+b.y*.3-.612));
  float thin=pow(sat(.7*a.x+.35*b.r+.48*c0.x-.38),4.);
  float face=pow(sat(.53*lathe+.58*smoothstep(.236,.776,c0.g)),2.);
  float mist=exp(-sq((r-17.)/4.71));
  vec3 dark=vec3(.002,.0023,.0057);
  vec3 ember=glow(t);
  vec3 reflection=ember*cord*(.29+.713*grain)*(.247+.781*sheen);
  vec3 silk=vec3(.127,.081,.129)*(.13+sheen*.877)*(.193*face+thin);
  silk+=vec3(.358,.191,.156)*grain*thin*(.44+sheen*.416);
  vec3 pool=dark+reflection+silk+.554*mist*ember*(.035+.148*thin);
  float aura=exp(-abs(foot-.715)*5.)*local;
  pool+=vec3(.249,.144,.166)*(local*sq(ripple)*(.335+.62*a.y)+aura)*smoothstep(.27,.521,foot);
  pool*=1.-.867*exp(-foot*foot*2.13);
  float vein=smoothstep(.36,.68,.276*a.y+.491*b.x+.293*small);
  vec3 ash=vec3(.012,.009,.013)+vec3(.03,.017,.011)*(.58*grain+vein*.92);
  ash+=vec3(.891,.021,.005)*attacking*(.456+vein*.78)*exp(-abs(front)*.334);
  ash+=reflection*.454+mist*ember*.14;
  vec3 c=mix(ash,pool,k);
  c+=vec3(.862,.083,.029)*attacking*exp(-abs(front)*3.661)*(1.+.436*small);
  c+=vec3(.194,.041,.016)*attacking*sq(push);
  c+=vec3(.019,.013,.022)*sq(a.x)*smoothstep(5.,23.,length(eye-pos));
`+out

// A crown of rolling ink rises, bends and falls with the outward surge.
const crestV=`
 varying vec3 pos;
 varying float foam;
 uniform float seconds;
 void main(){
   float a=position.x,u=position.y;
   float t=seconds;
   float radius=19.6*smoothstep(3.127,5.28,t);
   float swell=smoothstep(3.19,3.52,t)*(1.-smoothstep(4.52,5.05,t));
   float f=a+.28*t;
   float rush=sin(19.*f+.71*cos(11.*f)+4.07*t);
   float spikes=pow(.5+.5*sin(33.*a+sin(15.*f)+5.71*t),4.);
   float h=(.671+.391*sin(f*7.)+.496*rush+1.082*spikes)*swell;
   float r=radius-1.+u*1.407+.551*sin(f*7.)+.35*rush+.22*spikes;
   pos=vec3(sin(a+.041*u*u)*r,-.25+h*(sin(u*3.14159265)+.219*u),cos(a+.041*u*u)*r);
   foam=spikes*.551+.37*rush+.091*sin(a*73.);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
 }`
const crestF=shared+`
 varying float foam;
 void main(){
   vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
   vec3 V=normalize(eye-pos);
   float sheen=pow(1.-sat(abs(dot(N,V))),3.);
   float pat=flake(pos.xz*.74+pos.y*.429+seconds*.61);
   vec3 c=vec3(.003,.002,.006)+vec3(.38,.081,.064)*(sheen+pow(abs(N.y),9.)*.352)*(.6+pat);
   c+=vec3(.28,.033,.022)*smoothstep(.022,1.4,pos.y)*sat(foam+pat-.62);
`+out

// Glossy, white-edged shadow toads. Joints are ellipsoids between
// landmarks, the hind feet lag behind the body as it exits the surface.
function toad(){
 const points=[],normals=[],tags=[],idx=[]
 const V=T.Vector3
 function oval(p,w,h,d,part=0,rot=new T.Quaternion()){
   const g=new T.SphereGeometry(1,w>.08?13:8,w>.08?9:5)
   const pos=g.attributes.position,n=g.attributes.normal,at=points.length/3
   const scale=new V(w,h,d),v=new V(),mid=new V(...p)
   for(let i=0;i<pos.count;i++){
    points.push(...v.fromBufferAttribute(pos,i).multiply(scale).applyQuaternion(rot).add(mid).toArray())
    normals.push(...v.fromBufferAttribute(n,i).divide(scale).normalize().applyQuaternion(rot).toArray())
    tags.push(part)
   }
   for(let i of g.index.array)idx.push(at+i)
   g.dispose()
 }
 function limb(a,b,w,part=0){
   let x=new V(...a),y=new V(...b),D=y.clone().sub(x)
   const q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),D.clone().normalize())
   oval(x.lerp(y,.5).toArray(),w,.57*D.length()+w*.32,w,part,q)
 }
 oval([0,.274,.059],.403,.259,.498)
 oval([0,.401,-.346],.438,.215,.331)
 oval([0,.314,-.461],.398,.098,.278)
 oval([0,.326,-.478],.416,.021,.273,2)
 for(const s of [-1,1]){
   oval([s*.239,.564,-.423],.131,.13,.133)
   oval([s*.259,.584,-.501],.078,.082,.079,1)
   oval([s*.272,.588,-.564],.064,.018,.027,2)
   oval([s*.236,.626,-.562],.019,.018,.013,1)
   const shoulder=[s*.31,.34,-.263],elbow=[s*.51,.197,-.224],palm=[s*.394,.066,-.544]
   limb(shoulder,elbow,.102);limb(elbow,palm,.076)
   oval(palm,.078,.056,.064)
   const knee=[s*.568,.174,-.079],ankle=[s*.419,.122,.58],heel=[s*.535,.079,.354]
   limb([s*.21,.257,.308],knee,.173);limb(knee,ankle,.106);limb(ankle,heel,.073)
   for(let j=-1;j<=1;j++){
    const tip=[s*(.448+.097*j),.026,-.716+.036*j*j]
    limb(palm,tip,.022);oval(tip,.032,.019,.032)
    limb(heel,[s*(.647+.082*j),.032,.246+.03*j*j],.032)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('part',new T.Float32BufferAttribute(tags,1));g.setIndex(idx)
 return g
}
const frogV=`
 attribute float part;
 attribute vec4 leap;
 uniform float seconds;
 varying float mark;
 varying vec3 pos,N;
 void main(){
   float t=seconds-7.348-leap.x;
   float a=fract(max(.0,t)*.082)*12.19512;
   float h=clamp(a/leap.w,.0,1.);
   float arc=4.*h*(1.-h);
   float squash=sin(6.2831853*h);
   vec3 p=position;
   float foot=smoothstep(.31,.66,p.z)*(1.-smoothstep(.127,.208,p.y));
   p.z+=foot*.597*arc;
   p.y-=.191*foot*arc;
   float pitch=-.669*squash;
   mat2 m=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch));
   p.zy=m*p.zy;
   p*=leap.z;
   N=normal;N.zy=m*N.zy;
   float r=leap.y+4.791*h;
   p.y+=-1.21+arc*(leap.z*1.43+1.21);
   p.z-=r;
   pos=(instanceMatrix*vec4(p,1.)).xyz;
   N=mat3(instanceMatrix)*N;
   mark=part;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
 }
`
const frogF=shared+`
 varying float mark;
 varying vec3 N;
 void main(){
  vec3 V=normalize(eye-pos),normalF=normalize(N);
  float rim=1.-sat(dot(V,normalF));
  float halo=smoothstep(.513,.811,rim);
  float k=pow(sat(dot(normalF,normalize(V+vec3(-.68,.78,-.16)))),42.);
  float drip=flake(pos.zx*3.113+pos.y*1.09);
  vec3 c=vec3(.0016,.0012,.0032)+vec3(.043,.015,.021)*sq(sat(normalF.y))*(.38+drip);
  c+=vec3(.81,.781,.704)*(halo*(.356+.727*drip)+k);
  c+=vec3(.414,.035,.017)*sq(rim)*sat(normalF.x);
  if(mark>.45)c=mark<1.5?vec3(1.59,1.08,.717):vec3(.002);
`+out

const sparksV=`
 uniform float seconds,scaleY;
 varying float intensity;
 varying vec2 tone;
 void main(){
   vec3 p=position;
   float t=seconds;
   float k=fract(p.x*12.14+p.y*.641+p.z*.41);
   float r=length(p.xz);
   float w=fract(p.y+t*(.051+.037*k));
   p.x+=sin(t*.77+p.y*9.+p.z)*.64;
   p.z+=cos(t*.37+p.x*7.)*.48;
   p.y=8.9*w*w;
   vec4 v=modelViewMatrix*vec4(p,1.);
   float z=max(.001,-v.z);
   intensity=smoothstep(.831,2.19,z)*smoothstep(.0,.106,w)*(1.-smoothstep(.39,1.,w))*(.36+.82*k);
   tone=vec2(k,smoothstep(3.104,4.91,t));
   gl_PointSize=clamp(scaleY*.0243*(.412+k*k*1.73)/z,1.,12.);
   gl_Position=projectionMatrix*v;
 }
`
const sparksF=`
 varying float intensity;
 varying vec2 tone;
 void main(){
   vec2 uv=(gl_PointCoord-.5)*vec2(2.42,2.);
   float r=dot(uv,uv);
   vec3 hot=mix(vec3(.83,.052,.014),vec3(2.632,.612,.267),tone.x*tone.x);
   vec3 c=mix(vec3(.241,.21,.314),hot,tone.y);
   gl_FragColor=vec4(c,intensity*(.749*exp(-r*9.)+.222*exp(-r*2.78)));
   #include <colorspace_fragment>
 }
`
export function gardenStage(root,u){
 let seed=6403
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const columns=[]
 for(let i=0;i<12;i++){
   let a=(i+.49+(random()-.5)*.36)*tau/12,r=16.61+(random()-.5)*1.02
   columns.push(new T.Vector4(r*sin(a),-r*cos(a),1.241+random()*.891,random()))
 }
 const uniforms={...u,column:{value:columns}}
 function mat(vertexShader,fragmentShader,opts={}){
  return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide,...opts})
 }
 function add(name,g,m,count){
   const o=count?new T.InstancedMesh(g,m,count):new T.Mesh(g,m)
   o.name=name;o.frustumCulled=false;root.add(o)
   return o
 }
 add('火口',cavern(columns,random),mat(cavernV,cavernF))
 const dome=add('天井',new T.PlaneGeometry(87,87).rotateX(PI/2).translate(0,20,0),mat(cavernV,cavernF,{defines:{DOME:1}}))
 const liquid=new T.PlaneGeometry(73,73,181,181).rotateX(-PI/2)
 add('墨海',liquid,mat(waterV,waterF,{side:T.FrontSide}))
 const front=new T.PlaneGeometry(tau,1,469,9).translate(PI,.5,0)
 const wave=add('影の大波',front,mat(crestV,crestF))
 const frogs=add('蝦蟇',toad(),mat(frogV,frogF,{side:T.FrontSide}),17)
 const leaps=[],turns=[]
 for(let j=0;j<17;j++){
   let a=j%2===0?-1:1
   const angle=j<8?a*(.496+.237*(j>>1)+.16*random()):j*2.399
   const matrix=new T.Matrix4().makeRotationY(angle)
   turns.push(matrix)
   leaps.push(j<8?j*.134:2.416+(j-8)*.76,1.187+1.9*random(),.619+random()*.432,.942+.498*random())
 }
 const phases=new T.InstancedBufferAttribute(new Float32Array(leaps.length),4)
 frogs.geometry.setAttribute('leap',phases)
 let last=-1
 function surface(t,cheap){
   // Leave submerged instances off the GPU. The list is stable between
   // take-offs and landings and needs no per-frame matrix allocation.
   let mask=0
   for(let j=0;j<(cheap?10:17);j++){
     const elapsed=t-7.348-leaps[j*4]
     if(elapsed>0&&(elapsed*.082%1)/.082<leaps[j*4+3])mask|=1<<j
   }
   if(last===mask)return
   last=mask
   let n=0
   for(let j=0;j<17;j++)if(mask&(1<<j)){
     const k=j*4
     phases.setXYZW(n,leaps[k],leaps[k+1],leaps[k+2],leaps[k+3])
     frogs.setMatrixAt(n++,turns[j])
   }
   frogs.count=n;frogs.visible=n>0
   if(n)phases.needsUpdate=frogs.instanceMatrix.needsUpdate=true
 }
 const buffer=new T.BufferGeometry(),pos=[]
 for(let i=0;i<2730;i++){
   let a=i*2.399983,r=2.27+random()*22.1
   pos.push(sin(a)*r,random(),cos(a)*r)
 }
 buffer.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const sparks=new T.Points(buffer,mat(sparksV,sparksF,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 sparks.frustumCulled=false;root.add(sparks)
 return (t,cheap)=>{
   wave.visible=t>=3.25&&t<=5.06
   dome.visible=t<3.2||t>5.15
   surface(t,cheap)
   buffer.setDrawRange(0,cheap?1127:2730)
 }
}

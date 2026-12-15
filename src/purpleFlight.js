// The transform of the shot spans two world-space points. Local +Z is
// forward. All motion, including afterglow, is sampled at time s so the
// renderer may skip frames, freeze, or replay without a particle backlog.
import * as T from 'three'
import {cosmicNoise} from './cosmos.js'

const glsl=/* glsl */`
 uniform float sec,age,reach,travel,radius,unit,hit,thrift;
 uniform sampler2D curls;
 float satP(float x){return clamp(x,0.,1.);}
 mat2 turnP(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
 const vec3 violet=vec3(.513,.046,1.327);
 const vec3 pink=vec3(1.015,.081,.698);
 const vec3 iris=vec3(.137,.096,1.348);
 const vec3 frost=vec3(1.728,1.314,1.923);
`

// Two counter-rotating vortices on a deforming sphere. Sampling in local
// Cartesian coordinates avoids seams across the two poles of the sphere.
const coreV=glsl+`
 varying vec3 sphereP,viewP,normP;
 void main(){
   vec3 p=position;
   float movement=sin(dot(p,vec3(4.,6.,-7.))+sec*4.6)*cos(6.*p.z+3.*p.x-sec*7.8);
   float w=sin(p.x*16.-sec*11.)*sin(p.y*12.+p.z*5.+sec*13.);
   float warp=.029*movement+.012*w;
   p*=1.+warp*(1.+4.1*hit);
   sphereP=p;
   normP=normalize(normalMatrix*p);
   vec4 eye=modelViewMatrix*vec4(p,1.);
   viewP=-eye.xyz;
   gl_Position=projectionMatrix*eye;
 }
`
const coreF=glsl+`
 varying vec3 sphereP,viewP,normP;
 vec2 field(vec2 u){return texture2D(curls,u*.125).gb;}
 void main(){
   vec3 n=normalize(sphereP);
   float facing=satP(dot(normalize(viewP),normalize(normP)));
   float r=sqrt(max(.00001,1.-facing*facing));
   float t=sec*2.51;
   vec3 p=n;
   p.xy=turnP(.716*t+2.13*p.z)*p.xy;
   p.xz=turnP(.49*t)*p.xz;
   vec2 a=field(1.72*p.xy+.238*p.z+.147*t);
   vec2 b=field(2.34*p.yz+.84*a+.23*p.x-.117*t);
   vec2 q=n.xy;
   q=turnP(-t+5.53*r-.267*a.y+.38*b.x)*q;
   vec2 c=field(q*3.13+.34*a+.23*b-.173*t);
   vec2 d=field(q*7.56+.311*b+.57*c+.037*t);
   float grain=thrift>.5?d.x:field(q*20.11+.74*c+.45*d).x;
   float m=.305*a.g+.214*b.r+.278*c.g+.159*d.r+.1*grain;
   float branch=abs(m-.56+.031*sin(t*3.3+r*27.));
   float broad=exp(-branch*21.);
   float bolt=exp(-branch*154.)*smoothstep(.258,.656,d.g);
   float fan=.497+.496*sin(3.982*q.x-2.77*q.y+.952*t+3.58*m);
   vec3 dye=mix(iris,pink,fan);
   vec3 col=mix(vec3(.008,.001,.042),dye,smoothstep(.379,.76,m)*.893);
   col+=broad*broad*dye*.63+frost*bolt*1.39;
   float groove=r+.06*(b.g+c.r-1.)+.012*(grain-.46);
   col+=violet*1.09*exp(-abs(groove-.879)*17.);
   col+=(frost+violet)*exp(-abs(groove-.935)*74.);
   col+=dye*2.17*pow(1.-facing,1.879);
   float inner=1.-smoothstep(.124,.697,groove);
   col+=inner*inner*(vec3(1.032,.264,2.105)+vec3(2.24,1.714,2.982)*c.r);
   col+=frost*exp(-6.*r)*(2.27+1.8*hit);
   float eruption=hit*(1.-smoothstep(.161,.612,age));
   col+=frost*eruption*(.5+grain)*1.613;
   // Cracks open as the shock front detaches and leaves flying sparks.
   if(age>.31&&.82*m+.18*c.r < smoothstep(.31,.927,age))discard;
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }
`
const haloV=glsl+`
 varying vec2 disk;
 void main(){
   disk=position.xy*3.88;
   vec4 c=modelViewMatrix*vec4(0.,0.,travel,1.);
   c.xy+=disk*radius;
   c.z+=.31*radius;
   gl_Position=projectionMatrix*c;
 }
`
const haloF=glsl+`
 varying vec2 disk;
 void main(){
   vec2 p=disk;
   float r=length(p);
   if(r>3.87)discard;
   vec2 w=turnP(1.86*sec-.251*r)*p;
   float field=texture2D(curls,w*.231+sec*.058).g;
   float smoke=texture2D(curls,w*.581+field*.131).b;
   float knot=.681*field+.333*smoke;
   float drift=r+.23*(knot-.5);
   float lens=exp(-abs(drift-1.016)*7.528);
   float haze=exp(-abs(drift-1.05)*1.637);
   float glint=exp(-abs(p.y)*44.)*exp(-.716*abs(p.x));
   vec2 diag=turnP(.783)*p;
   float rays=exp(-min(abs(diag.x),abs(diag.y))*63.)*exp(-.823*r);
   float energy=exp(-max(age,0.)*2.787);
   vec3 gas=mix(iris,pink,smoothstep(.192,.777,field));
   vec3 c=gas*(haze*.511+lens*.631)*(.27+knot*1.157);
   c+=frost*exp(-abs(drift-1.04)*54.)*knot;
   c+=gas*pow(knot,4.)*haze*(1.23+1.9*hit);
   c+=(glint+.479*rays)*(frost+violet)*(.619+1.513*hit);
   float fade=(1.-smoothstep(2.18,3.84,r))*energy;
   gl_FragColor=vec4(c,fade);
   #include <colorspace_fragment>
 }
`

// One instanced strip represents a twisted filament, electric discharge,
// release ring or impact wave. Extrusion happens after transforming the
// tangent to eye space; the ribbon has volume from any camera direction.
const stripV=glsl+`
 attribute vec4 seedP;
 varying vec3 beam;
 varying vec2 sideP;
 float scramble(float a){
   a=fract(a*.1031);
   a*=a+33.33;
   return fract(a*(a+a));
 }
 float flicker(float x,float t){
   vec2 f=fract(vec2(x,t));
   vec2 i=floor(vec2(x,t));
   float k=i.x+i.y*71.11;
   float a=mix(scramble(k),scramble(k+1.),f.x);
   float b=mix(scramble(k+71.11),scramble(k+72.11),f.x);
   return mix(a,b,f.y*f.y*(3.-2.*f.y))-.5;
 }
 vec3 pathP(float x,float a,float b,float c,float cls){
   if(cls<.5){
     float len=min(travel,unit*(5.711+b*5.156));
     float behind=x*len;
     float phi=a+sec*(b<.4?6.43:-4.13)+behind*(1.17+.71*c)+.239*sin(6.*x+sec*9.);
     float ring=unit*(1.23+.564*c)*(.56+.409*sin(1.02+x*4.11+2.7*b));
     ring*=.59+.731*smoothstep(0.,.632,travel);
     ring+=unit*.149*sin(behind*3.+a*8.-sec*6.);
     return vec3(vec2(cos(phi),sin(phi))*ring,travel-behind);
   }
   if(cls<1.5){
     float jitter=flicker(x*9.31+a*20.,sec*17.41)+.381*flicker(x*38.15+a*11.,sec*28.13);
     float fold=flicker(x*13.+c*37.,sec*21.17);
     float arc=a+(.7+1.36*b)*x+(c<.5?-.84:.723)*sec+.29*fold;
     float r=radius*(.855+.391*c+(.327+.411*b)*sin(x*3.14159)+.43*jitter);
     return vec3(vec2(cos(arc),sin(arc))*r,travel+radius*(.626*cos(x*4.+a)-.519+.41*fold));
   }
   // The cone at launch, the larger wave at impact, then two expanding
   // concentric ripples. Each wave has a different cant and angular speed.
   float wave=cls<2.5?sec:age;
   float speed=cls<2.5?.607:.962;
   float k=satP((wave-b)/speed);
   float phi=x*6.283185307+a+sec*(c<.5?.431:-.75);
   vec2 dir=vec2(cos(phi),sin(phi));
   float dents=.024*cos(9.*phi+7.*sec)+.019*sin(17.*phi-sec*5.)+.012*sin(42.*phi+3.*sec);
   float r=(1.-pow(1.-k,2.34))+.061;
   r*=(cls<2.5?2.01+c*1.543:4.45+4.3*c)*unit;
   vec3 pt=vec3(dir*r*(1.+dents),0.);
   pt.xz=turnP((c-.43)*1.064)*pt.xz;
   pt.yz=turnP((.49-c)*1.427)*pt.yz;
   pt.z+=cls<2.5?min(reach,unit*(.611+k*3.839)):reach;
   return pt;
 }
 void main(){
   float x=position.x,cls=seedP.x,a=seedP.y,b=seedP.z,c=seedP.w;
   float alpha=1.,w=.083;
   float colorway=c;
   if(cls<.5){
     float band=sin(3.14159265*x);
     alpha=(.542+.352*sin(a+17.*x-sec*8.4))*max(0.,band);
     alpha*=smoothstep(.07,.727,travel)*(1.-smoothstep(-.02,.387,age));
     w=(.047+.154*b)*(.551+.44*band);
   }else if(cls<1.5){
     alpha=smoothstep(0.,.29,x)*(1.-smoothstep(.624,1.,x));
     alpha*=.193+.843*pow(.5+.5*sin(17.19*sec+b*98.14),2.);
     alpha*=1.-smoothstep(.248,.931,age);
     w=(.048+.108*c)*(1.+.39*hit);
   }else{
     float k=(cls<2.5?sec:age)-b;
     float life=cls<2.5?.607:.962;
     float f=.5+.5*sin(x*12.56637+a-sec*4.63);
     alpha=smoothstep(0.,.051,k)*(1.-smoothstep(.127,life,k))*(.27+.984*f);
     w=(.069+.108*f+.11*hit);
   }
   vec3 p=pathP(x,a,b,c,cls);
   vec3 tangent=pathP(x+.0031,a,b,c,cls)-pathP(x-.0031,a,b,c,cls);
   vec4 v=modelViewMatrix*vec4(p,1.);
   vec3 d=mat3(modelViewMatrix)*tangent;
   vec2 n=vec2(-d.y,d.x);
   n*=inversesqrt(max(dot(n,n),1.e-10));
   v.xy+=n*position.y*w*unit;
   beam=mix(iris,pink,colorway);
   sideP=vec2(position.y,alpha);
   gl_Position=projectionMatrix*v;
 }
`
const stripF=glsl+`
 varying vec3 beam;
 varying vec2 sideP;
 void main(){
  float strip=abs(sideP.x);
  float core=1.-smoothstep(.009,.157+fwidth(sideP.x)*.19,strip);
  vec3 c=mix(violet,beam,.731)*(.551*exp(-4.05*strip)+.631*core);
  c+=core*frost*1.57;
  gl_FragColor=vec4(c,sideP.y*(1.-strip*strip));
  #include <colorspace_fragment>
 }
`

const particleV=glsl+`
 attribute vec4 seedP;
 varying vec2 texP;
 varying vec4 inkP;
 void main(){
   float a=seedP.x,b=seedP.y,c=seedP.z,f=seedP.w;
   bool blast=f>.435;
   float born=blast?.93+.153*c*c:.899*c;
   float life=blast?.641+1.032*b:.431+.411*b;
   float k=satP((sec-born)/life);
   float drag=1.-pow(1.-k,3.);
   float stretch=(blast?2.927+4.71*b:1.376+1.835*b)*unit;
   float radiusP=(blast?.374:.821)*unit+stretch*drag;
   vec3 axis=vec3(cos(a),sin(a),.917*sin(f*671.52));
   vec3 p=radiusP*axis;
   p.z+=blast?reach:reach*born/.93;
   vec3 down=vec3(0.,1.,0.)*mat3(modelMatrix);
   p-=down*(2.147+2.34*c)*k*k*unit;
   vec3 tangent=axis*stretch*3.*(1.-k)*(1.-k)-down*unit*(4.294+4.68*c)*k;
   vec3 vel=mat3(modelViewMatrix)*tangent;
   vec2 n=vel.xy*inversesqrt(max(dot(vel.xy,vel.xy),1.e-8));
   vec4 mv=modelViewMatrix*vec4(p,1.);
   float w=(.027+.059*c*c)*unit;
   float stride=(.042+.054*f)*length(vel.xy)*(.423+.839*c*c)+w;
   mv.xy+=n*position.x*stride+vec2(-n.y,n.x)*position.y*w;
   texP=position.xy;
   inkP=vec4(mix(iris,pink,fract(a*31.4)),smoothstep(.0,.03,k)*(1.-smoothstep(.27,1.,k)));
   gl_Position=projectionMatrix*mv;
 }
`
const particleF=glsl+`
 varying vec2 texP;
 varying vec4 inkP;
 void main(){
   float l=abs(texP.x)*.66+abs(texP.y);
   float flare=1.-smoothstep(.01,.83,l);
   vec3 c=inkP.rgb*.954+frost*smoothstep(.53,.87,flare)*1.76;
   gl_FragColor=vec4(c,inkP.a*flare);
   #include <colorspace_fragment>
 }
`

function batch(rows,segments){
 const mesh=new T.InstancedBufferGeometry(),index=[],pos=[]
 for(let k=0;k<=segments;k++){
   const x=segments===1?k*2-1:k/segments
   pos.push(x,-1,0,x,1,0)
   if(k>0){const a=2*k;index.push(a-2,a-1,a,a,a-1,a+1)}
 }
 mesh.setIndex(index)
 mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 mesh.setAttribute('seedP',new T.InstancedBufferAttribute(new Float32Array(rows),4))
 mesh.instanceCount=rows.length/4
 return mesh
}

export function purpleFlight(root){
 const group=new T.Group()
 group.name='虚式 茈 / flight'
 root.add(group)
 const uniforms={curls:{value:cosmicNoise()}}
 for(const name of ['sec','age','reach','travel','radius','unit','hit','thrift'])uniforms[name]={value:0}
 function layer(geometry,vertexShader,fragmentShader,order=0){
   const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
    transparent:!!order,depthWrite:!order,depthTest:true,
    side:order?T.DoubleSide:T.FrontSide,
    blending:order?T.AdditiveBlending:T.NormalBlending})
   material.forceSinglePass=true
   const m=new T.Mesh(geometry,material)
   m.frustumCulled=false;m.renderOrder=order;group.add(m)
   return m
 }
 let seed=7439211
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const rows=[],sparks=[]
 for(let i=0;i<40;i++){
   const cls=i%4
   if(cls===2&&i>13||cls===3&&i>19)continue
   rows.push(cls,6.283185*random(),cls<2?random():.013*i,random())
 }
 for(let i=0;i<492;i++)sparks.push(6.283185*random(),random(),random(),random())
 const body=layer(new T.IcosahedronGeometry(1,17),coreV,coreF)
 const aura=layer(new T.PlaneGeometry(2,2),haloV,haloF,17)
 const ion=layer(batch(rows,100),stripV,stripF,18)
 const sparksMesh=layer(batch(sparks,1),particleV,particleF,19)
 const forward=new T.Vector3(0,0,1),direction=new T.Vector3()
 const ease=T.MathUtils.smoothstep
 group.visible=false
 return function update(s,start,dest,cheap){
   group.visible=s>=0&&s<2.76
   if(!group.visible)return
   direction.subVectors(dest,start)
   const len=direction.length(),age=s-.93
   const hit=ease(age,-.025,.139)
   const travel=len*Math.min(1,s/.93)
   const scale=.109+.891*ease(len,0,6.1)
   const radius=scale*(.393+.911*ease(s,0,.398)+1.986*hit+.036*Math.sin(27.*s))*(1.-.49*ease(age,.289,.969))
   group.position.copy(start)
   if(len>.0001)group.quaternion.setFromUnitVectors(forward,direction.multiplyScalar(1/len))
   else group.quaternion.identity()
   uniforms.sec.value=s
   uniforms.age.value=age
   uniforms.travel.value=travel
   uniforms.unit.value=scale
   uniforms.reach.value=len
   uniforms.radius.value=radius
   uniforms.hit.value=hit
   uniforms.thrift.value=cheap?1:0
   body.position.z=travel
   body.scale.setScalar(radius)
   body.visible=age<.928
   aura.visible=age<1.67
   ion.visible=age<1.223
   ion.geometry.instanceCount=cheap?18:rows.length/4
   sparksMesh.geometry.instanceCount=cheap?189:sparks.length/4
 }
}

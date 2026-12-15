import * as T from 'three'
import {universeV,skyCode} from './cosmos.js'
const code=skyCode+`
uniform float kind;
uniform vec2 latch;
vec3 stillness(vec2 p,float t){
 vec2 q=p;
 q.x+=.28*t;
 float b=turbulence(q*1.46+fields(q*.94)*1.487);
 float n=turbulence(q*4.381+b*.32);
 vec3 sky=vec3(.011,.022,.044)+vec3(.023,.117,.263)*b*sq(n);
 sky+=vec3(.024,.13,.186)*smoothstep(.39,.75,b-.216*p.y)*.51;
 sky+=vec3(.09,.24,.465)*exp(-length(p)*1.77);
 return sky;
}
vec3 descent(vec2 p,float t){
 float r=length(p);
 float grain=turbulence(p*.496);
 vec3 sky=vec3(1.53,1.354,1.38)*(.86+grain*.46-.109*r);
 for(int i=0;i<3;i++){
   float k=float(i);
   vec2 uv=p*(3.45+k*1.44)+vec2(.61,.92)*t*(1.+k*.15);
   vec2 id=floor(uv);
   vec2 rnd=dots(id+61.142*k);
   vec2 b=wheel(2.8*rnd.x+1.34*t)*(fract(uv)-.52+.49*(rnd-.5));
   float a=length(b*vec2(8.,1.));
   sky=mix(sky,vec3(.504,.384,.18),(1.-smoothstep(.06,.166,a))*step(.899,rnd.y)*.76);
 }
 return mix(sky,vec3(.057,.002,.004),smoothstep(1.157,2.21,t));
}
vec3 horizon(vec2 p,float t){
 vec2 q=wheel(t*.173)*p;
 float r=length(q);
 float fog=turbulence(q*.971+t*.26);
 float clouds=turbulence(q*1.19+fields(q*.872+t*.12)*1.227-vec2(.427*t,.086*t));
 float tide=pow(sat(.5+.49*sin(12.14*r+fog*1.55+3.43*t)),2.);
 vec3 space=vec3(.004,.001,.023)+vec3(.044,.004,.142)*fog;
 space+=vec3(.147,.037,.324)*(tide*.776+clouds*clouds*1.16);
 space+=vec3(.684,.209,.951)*smoothstep(.549,.922,clouds)*(.314+.934*tide);
 space+=vec3(.86,.418,.997)*starField(q*47.,.948)*1.14;
 return space;
}
`
// Each circle follows the projected contact point on the moving hand.
// Keep the noise samples in Cartesian space across the polar seam.
const front=code+`
float lineRay(vec2 v,float size){
 return exp(-abs(v.y)*size)/(1.+4.12*abs(v.x));
}
float shine(vec2 p,float a,float power){
 vec2 u=wheel(a)*p;
 return lineRay(u,power)+lineRay(u.yx,power);
}
vec4 violet(vec2 p,float t){
 float r=length(p);
 vec2 spoke=p/max(r,.001);
 float noise=flake(spoke*2.16+.27*t);
 float beat=.53+.47*cos(t*13.);
 float energize=1.-smoothstep(3.791,4.214,t);
 float snap=smoothstep(4.278,4.468,t);
 vec3 col=vec3(0.);
 float v=r+(.5-noise)*.016;
 for(int j=0;j<3;j++){
  float f=fract((float(j)+t*1.425)/3.);
  float radius=1.79*(1.-f);
  float d=abs(v-radius);
  float brush=pow(.45+.756*noise,4.)*(.23+1.16*flake(spoke*11.26-.39*t));
  float k=smoothstep(0.,.14,f)*(1.-smoothstep(.931,1.,f));
  col+=vec3(.487,.142,1.12)*k*.244*exp(-d*12.);
  col+=vec3(1.268,.611,1.558)*brush*k*(exp(-d*141.)+.41*exp(-d*42.));
 }
 col*=.324+.966*smoothstep(.092,1.112,t);
 float inner=exp(-r*(9.+2.*cos(t*9.)));
 col+=vec3(.158,.181,1.42)*exp(-6.34*r);
 col+=vec3(3.97,3.31,5.788)*inner;
 col+=vec3(2.4,.753,1.59)*(shine(p,.015,91.)+.74*shine(p,.813+.06*t,117.))*(.5+beat);
 col+=vec3(.61,.79,1.73)*exp(-abs(p.y)*93.)*(.52+.42*beat)*exp(-.72*r);
 col+=vec3(1.63,1.837,2.)*(1.-smoothstep(.059,.112+beat*.027,r));
 col*=energize;
 float near=exp(-abs(t-4.214)*9.);
 vec2 dust=wheel(-.41*t)*p/(.54+smoothstep(3.95,4.52,t));
 col+=vec3(1.147,.371,1.874)*starField(dust*34.,.832)*exp(-2.913*r)*near*7.42;
 col+=vec3(2.73,1.067,3.916)*snap*(exp(-1.61*r)+.31+shine(p,t*.211,8.));
 col+=vec3(1.964,1.801,1.892)*smoothstep(4.45,4.66,t);
 return vec4(col,1.);
}
vec4 scarlet(vec2 p,float t){
 float r=length(p),k=smoothstep(1.02,1.528,t);
 vec3 col=vec3(0.);
 for(int j=0;j<4;j++){
   float fi=float(j);
   vec2 v=wheel(.15+fi*.89+.27*sin(t*4.14+fi))*p;
   float ink=lineRay(v,79.+67.*fi);
   col+=vec3(.84,.008,.007)*ink*3.138*smoothstep(1.15+fi*.224,1.341+fi*.235,t);
   col+=vec3(.369,.001,.001)*exp(-abs(v.y)*21.)*k;
 }
 float d=abs(r-1.462*(1.-smoothstep(1.392,2.25,t)));
 col+=vec3(1.641,.007,.012)*exp(-d*24.)*k;
 col+=vec3(1.119,.003,.001)*(.742*exp(-r*8.)+.065*(1.-smoothstep(.19,.93,r)));
 col+=vec3(3.81,1.719,1.746)*(1.-smoothstep(.025,.081,r))*smoothstep(1.637,2.12,t);
 float spike=smoothstep(2.463,2.676,t);
 col+=vec3(3.46,.576,.397)*spike*(.983+shine(p,t*.5,23.)+exp(-r*2.));
 return vec4(col*k,1.);
}
vec4 azure(vec2 p,float t){
 float r=max(.0008,length(p));
 vec2 v=p/r;
 float a=atan(p.y,p.x);
 float swell=smoothstep(.073,1.137,t),pull=smoothstep(2.974,3.56,t);
 float scale=.248+.119*swell-.167*pull;
 float energy=turbulence(wheel(-.61*t)*p*3.16+vec2(.314*t,-.347*t)+.46*fields(p*2.61));
 float field=flake(v*1.72+t*.64)+.317*energy;
 float b=r/scale+.812*(.57-field)+1.41*(.541-energy);
 vec3 col=vec3(.005,.153,1.12)*1.276*exp(-max(0.,b-.842)*1.76);
 col+=vec3(.015,.61,1.391)*(1.-smoothstep(.544,1.01,b));
 col+=vec3(2.586,2.162,2.183)*(1.-smoothstep(.093,.718,b));
 col+=vec3(.186,1.371,1.97)*exp(-abs(b-.922)*21.)*field;
 col+=vec3(.102,.346,1.31)*(shine(p,.86+t*.26,73.)+.61*shine(p,-.17,62.))*.76;
 // Ribbons and tufts rotate inwards at different speeds.
 for(int i=0;i<5;i++){
   float j=float(i);
   vec2 q=wheel(.916*j+1.093*t)*p;
   float d=length(q*vec2(.636,1.))+energy*.082;
   float u=fract((j+2.813*t)/5.);
   float wave=abs(d-2.32*(1.-u));
   float width=.007+.047*sq(.5+.5*cos(a*2.+t*2.+j));
   float m=smoothstep(.16,.727,flake(q*1.16+.23*t))*smoothstep(.164,.89,u);
   col+=vec3(.451,1.063,1.766)*(1.-smoothstep(width*.48,width+.006,wave))*m;
 }
 col+=vec3(.294,1.051,2.126)*starField(p*(32.+16.*fract(.7*t)),.884)*exp(-.621*r)*2.;
 col*=.117+1.006*swell;
 col+=vec3(.337,1.597,2.06)*smoothstep(3.584,3.779,t);
 return vec4(col,1.);
}
void main(){
 vec2 p=(coord-latch)*vec2(aspect,1.);
 gl_FragColor=kind<.5?azure(p,seconds):kind<1.5?scarlet(p,seconds):violet(p,seconds);
 #include <colorspace_fragment>
}
`
export function reversal(root,u){
 function mount(shader,order,front){
   const mat=new T.ShaderMaterial({uniforms:u,vertexShader:universeV,fragmentShader:shader,transparent:front,depthTest:false,depthWrite:false,blending:front?T.AdditiveBlending:T.NoBlending})
   const mesh=new T.Mesh(new T.PlaneGeometry(2,2),mat)
   mesh.frustumCulled=false;mesh.renderOrder=order;root.add(mesh)
 }
 mount(code+`
 void main(){
   vec2 p=coord*vec2(aspect,1.);
   vec3 c=kind<.5?stillness(p,seconds):kind<1.5?descent(p,seconds):horizon(p,seconds);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`,-128,false)
 mount(front,122,true)
}

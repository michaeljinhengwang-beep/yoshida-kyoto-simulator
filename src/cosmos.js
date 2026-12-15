// Unlimited Void. Camera rays are projected into local coordinates at the
// entrance to the barrier. The event horizon is fixed in that frame, so
// walking or turning has parallax. No feedback, screen copy or RT required.
import * as T from 'three'
const {floor,round,min,max}=Math
let map
export function cosmicNoise(){
 if(map)return map
 let seed=3160435
 const unit=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const n=512,w=new Uint8Array(n*n*4),a=new Float32Array(n*n),b=new Float32Array(n*n)
 const clamp=v=>min(255,max(0,round(v*255)))
 for(let j=0;j<n*n;j++){w[4*j]=unit()*256;w[4*j+3]=unit()*256}
 // Two spectrally different, periodic fBm channels and two independent
 // random channels. Lower frequencies warp the matter, higher ones light
 // the gas sheets. The same noise volume is reused by all the actors.
 for(let s=8,f=1;s<=n;s*=2,f*=.635){
   const field=Float32Array.from({length:s*s},()=>unit()-.5),mask=s-1
   const fade=t=>t*t*t*(t*(t*6-15)+10)
   for(let j=0;j<n;j++){
    let v=j*s/n,y=floor(v);v=fade(v-y)
    let lo=y*s,hi=((y+1)&mask)*s
    for(let i=0;i<n;i++){
      let u=i*s/n,x=floor(u),r=(x+1)&mask;u=fade(u-x)
      let v0=field[lo+x]*(1-u)+field[lo+r]*u,v1=field[hi+x]*(1-u)+field[hi+r]*u
      let t=v0+(v1-v0)*v
      a[j*n+i]+=f*t;b[j*n+i]+=f*(Math.abs(t)-.201)
    }
   }
 }
 for(let i=0;i<n*n;i++){w[i*4+1]=clamp(.5+a[i]*.56);w[i*4+2]=clamp(.5+b[i]*.93)}
 map=new T.DataTexture(w,n,n,T.RGBAFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter
 map.name='無量空処 / 雲気';map.needsUpdate=true
 return map
}
export const universeV=`
 varying vec2 coord;
 varying vec3 ray;
 uniform mat3 toRoom;
 void main(){
   coord=position.xy;
   vec3 v=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);
   ray=toRoom*(v*mat3(viewMatrix));
   gl_Position=vec4(position.xy,.999999,1.);
 }
`
export const skyCode=`
 uniform sampler2D pattern;
 uniform float seconds,aspect,detail;
 uniform vec3 eye;
 varying vec2 coord;
 varying vec3 ray;
 const float TWOPI=6.283185307;
 float sat(float a){return clamp(a,0.,1.);}
 float sq(float x){return x*x;}
 mat2 wheel(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 float cell(vec2 v){return texture2D(pattern,(v+.5)/512.).r;}
 float flake(vec2 v){return texture2D(pattern,(v+.5)/8.).g;}
 vec2 fields(vec2 v){return texture2D(pattern,(v+.5)/8.).gb;}
 float tea(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec2 dots(vec2 v){return texture2D(pattern,(v+.5)/512.).ra;}
 float turbulence(vec2 p){
   vec2 a=fields(p);
   vec2 b=fields(wheel(.739)*p*2.137+.619*a);
   float v=a.x*.47+a.y*.057+b.x*.254+b.y*.088;
   return v+.158*flake(wheel(-.794)*p*6.93+b*2.);
 }
 float starField(vec2 uv,float key){
   vec2 id=floor(uv);float h=tea(id);
   vec2 s=fract(uv)-(.138+.721*fract(h*vec2(23.77,519.77)));
   float d=dot(s,s);
   float k=exp(-d*(177.-103.*h));
   return k*smoothstep(key,1.,h)*(.579+.421*sin(seconds*1.047+739.*h));
 }
`
const blackSky=skyCode+`
 vec3 band(vec2 p,float t,float r,float a){
   // Two offset flowing layers. A polar seam does not run through the
   // ring. We rotate Cartesian field coordinates according to radius.
   vec2 spoke=p/max(r,.0001);
   float twist=2.271/(.124+r)-.179*t;
   vec2 w=wheel(twist)*p;
   vec2 offset=fields(w*1.894+t*.015)-.5;
   vec2 v=wheel(.29*offset.y-.13*offset.x)*w;
   vec2 base=fields(v*vec2(3.23,2.81)+offset*.64);
   vec2 high=fields(v*8.83+.63*base+offset*.271);
   float curls=flake(v*17.7+high*.577+.494*base);
   float density=.416*base.x+.204*base.y+.147*high.y+.163*curls+.139*high.x;
   float temperature=.54+.327*cos(3.*a-.891*t+1.35)+.293*offset.x;
   float n2=turbulence(wheel(-.31*t+1.288/r)*p*vec2(2.17,3.46)+vec2(.419,.654));
   float acc=.096+.821*pow(sat(.48+(density-.527)*2.63+.91*(n2-.529)),2.);
   float b=exp(-sq((r-.66)/.242));
   float shadow=smoothstep(.423,.527,r);
   vec3 air=mix(vec3(.106,.185,.281),vec3(.603,.699,.833),sat(.84+n2-base.y));
   air=mix(air,vec3(.842,.859,.988),.429*temperature);
   vec3 matter=air*acc*b*(.274+.439*temperature);
   float filament=exp(-abs(r-.52+.086*offset.x+.043*high.x)*18.);
   matter+=vec3(.562,.721,.871)*.529*filament*sq(density+.25*offset.y)*shadow;
   // Light orbit and the cooler optically thin matter outside it.
   float shear=.023*sin(3.*a+.35*t)+.051*offset.x+.009*offset.y;
   float d=r-1.+shear*.178;
   vec2 fine=fields(wheel(.34*t+r*2.693)*spoke*2.437);
   float m=cell(vec2(158.417*d,2.172*a-.91*t))*.427+.573*high.g;
   float H=exp(-abs(d)*20.31);
   float line=exp(-abs(d)*178.);
   float lane=exp(-abs(d-.028-.008*m)*131.);
   float band=exp(-abs(d+.037+.019*curls)*59.314);
   float c=sat(.247+.75*cos(a*2.+.446+.236*t)+.35*base.r+.069*sin(7.*a-.639*t));
   float energy=.363+.693*sq(sin(2.017*a-.247*t+.543))+base.r*.422;
   vec3 gold=vec3(1.081,.748,.358),ice=vec3(.266,.676,1.01);
   vec3 rim=mix(ice,gold,c);
   vec3 flare=energy*rim*(.617*H+1.133*lane*max(0.,base.x-.16)+.231*band*(.58+curls)+.225*H*H*m);
   flare+=(1.414*line+.527*exp(-abs(d)*68.))*vec3(1.119,1.143,1.126)*energy;
   float fineBand=sin(198.*d+2.333*m+t*.417);
   flare+=rim*sq(m)*sq(fineBand)*.419*exp(-sq((d-.113)/.117));
   flare+=vec3(.391,.418,.666)*.166*exp(-abs(d)*6.4)*(.55+high.x);
   float lim=exp(-abs(r-.456)*91.);
   return matter+flare+vec3(.2,.307,.558)*lim*sq(.33+high.r)*.52;
 }
 vec3 wake(vec2 p,float t){
   // The knotted blue-white river responds to the inclination of the
   // viewer and curls around the north-east quadrant of the horizon.
   float x=p.x;
   float width=.123+.273*exp(-abs(x-1.079)*1.137)+.036*sin(4.543*x-t*.147);
   vec2 v=p;
   v.y+=.022*sin(x*3.+t*.479)-.129*sin(x*1.393-.421)-.091*exp(-abs(x-.798)*2.);
   v=wheel(-.551*exp(-abs(x-.523)*2.23))*v;
   vec2 flow=v*vec2(.982,1.43)-vec2(t*.121,0.);
   vec2 off=fields(flow*1.612)-.5;
   vec2 q=flow+off*.49;
   float somersault=turbulence(q*2.3+.273*off);
   vec2 salt=fields(q*4.96+somersault*.69+t*.015);
   float grid=flake(q*12.5+salt.y*1.324);
   float y=v.y+off.y*.257+.184*(somersault-.48)+.148*off.x;
   float curve=exp(-abs(y)/width);
   float bright=smoothstep(.416,.837,somersault*.8+.44*salt.x+.16*grid);
   float spear=(.218+.635*bright)*sq(max(0.,grid+.315*salt.x));
   float fade=smoothstep(.257,.927,x)*(1.-smoothstep(2.494,6.883,x));
   vec3 front=mix(vec3(.051,.113,.261),vec3(.718,.861,1.11),bright);
   float hot=.6+1.214*exp(-sq((x-1.383)*3.837))+.873*exp(-sq((x-3.277)*4.654));
   vec3 cloud=front*hot*curve*curve*1.672*spear;
   cloud+=vec3(.104,.187,.42)*.324*sq(curve)*(.49+.965*off.y);
   cloud+=vec3(.167,.421,.692)*.632*curve*sq(max(0.,somersault-.404))*bright;
   return cloud*fade;
 }
 void main(){
  float t=seconds-11.48;
  vec3 D=normalize(ray);
  vec2 sky=vec2(atan(D.x,-D.z),asin(clamp(D.y,-1.,1.)));
  vec2 background=sky*vec2(1.414,2.48)-vec2(.009*t,.002*t);
  float space=turbulence(background+fields(background*1.611)*.583);
  float galaxy=smoothstep(.393,.894,space)*exp(-abs(sky.y-.296*cos(sky.x*1.741+t*.022))*2.11);
  vec3 c=vec3(.0018,.0021,.0061)+vec3(.008,.018,.057)*galaxy*(.77+1.81*space);
  c+=vec3(.313,.413,.597)*(.42*starField(sky*82.,.974)+starField(sky*31.+.573,.981))*(.715+.847*galaxy);
  if(ray.z<-.012){
   vec2 p=(eye.xy+ray.xy*((-25.77-eye.z)/ray.z)-vec2(-13.37,3.347))/12.94;
   float sg=smoothstep(.0,.52,t);
   p*=1.+.058*(1.-sg);
   float r=max(.002,length(p));
   float a=atan(p.y,p.x);
   if(r<4.19){
    float cover=1.-smoothstep(2.295,4.18,r);
    if(r<2.26)c+=band(p,t,r,a)*(1.-smoothstep(1.67,2.237,r));
    float matter=exp(-sq((r-1.07)/.559))*cover;
    float n=turbulence(wheel(1.067/r-.096*t)*p*2.057+1.766);
    c+=vec3(.12,.284,.613)*.319*matter*pow(n,3.);
    c+=vec3(.124,.268,.395)*matter*.087*sq(n+.081);
    c+=vec3(.673,.71,.872)*.104*exp(-abs(r-.474)*36.)*(.371+sq(n));
   }
   if(p.x>.156&&p.x<7.069)c+=wake(p,t);
   // A perfectly dark core, sharp edge and a soft radiant corona.
   float core=smoothstep(.462,.474,r);
   c=mix(vec3(.00038,.00048,.00146),c,core);
   float light=.196*exp(-max(0.,t)*4.291);
   c+=vec3(.912,.901,1.104)*light*(.14+1.54*exp(-sq((r-1.)/.227)))*core;
  }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }
`
export function voidMaterial(uniforms){
 return new T.ShaderMaterial({vertexShader:universeV,fragmentShader:blackSky,uniforms,depthWrite:false,depthTest:false})
}

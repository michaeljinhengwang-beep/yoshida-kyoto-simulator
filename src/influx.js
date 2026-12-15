// Approach to the barrier. The source's enemy reaction is replaced by a
// first-person flight through the rays and three short information cuts.
import * as T from 'three'
import {universeV,skyCode} from './cosmos.js'
const entry=skyCode+`
uniform float scaleY;
vec3 ashes(vec2 p,float t){
 vec3 D=normalize(ray);
 vec2 q=vec2(p.x*.724,1.051+p.y*.711)+vec2(.025*t,-.111*t);
 q+=D.xz*.19;
 float u=length(p*vec2(.56,.46));
 vec2 a=fields(q*2.357);
 vec2 v=q+vec2(a.x*.254,a.y*.247);
 float n=turbulence(v*2.483+a*.221);
 vec2 b=fields(v*5.117+n*.276);
 float s=.689*n+.206*b.y+.129*a.y+.048*flake(q*23.);
 float sun=(s-.503)*1.017-(p.y+.19)*.33+u*.275-.034;
 float heat=pow(sat(sun+.21),2.);
 vec3 c=mix(vec3(.0027,.002,.009),vec3(.083,.024,.031),smoothstep(-.18,.251,sun));
 c+=vec3(.67,.148,.069)*heat*(.914+1.118*b.r);
 c+=vec3(1.23,.582,.209)*sq(heat)*(.541+1.41*n);
 c+=vec3(2.17,1.496,.761)*pow(heat,3.46);
 if(t>5.24){
   // Top shot over a glowing cracked stratum. Intersections are in the
   // domain's local plane, so the fracture network stays put as we pull out.
   vec2 g=eye.xz+ray.xz*(-eye.y/min(-.016,ray.y));
   vec2 h=.435*g;
   vec2 v=fields(h*.611+19.3);
   h+=v*.338+fields(h*1.922)*.075;
   vec2 cellId=floor(h),r=fract(h);
   vec2 d=vec2(8.);
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
     vec2 tile=vec2(float(i),float(j));
     vec2 x=tile+.16+.68*dots(cellId+tile+30.)-r;
     float f=dot(x,x);
     d=vec2(min(f,d.x),min(max(f,d.x),d.y));
   }
   float rim=sqrt(d.y)-sqrt(d.x);
   float molten=.61*v.x+.29*v.y+.174*flake(h*4.27);
   float ridge=smoothstep(.483,.784,molten);
   c=vec3(.052,.012,.013)*(.32+molten);
   c+=vec3(1.337,.292,.037)*sq(ridge)*.38+vec3(1.72,.496,.08)*ridge*exp(-rim*13.);
   c+=vec3(2.07,1.343,.737)*exp(-rim*(37.-19.*ridge))*(.354+1.27*ridge);
   c+=vec3(.842,.173,.063)*exp(-length(g)*.626);
 }
 return c;
}
vec3 stream(vec2 p,float t){
 float ang=atan(p.y,p.x);
 float r=max(.001,length(p));
 float s=log(r);
 float zoom=t*2.757;
 float speed=abs(p.x)+abs(p.y);
 float front=smoothstep(.01,.27,r);
 vec2 q=vec2(ang*.159155+.5,s-zoom);
 vec2 u=vec2(q.x*8.,q.y*.261);
 float sLab=flake(vec2(u.x,u.y)+7.);
 float uneven=flake(vec2(11.*u.x,.41*u.y));
 vec3 c=mix(vec3(.0004,.0006,.002),vec3(.022,.001,.012),sLab);
 c+=vec3(.071,.003,.083)*sq(sLab)*uneven;
 // Rapidly travelling dispersive bands. Their thin bright cores are
 // integrated in angular space, even at the focus of the tunnel.
 for(int i=0;i<4;i++){
   float fi=float(i);
   float steps=73.+fi*107.;
   float a=steps*q.x+.283*fi*t+.131*fi;
   vec2 rnd=dots(vec2(mod(floor(a),steps),fi*157.+73.));
   float depth=fract(rnd.x*4.744-(s-zoom*(.62+.10*fi))*(.131+.226*rnd.y));
   float beam=smoothstep(.023,.313,depth)*(1.-smoothstep(.616,.974,depth));
   float strength=sq(smoothstep(.565,.997,rnd.x))*(.062+1.413*beam);
   float across=abs(fract(a)-.5);
   float aa=clamp(steps*.31831/(max(360.,scaleY)*r),.0001,.482);
   float w=.005+.021*sq(rnd.y)+.084*beam*rnd.y;
   float line=(1.-smoothstep(w-.42*aa,w+.521*aa,across))*min(1.,1.83*w/aa);
   vec3 ink=mix(vec3(1.116,.007,.081),vec3(.337,.049,1.148),rnd.y);
   ink=mix(ink,vec3(1.346,.692,1.188),.901*sq(beam)*smoothstep(.849,.979,rnd.x));
   c+=ink*(1.967*line+.353*exp(-19.*across))*strength;
 }
 // Dust ribbons stretch away from the vanishing point. Wrap by
 // tracing circles in noise space to keep the angular seam clean.
 vec2 filament=wheel(.113*zoom)*(p/r)*(1.63+.058*q.y)+vec2(.467*q.y,.024*t);
 float web=turbulence(filament*2.6+fields(filament*1.483)*.58);
 float curl=flake(filament*12.184+web*.517);
 float island=smoothstep(.674,.831,web*.819+curl*.28);
 float cloud=smoothstep(.386,.788,flake(filament*2.29-.617*web));
 c+=vec3(.263,.111,.31)*pow(web,5.)+vec3(1.894,1.16,2.43)*island*(.26+curl)*cloud;
 c+=vec3(.528,.233,.613)*starField(filament*21.11,.836)*(.126+web);
 c+=vec3(.323,.011,.088)*exp(-abs(.131-r)*24.)*sq(sLab);
 return c*(.064+.936*front)*(.59+.629*smoothstep(.0,.763,speed));
}
vec3 mirrored(vec2 p,float t){
 p=wheel(.061*t)*p;
 float a=atan(p.y,p.x),r=length(p);
 p.x=abs(p.x);
 p.y=.621*p.y+.09*cos(3.4*t)-.116;
 p*=.714+(.544-sat((t-8.74)*2.))*.39;
 vec2 u=fields(p*4.+2.212);
 float veins=0.,frond=0.;
 for(int i=0;i<6;i++){
   vec2 w=p;
   float g=abs(w.y-.373*w.x-.368*w.x*w.x+.073*(u.x-.58));
   float b=exp(-g*(64.-float(i)*7.397))*(1.-smoothstep(.28,.911,w.x));
   veins+=b*(1.-float(i)*.127);
   frond+=turbulence(w*8.513)*exp(-g*4.86)*.277;
   p=abs(wheel(-.946+.11*cos(3.*t))*(p-vec2(.419,.063)))*1.344;
 }
 float wh=sat(.892*veins+.604*frond*frond);
 float m=turbulence(vec2(abs(coord.x),coord.y)*4.91+.53*frond);
 wh*=.361+.824*m;
 vec3 ink=vec3(.004,.003,.009)+vec3(.864,.841,.883)*wh*(.56+.47*u.r);
 return ink+.248*sq(wh)*sq(cos(6.*a))*exp(-r*4.3);
}
vec3 lattice(vec2 p,float t){
 float u=sat((t-9.237)/.647);
 p*=1.23-.497*u;
 float r=length(p),a=atan(p.y,p.x);
 float b=0.;
 for(int j=0;j<28;j++){
  float k=float(j)*.11219974;
  vec2 q=wheel(k+t*.712)*p;
  vec2 z=q/vec2(.812+.041*sin(k*12.+t*7.),.176+.147*sin(k*5.611+t*4.));
  float d=abs((dot(z,z)-1.)/(2.459+7.91*abs(z.y)));
  float pulse=.447+.521*cos(k*11.591+t*6.331+a);
  b+=(.681+.26*pulse)*(.092*exp(-26.*d)+.386*exp(-307.*d));
 }
 float knot=exp(-r*4.731)*(.835+.476*sq(sin(25.*a-r*4.4+t*6.2)));
 vec3 c=vec3(.018,.437,.592)*b+vec3(.291,1.148,1.163)*knot;
 c+=vec3(1.103,1.681,1.694)*exp(-abs(r-.059)*78.);
 return vec3(.002,.004,.007)+c*smoothstep(.026,.051,r);
}
void main(){
 vec2 p=coord*vec2(aspect,1.);
 float t=seconds;
 vec3 c;
 if(t<6.17){
   c=ashes(p,t);
 }else if(t<6.915){
   vec2 v=p-vec2(-.417,.227);
   float u=smoothstep(6.581,6.958,t);
   float r=length(v)+(.5-turbulence(v*2.12))*u*.39;
   float edge=(r-3.26*u);
   c=mix(vec3(.001,.001,.004),vec3(1.102,.97,1.087),smoothstep(-.032,.031,edge));
 }else if(t<8.74){
   float u=(t-6.915)/1.825;
   vec2 vanish=vec2(-.45-2.72*sin(u*3.14159)+1.329*u,.247-.46*u);
   c=stream(wheel(-.198*sin(4.*u))*p-vanish,t);
 }else if(t<9.24){
   c=mirrored(p,t);
 }else if(t<9.88){
   c=lattice(p,t);
 }else if(t<10.57){
   vec2 q=p*(1.27-.581*(t-9.9));
   float haze=turbulence(q*2.09-vec2(0.,t*.396));
   c=vec3(.001,.003,.009)+vec3(.053,.172,.229)*pow(haze,4.);
   c+=vec3(.257,.356,.36)*(.45*starField(q*38.,.903)+.29*starField(q*101.,.962));
 }else{
   float u=smoothstep(10.534,11.521,t);
   vec2 v=mix(vec2(-1.431,.28),vec2(-.721,.093),u);
   c=stream((p-v)*(1.63-1.537*u),2.*t);
   c+=vec3(1.,.42,.65)*sq(u)*exp(-2.49*length(p-v));
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
`
export function approach(uniforms){
 return new T.ShaderMaterial({vertexShader:universeV,fragmentShader:entry,uniforms,depthWrite:false,depthTest:false})
}

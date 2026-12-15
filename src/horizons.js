// View-space horizon visibility. Based on the analytical cosine integral
// of Jiménez et al. 2016 and XeGTAO's normal-relative distance falloff.
// Reconstruct the nearest plane from the resolved depth. All filtering
// is spatial and deterministic. No history, reprojection or frame jitter.
export const depthRead=`
uniform sampler2D zBuffer;
uniform vec2 invSize,depthParams,viewExtent;
float linearZ(float d){
 return depthParams.x/(1.-d*depthParams.y);
}
vec3 eyeAt(vec2 uv,float z){
 return vec3((uv*2.-1.)*viewExtent,-1.)*z;
}
vec3 surface(vec2 uv){
 return eyeAt(uv,linearZ(textureLod(zBuffer,uv,0.).r));
}
`
export const horizon=`
varying vec2 vUv;
`+depthRead+`
const float pi=3.14159265358979;
const float sides=float(DIRECTIONS);
float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
// Pick the neighbour with smaller second-order error in *device* depth
// (reciprocal Z). This matters along sloped paths and window recesses.
vec3 tangentAt(vec2 p,vec3 P,float center,vec2 delta){
 float l=texture2D(zBuffer,p-delta).r;
 float r=texture2D(zBuffer,p+delta).r;
 float a=texture2D(zBuffer,p-delta*2.).r;
 float b=texture2D(zBuffer,p+delta*2.).r;
 float L=abs((l-a)+(l-center))+.003*abs(l-center);
 float R=abs((r-b)+(r-center))+.003*abs(r-center);
 return L<R?P-eyeAt(p-delta,linearZ(l)):eyeAt(p+delta,linearZ(r))-P;
}
float searchCos(vec2 at,vec3 P,vec3 V,float baseline,float rad,float pixel){
 vec3 Q=surface(at);
 vec3 d=Q-P;
 float dist2=max(1.e-8,dot(d,d));
 float inv=inversesqrt(dist2);
 float r=dist2/(rad*rad);
 // Shorter near fine detail. Recede from a distant foreground silhouette.
 float weight=1.-smoothstep(.084,.996,r);
 float slope=(dot(d,V)-max(.00129,pixel*.216))*inv;
 return mix(baseline,clamp(slope,-1.,1.),weight);
}
// Integral of (Nx sin(t)+Nz cos(t))*sin(t) from the view direction
// to the horizon in one oriented slice.
float angularCap(vec2 h,float nx,float nz){
 vec2 s=sqrt(max(vec2(0.),1.-h*h));
 vec2 arc=acos(clamp(h,vec2(-.99999),vec2(.99999)))-h*s;
 return .5*(nx*(arc.x-arc.y)+nz*(2.-dot(h,h)));
}
void main(){
 vec2 uv=(floor(vUv/invSize)+.5)*invSize;
 float d=texture2D(zBuffer,uv).x;
 float z=linearZ(d);
 if(z>89.||z<.129){
  gl_FragColor=vec4(1.,min(z,2048.),0.,0.);return;
 }
 vec3 P=eyeAt(uv,z),V=normalize(-P);
 vec3 XX=tangentAt(uv,P,d,vec2(invSize.x,0.));
 vec3 YY=tangentAt(uv,P,d,vec2(0.,invSize.y));
 vec3 N=cross(XX,YY);
 if(dot(N,N)<1.e-18)N=V;
 else N=normalize(N);
 if(dot(N,V)<.0)N=-N;
 float nz=max(.00001,dot(N,V));
 float pixel=2.*viewExtent.y*invSize.y*z;
 float rad=mix(1.096,1.962,smoothstep(2.,32.,z));
 float walk=min(98.,rad/pixel);
 float noise=rand(gl_FragCoord.xy);
 float r=rand(gl_FragCoord.yx+236.293);
 float shaded=0.;
 float unblocked=0.;
 float theta=pi*noise/sides;
 for(int i=0;i<DIRECTIONS;i++){
   float a=theta+float(i)*(pi/sides);
   vec2 dir=vec2(cos(a),sin(a));
   vec3 side=normalize(vec3(dir,0.)-V*dot(dir,V.xy));
   float nx=dot(side,N);
   float sinTheta=nx*inversesqrt(nx*nx+nz*nz);
   vec2 base=vec2(-sinTheta,sinTheta),h=base;
   float start=fract(r+.618034*float(i));
   for(int j=0;j<STEPS;j++){
    float w=(float(j)+.263+.713*start)/float(STEPS);
    vec2 delta=dir*(1.09+walk*w*w);
    delta=floor(delta+.5)*invSize;
    h.x=max(h.x,searchCos(uv+delta,P,V,base.x,rad,pixel));
    h.y=max(h.y,searchCos(uv-delta,P,V,base.y,rad,pixel));
   }
   unblocked+=angularCap(base,nx,nz);
   shaded+=angularCap(h,nx,nz);
 }
 float obscured=1.-clamp(shaded/max(.001,unblocked),.0,1.);
 float ao=1.-min(.868,max(0.,obscured-.013)*1.17)*(1.-smoothstep(29.,89.,z));
 // Store normal via stereographic projection from the camera-facing side.
 gl_FragColor=vec4(ao,z,N.xy/(1.+max(-.81,N.z)));
}
`
export const filterAO=`
varying vec2 vUv;
uniform sampler2D raw;
uniform vec2 pixelSize,viewExtent;
vec3 getN(vec2 p){
 float r=dot(p,p);
 return vec3(2.*p,1.-r)/(1.+r);
}
void main(){
 vec4 tap=texture2D(raw,vUv);
 if(tap.g>=89.){gl_FragColor=tap;return;}
 float w=1.0,a=tap.r;
 vec3 n=getN(tap.ba);
 vec3 center=vec3(viewExtent*(vUv*2.-1.),-1.)*tap.g;
 float limit=.014+tap.g*pixelSize.y*1.91;
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
  int rr=i*i+j*j;
  if(rr==0||rr>5)continue;
  vec2 uv=vUv+vec2(float(i),float(j))*pixelSize;
  vec4 q=textureLod(raw,uv,0.);
  vec3 n2=getN(q.ba);
  float d=abs(dot(n,vec3(viewExtent*(uv*2.-1.),-1.)*q.g-center));
  float p=(1.-smoothstep(limit*.26,limit,d))*smoothstep(.44,.931,dot(n,n2));
  float weight=p/(1.+float(rr)*.519);
  w+=weight;a+=weight*q.r;
 }
 gl_FragColor=vec4(a/w,tap.g,0.,1.);
}
`

import {depthRead} from './horizons.js'
export const screenVS=`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`

// Five partially overlapping four-pixel cells. The first reduction includes
// a soft knee and a Karis weight to keep a tiny glint from dominating.
export const gatherLight=`
varying vec2 vUv;
uniform sampler2D source;
uniform vec2 stepSize;
uniform int first;
vec3 readLight(vec2 d){return min(texture2D(source,vUv+d*stepSize).rgb,vec3(16.));}
vec3 cell(vec3 a,vec3 b,vec3 c,vec3 d){return (a+b+c+d)*.25;}
vec4 stable(vec3 v,float w){
 if(first==1)w/=(1.+.53*dot(v,vec3(.2126,.7152,.0722)));
 return vec4(v*w,w);
}
void main(){
 vec3 a=readLight(vec2(-2,2)),b=readLight(vec2(0,2)),c=readLight(vec2(2,2));
 vec3 d=readLight(vec2(-2,0)),e=readLight(vec2(0,0)),f=readLight(vec2(2,0));
 vec3 g=readLight(vec2(-2,-2)),h=readLight(vec2(0,-2)),i=readLight(vec2(2,-2));
 vec3 j=readLight(vec2(-1,1)),k=readLight(vec2(1,1)),l=readLight(vec2(-1,-1)),m=readLight(vec2(1,-1));
 vec4 v=stable(cell(a,b,d,e),.125)+stable(cell(b,c,e,f),.125)+stable(cell(d,e,g,h),.125)+stable(cell(e,f,h,i),.125)+stable(cell(j,k,l,m),.5);
 vec3 col=v.rgb/max(v.w,.001);
 if(first==1){
  float peak=max(max(col.r,col.g),col.b);
  float x=clamp(peak-.646,0.,.68);
  float contribution=max(x*x/1.36,peak-.986);
  col*=contribution/max(.0001,peak);
 }
 gl_FragColor=vec4(col,1.);
}
`
export const riseLight=`
varying vec2 vUv;
uniform sampler2D source,layer;
uniform vec2 stepSize;
vec3 tap(vec2 uv){return texture2D(source,vUv+stepSize*uv).rgb;}
void main(){
 vec3 accum=tap(vec2(0.,0.))*4.;
 accum+=(tap(vec2(1,0))+tap(vec2(-1,0))+tap(vec2(0,1))+tap(vec2(0,-1)))*2.;
 accum+=tap(vec2(1,1))+tap(vec2(-1,1))+tap(vec2(1,-1))+tap(vec2(-1,-1));
 gl_FragColor=vec4(texture2D(layer,vUv).rgb+accum*(.757/16.),1.);
}
`
// Single-frame resolve. A local contrast limiter suppresses white outlines on
// roof tiles. The bloom texture is already expressed in scene-linear radiance.
export const finishFS=`
varying vec2 vUv;
uniform sampler2D photo,occlusion,soft;
uniform vec2 aoTexel;
uniform float exposure,strength,glow;
uniform int look;
`+depthRead+`
float luma(vec3 rgb){return dot(rgb,vec3(.2126,.7152,.0722));}
vec3 fetch(vec2 d){return max(texture2D(photo,vUv+d*invSize).rgb,vec3(0.));}

#ifdef HALF_AO
float nearAmbient(float z){
 vec2 frag=vUv/aoTexel-.5,base=(floor(frag)+.5)*aoTexel,f=fract(frag);
 float weight=0.,sum=0.;
 for(int i=0;i<4;i++){
  vec2 j=vec2(i%2,i/2);
  vec2 t=texture2D(occlusion,base+j*aoTexel).rg;
  vec2 k=mix(1.-f,f,j);
  float d=abs(t.g-z)/(.017+z*invSize.y*4.71);
  float w=k.x*k.y/(1.+d*d);
  sum+=t.r*w;weight+=w;
 }
 return mix(1.,sum/max(weight,.00001),smoothstep(.004,.12,weight));
}
#endif
vec3 edgeAA(vec3 c,vec3 x,vec3 y,vec3 a,vec3 b){
 float v=luma(c),l=luma(x),r=luma(y),u=luma(a),s=luma(b);
 float lo=min(v,min(min(l,r),min(u,s))),hi=max(v,max(max(l,r),max(u,s)));
 if(hi-lo<max(.016,hi*.151))return c;
 vec2 tangent=vec2(s-u,l-r);
 tangent/=max(abs(tangent.x)+abs(tangent.y),.0001);
 vec3 nearMix=(fetch(tangent*.478)+fetch(-tangent*.478))*.5;
 vec3 farMix=(fetch(tangent*1.219)+fetch(-tangent*1.219))*.5;
 vec3 smoothEdge=mix(nearMix,farMix,.291);
 return mix(c,luma(smoothEdge)<lo||luma(smoothEdge)>hi?nearMix:smoothEdge,.873);
}
vec3 sharpen(vec3 c,vec3 l,vec3 r,vec3 u,vec3 b){
 vec3 lo=min(min(l,r),min(u,b)),hi=max(max(l,r),max(u,b));
 vec3 gap=max(hi,c)-min(lo,c);
 // Prefer mid-contrast material detail over silhouettes and specular sparkles.
 float k=luma(gap)/max(.024,luma(max(hi,c)));
 float response=(1.-smoothstep(.37,.92,k))*.376+.062;
 vec3 d=(c-.25*(l+r+u+b))*response*strength;
 vec3 margin=(.156*gap+.00039)*strength;
 return max(vec3(.00002),clamp(c+d,min(lo,c)-margin,max(hi,c)+margin));
}
vec3 shoulder(vec3 c){
 // Shoulder in linear light with progressive highlight desaturation.
 float x=max(c.r,max(c.g,c.b));
 const float start=.773;
 if(x<start)return c;
 float peak=1.-.227*.227/(x+.227-start);
 float loss=1.-1./(1.+.176*(x-peak));
 return mix(c*(peak/x),vec3(peak),loss);
}
vec3 film(vec3 c){
 c=max(vec3(.0),exposure*c);
 float l=luma(c);
 vec3 balanced=c*mix(vec3(.953,.999,1.087),vec3(1.044,1.008,.965),smoothstep(.014,.418,l));
 float value=luma(balanced);
 vec3 x=mix(vec3(value),balanced,mix(.944,1.031,smoothstep(.014,.194,value)));
 if(look==1)return shoulder(c);
 if(look==2){
  // ACES-inspired fit, an option independent of the default soft shoulder.
  vec3 v=c*.91;
  return clamp(v*(2.51*v+.03)/(v*(2.43*v+.59)+.14),.0,1.);
 }
 x=(x*(1.182+.273*x)+.00197)/(1.+x*(.362+.286*x));
 x=pow(max(x,vec3(.00001)),vec3(1.073,1.061,1.052));
 return shoulder(x);
}
void main(){
 vec3 c=fetch(vec2(0));
 vec3 left=fetch(vec2(-1,0)),right=fetch(vec2(1,0)),up=fetch(vec2(0,1)),down=fetch(vec2(0,-1));
 #ifdef NO_MSAA
  c=edgeAA(c,left,right,up,down);
 #endif
 if(strength>.001)c=sharpen(c,left,right,up,down);
 #ifdef USE_OCCLUSION
  #ifdef HALF_AO
   float ao=nearAmbient(linearZ(texture2D(zBuffer,vUv).x));
  #else
   float ao=texture2D(occlusion,vUv).r;
  #endif
  // Preserve directly illuminated faces and the emissive highlights.
  float w=.852-.443*smoothstep(.134,.773,luma(c));
  c*=mix(vec3(1.),vec3(ao,ao*.971+.029,ao*.925+.075),w);
 #endif
 #ifdef GLOW
  c+=glow*texture2D(soft,vUv).rgb;
 #endif
 c=film(c);
 vec2 k=(vUv-.5)*1.49;
 c*=1.-smoothstep(.27,1.29,dot(k,k))*.102;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
}
`

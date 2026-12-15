import * as T from 'three'
import {skyCode,universeV} from './cosmos.js'
// Glints travel at a different depth from the space shell. All movement
// is a function of time; the vertex attributes are only uploaded once.
export function drift(root,uniforms){
 let seq=399
 const rng=()=>((seq=Math.imul(seq,1664525)+1013904223>>>0)/4294967296)
 const a=[]
 for(let i=0;i<6552;i++)a.push(rng()-.5,rng()-.5,rng()-.5,rng())
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a,4))
 const mat=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms,
  vertexShader:`
   uniform float seconds,scaleY;
   varying vec4 tip;
   void main(){
    float v=position.x+.5;
    vec3 p=position.xyz;
    float hot=fract(p.z*517.191+p.x*19.+p.y);
    if(seconds<5.81){
      p*=vec3(5.2,3.74,4.2);
      p.y=3.617*fract(p.y+.143*seconds+.021*seconds*hot)-.20;
      p.x+=sin(1.933*p.z+seconds*.68)*.216;
      tip=vec4(2.38,.68,.082,.77*hot*hot);
    }else{
      p*=vec3(56.,26.47,46.);
      p.x+=1.621*sin(seconds*.187+p.z);
      p.z+=1.092*cos(seconds*.173-p.y);
      p.y+=.641*cos(seconds*.235+p.x);
      float fade=.549+.398*sin(seconds*1.39+p.z*8.146);
      tip=vec4(mix(vec3(.213,.437,1.091),vec3(.965,1.331,1.416),hot),fade*(.23+.82*hot));
    }
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float z=max(.075,-mv.z);
    bool ash=seconds<5.81;
    float focus=smoothstep(ash?.289:1.,ash?.819:3.,z);
    float size=scaleY*(ash?.00381:.0191)*(.51+hot*hot*hot*1.788)/z;
    tip.a*=focus*min(1.,size*.75);
    gl_PointSize=clamp(size,1.37,11.);
    gl_Position=projectionMatrix*mv;
   }`,
   fragmentShader:`
    varying vec4 tip;
    void main(){
     vec2 uv=gl_PointCoord*2.-1.;
     float d=length(uv);
     gl_FragColor=vec4(tip.rgb,tip.a*(.57*exp(-d*d*18.)+.51*(1.-smoothstep(.06,.986,d))));
     #include <colorspace_fragment>
    }`
 })
 const obj=new T.Points(geo,mat);obj.frustumCulled=false;root.add(obj)
 obj.renderOrder=6
 return (t,poor)=>{
   obj.visible=t<5.802||t>11.487
   geo.setDrawRange(0,(t<5.789?308:6552)>>(poor?1:0))
 }
}
// Dielectric bubbles with an analytic sphere normal, back interface,
// high-angle reflection and a circle of confusion. Instance depth is used
// for perspective and travel, not a sequence of 2D masks.
export function bubbles(root,uniforms){
 const n=344,geo=new T.InstancedBufferGeometry(),quads=new T.PlaneGeometry(2,2)
 geo.index=quads.index;geo.attributes=quads.attributes
 let seed=72971
 const u=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let coords=[]
 for(let j=0;j<n;j++){
   let z=.712+9.362*(n-1-j)/n
   let angle=u()*6.2831853,r=.151+Math.sqrt(u())*1.027
   coords.push(Math.cos(angle)*z*r,Math.sin(angle)*z*.665*r,z,.023+u()**2*.212)
 }
 geo.setAttribute('bubble',new T.InstancedBufferAttribute(new Float32Array(coords),4))
 geo.instanceCount=n
 const m=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,transparent:true,
 vertexShader:`
   attribute vec4 bubble;
   uniform float seconds,aspect;
   varying vec2 uv2_,center;
   varying float seed,coc,vDark;
   void main(){
    float k=seconds-9.88;
    seed=bubble.y*41.297+bubble.x*97.134;
    vec3 p=bubble.xyz;
    p.y+=k*(.104+bubble.w*1.293);
    p.x+=.047*sin(4.*k+seed);
    p.z-=k*1.983;
    float depth=max(.214,p.z);
    coc=min(.51,abs(1.-depth/(2.62-k*.93))*.149+.009);
    vDark=smoothstep(.33,1.13,p.z)*(1.-smoothstep(6.,11.,depth));
    center=vec2(p.x/aspect,p.y)*1.87/depth;
    vec2 delta=position.xy*(1.+coc*.93);
    vec2 xy=p.xy+bubble.w*delta;
    uv2_=delta;
    gl_Position=vec4(xy.x*1.87/aspect,xy.y*1.87,0.,depth);
   }`,
 fragmentShader:`
   uniform sampler2D pattern;
   uniform float seconds;
   varying vec2 uv2_,center;
   varying float seed,coc,vDark;
   void main(){
    float r=length(uv2_);
    if(r>1.+coc*.86)discard;
    vec2 uv=uv2_;
    float q=clamp(1.-r*r,.0001,1.);
    vec3 n=normalize(vec3(uv,sqrt(q)));
    vec3 ray=reflect(vec3(0.,0.,-1.),n);
    vec3 bend=refract(vec3(0.,0.,-1.),n,.743);
    vec3 L=normalize(vec3(.838,-.48,.327));
    float spec=pow(max(0.,dot(ray,L)),6.-3.*coc);
    float caustic=pow(max(0.,dot(ray,-L)),5.);
    vec2 mapP=vec2(seed+seconds*.062,center.y*.05)+.278*bend.xy+.141*ray.xy;
    float grain=texture2D(pattern,mapP).g;
    float edge=exp(-abs(1.-r-.108)/(.071+coc));
    float m=1.-smoothstep(.929-coc*.811,1.031+coc*.771,r);
    float flare=.39+.57*dot(L.xy,n.xy);
    vec3 c=mix(vec3(.006,.019,.043),vec3(.091,.241,.272),grain*.68);
    c+=vec3(.509,.631,.698)*caustic*(.31+.89*grain);
    c+=vec3(1.636,1.413,.956)*spec*(grain+.62);
    c+=vec3(.729,.928,1.)*max(.13,flare+.292*grain)*edge;
    c+=vec3(.276,.326,.38)*exp(-abs(.604-r+.11*bend.x)*13.)*grain;
    gl_FragColor=vec4(c*(1.-coc),m*vDark*.933);
    #include <colorspace_fragment>
   }`})
 const obj=new T.Mesh(geo,m);obj.frustumCulled=false;obj.renderOrder=19;root.add(obj)
 return t=>{obj.visible=t>=9.88&&t<10.57}
}
export function bloomFront(root,uniforms){
 const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,transparent:true,
 vertexShader:universeV,fragmentShader:skyCode+`
 void main(){
  float t=seconds;
  vec2 p=coord*vec2(aspect,1.);
  vec4 outC=vec4(0.);
  if(t>5.287&&t<6.47){
   float u=smoothstep(5.337,6.205,t);
   // Project a sphere anchored at Gojo's upper body into the moving
   // camera. The rim and the precursor wave expand from the same centre.
   vec3 D=normalize(ray),e=eye-vec3(0.,1.18,0.);
   float dist=length(e);
   float size=.013+u*u*12.574;
   vec3 surface=e-D*dot(D,e);
   float r=length(surface);
   float d=r-size;
   float aa=.009+dist*.0015;
   float v0=1.-smoothstep(-aa,aa*1.9,d);
   float glow=exp(-max(0.,d)*2.172)*smoothstep(.0,.203,u);
   float ring=exp(-abs(r-size*1.436)*21.)*smoothstep(.032,.174,u);
   float angle=atan(surface.z,surface.x);
   float fire=flake(surface.xz*1.62+vec2(t*2.313,t*.926));
   float b=1.-smoothstep(6.163,6.462,t);
   float atom=sat(.34+fire*.87+.31*sin(angle*17.-t*13.));
   float corona=exp(-abs(d)*9.93)*atom;
   vec3 disk=mix(vec3(1.539,.787,.272),vec3(1.281,1.135,1.224),.236*u+.764*smoothstep(.0,.16,-d));
   disk+=vec3(1.93,.779,.274)*(ring+corona);
   if(t>=6.17||size>=dist)disk=vec3(1.281,1.135,1.224);
   outC=vec4(disk,b*sat(v0+.578*glow+.39*ring*atom+.67*corona));
  }else if(t>11.27){
   // Liquid lace left over from the collapse. It curls into streams,
   // revealing the ring and disappearing completely before free walk.
   float dt=t-11.483,wh=exp(-sq(dt/.102));
   float wax=1.-smoothstep(.014,.382,abs(dt-.774));
   vec2 q=wheel(-.231)*p*1.289+vec2(dt*.491,-dt*.376);
   float n=turbulence(q+fields(q*1.141)*.571);
   float ink=smoothstep(.717,.796,n+.106*length(p)+.161*wax-.129);
   float flash=wh*.446+ink*wax*(.649+.348*wax);
   outC=vec4(1.92,1.673,1.747,sat(flash));
  }else if(t>1.61&&t<2.25){
   float glint=exp(-sq((t-1.883)/.117));
   outC=vec4(.493,.941,1.74,glint*exp(-abs(p.y)*15.)*.197);
  }
  gl_FragColor=outC;
  #include <colorspace_fragment>
 }`})
 const o=new T.Mesh(new T.PlaneGeometry(2,2),mat);o.frustumCulled=false;o.renderOrder=38;root.add(o)
 return t=>{o.visible=t>5.282&&t<6.471||t>11.26&&t<12.691||t>1.607&&t<2.26}
}

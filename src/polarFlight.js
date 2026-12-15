// The two polarities have opposite kinematics. Blue entrains fragments
// toward a moving centre. Red sends shards away on ballistic arcs.
import * as T from 'three'
import {cosmicNoise} from './cosmos.js'

const header=/* glsl */`
  uniform float red,sec,age,extent,radius,lum,travel;
  uniform vec3 axis;
  uniform sampler2D matter;
  const vec3 ice=vec3(.009,.272,1.83);
  const vec3 deep=vec3(.002,.013,.316);
  const vec3 cyan=vec3(.054,1.836,2.219);
  const vec3 scarlet=vec3(2.281,.009,.024);
  const vec3 ember=vec3(1.984,.127,.033);
  const vec3 flash=vec3(2.771,2.411,2.541);
  float limitP(float x){return clamp(x,0.,1.);}
  mat2 spinP(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
`
const ballV=header+`
  varying vec3 localP,rayP,nP;
  void main(){
    vec3 p=position;
    float w=sin(4.46*p.z-8.7*sec)*cos(6.14*p.y+sec*11.01);
    float ridge=w+.46*sin(10.3*dot(p,vec3(1.,-.811,.702))+sec*13.1);
    p*=1.+ridge*mix(.087,.019,red);
    localP=p;
    nP=normalize(normalMatrix*p);
    vec4 v=modelViewMatrix*vec4(p,1.);
    rayP=-v.xyz;
    gl_Position=projectionMatrix*v;
  }
`
const ballF=header+`
  varying vec3 localP,rayP,nP;
  void main(){
    vec3 p=normalize(localP);
    float r=sqrt(1.-pow(limitP(dot(normalize(nP),normalize(rayP))),2.));
    float t=sec*4.23;
    p.xz=spinP(.353*t+2.17*p.y)*p.xz;
    p.xy=spinP(.923*t+4.753*r)*p.xy;
    vec2 a=texture2D(matter,p.xy*.42+.16*p.z+.174*t).gb;
    vec2 b=texture2D(matter,p.yz*.713+.09*a+.161*p.x-.113*t).gb;
    vec2 c=texture2D(matter,p.xy*1.322-.294*b+.117*a).gb;
    float n=.44*a.r+.31*b.g+.18*c.r+.113*b.r;
    float k=r+.284*(n-.51);
    float seam=1.-smoothstep(.011,.057,abs(n-.527));
    float bands=smoothstep(.468,.613,n);
    vec3 col;
    if(red<.5){
      // A white-hot pole within long brush-like sheets of blue.
      col=mix(deep,ice,.2+.743*bands);
      col=mix(col,cyan,.78*(1.-smoothstep(.387,.824,k))+.18*seam);
      col+=flash*(1.-smoothstep(.229,.483,k));
      col+=cyan*exp(-20.*abs(k-.897))*1.617;
      col+=mix(ice,cyan,bands)*seam;
      col+=flash*exp(-39.*abs(k-.593))*bands;
      col+=flash*2.43*smoothstep(1.468,1.699,sec);
    }else{
      float strike=smoothstep(-.033,.081,age);
      col=scarlet*(1.17+1.423*seam);
      col+=flash*(1.-smoothstep(.347,.711,k))*(1.321+strike);
      col+=mix(ember,flash,bands)*strike;
    }
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`
const auraV=header+`
  varying vec2 pt;
  void main(){
    pt=position.xy*(red>.5?5.18:3.71);
    vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);
    mv.xy+=pt*radius;
    mv.z+=radius*.31;
    gl_Position=projectionMatrix*mv;
  }
`
const auraF=header+`
  varying vec2 pt;
  void main(){
    float r=length(pt);
    float edge=1.-smoothstep(2.41,red>.5?5.18:3.71,r);
    if(edge<.001)discard;
    vec2 d=spinP(sec*2.241+.748*r)*pt;
    float f=texture2D(matter,d*.126+.091*sec).g;
    float n=texture2D(matter,d*.501-f*.128).b;
    float x=r+(.782*f+.25*n-.518)*mix(.86,.126,red);
    float torus=exp(-abs(x-1.)*4.29);
    float glow=exp(-1.827*max(0.,x-1.));
    float streak=exp(-abs(pt.y)*39.-abs(pt.x)*.611);
    vec3 light;
    if(red>.5){
      light=scarlet*(glow*1.069+torus*.42);
      light+=vec3(2.871,.517,.376)*streak;
      light+=vec3(2.37,.836,.477)*exp(-.582*r)*exp(-7.12*abs(age-.125));
    }else{
      light=ice*glow*(.26+.746*f+.249*n)+cyan*torus*.587;
      light+=vec3(.821,1.714,2.116)*exp(-abs(x-1.116)*31.);
      light+=cyan*(streak*.42+.61*torus*torus*n);
    }
    gl_FragColor=vec4(light,edge*lum);
    #include <colorspace_fragment>
  }
`

// The white wind in the supplied footage curls around blue from several
// directions. Red has an initial group of radial lines and two swift rings.
const windsV=header+`
  attribute vec4 randomP;
  varying vec2 windUV;
  varying vec4 shadeP;
  vec3 pointOn(float x,float a,float b,float c,float h){
    vec3 result=vec3(0.);
    if(red<.5){
      float phase=fract(.79*sec+.442*b*sec+h*2.618);
      float phi=a+sec*(1.88+1.413*c)+x*(1.826+2.611*b)+.378*sin(x*8.21+1.834*sec+a);
      float radiusP=1.168+(1.-phase)*2.34+1.43*(1.-x)+.116*sin(11.*x+a+1.94*sec);
      float swell=.41+.682*smoothstep(.064,.667,sec);
      vec3 p=vec3(cos(phi),.169*sin(phi*2.+c)+.386*(b-.5),sin(phi))*radiusP;
      p.xy=spinP((.5-h)*1.43)*p.xy;
      p.zy=spinP(.137+(.5-c)*1.71)*p.zy;
      if(h<.238){
        // A few longitudinal streams trace the last metres of the path.
        p*=.536;
        p-=axis*min(travel,6.*extent)*(1.-x);
      }
      result=p*extent*swell*(1.-.95*smoothstep(1.475,1.765,sec));
    }else{
    vec3 right=normalize(cross(axis,vec3(0.,1.,0.)));
    vec3 up=cross(right,axis);
    if(h<.885){
      vec3 spoke=right*cos(a)+up*sin(a)+axis*(c-.5)*1.48;
      float lead=fract(sec*3.96+.71*b+2.*h);
      float front=.16+lead*lead*2.93+(1.948+2.4*b)*x;
      float cap=1.-pow(1.-limitP((age-h*.113)/.644),2.);
      float outR=.089+.69*c+cap*(3.35+5.637*b)+x*(1.43+1.27*c);
      result=extent*spoke*mix(front,outR,smoothstep(-.031,.029,age));
    }else{
    float k=limitP((age-.091*c)/.792);
    float phi=6.283185307*x;
    float dis=.013*sin(13.*phi+sec*8.17+a)+.006*sin(27.*phi-sec*7.43);
    float ring=(1.-pow(1.-k,2.19)+dis)*extent*(5.542+4.891*b);
    result=h>.957?vec3(cos(phi),-.147,sin(phi))*ring:ring*(cos(phi)*right+sin(phi)*up+(.5-b)*.67*axis*sin(phi+a));
    }
    }
    return result;
  }
  void main(){
    float a=randomP.x*6.283185307,b=randomP.y,c=randomP.z,h=randomP.w;
    float x=position.x,y=position.y;
    vec3 p=pointOn(x,a,b,c,h);
    vec3 derivative=pointOn(x+.003,a,b,c,h)-pointOn(x-.003,a,b,c,h);
    vec3 d=mat3(modelViewMatrix)*derivative;
    vec2 n=vec2(-d.y,d.x);
    n*=inversesqrt(max(dot(n,n),1.e-9));
    float curve=max(.0,sin(x*3.14159265));
    float widthP=.09;
    if(red<.5){
      float phase=fract(.79*sec+.442*b*sec+h*2.618);
      widthP=(.046+.328*c*c)*(.07+curve);
      float opacity=smoothstep(.0,.261,phase)*(1.-smoothstep(.63,1.,phase));
      shadeP=vec4(mix(vec3(.12,.51,1.457),flash,b),(.284+.641*h)*opacity*lum);
    }else if(h<.885){
      float lead=fract(sec*3.96+.71*b+2.*h);
      float alpha=(.083+.918*sin(3.14159265*lead))*(1.-smoothstep(.018,.094,age));
      alpha+=smoothstep(-.012,.067,age)*(1.-smoothstep(.23,.672,age));
      widthP=(.027+.147*b*b)*(.044+curve);
      shadeP=vec4(scarlet,alpha);
    }else{
      float k=age-.091*c;
      widthP=(.133+.326*h*c)*(.81+.17*sin(a+6.28*x+sec));
      shadeP=vec4(mix(ember,flash,c),smoothstep(0.,.044,k)*(1.-smoothstep(.181,.78,k)));
    }
    vec4 mv=modelViewMatrix*vec4(p,1.);
    mv.xy+=extent*widthP*y*n;
    windUV=position.xy;
    gl_Position=projectionMatrix*mv;
  }
`
const windsF=header+`
  varying vec2 windUV;
  varying vec4 shadeP;
  void main(){
    float d=abs(windUV.y);
    float aa=.18*fwidth(windUV.y);
    float streak=1.-smoothstep(.037,.191+aa,d);
    float halo=1.-smoothstep(.21,.994,d);
    vec3 c=shadeP.rgb*(.536*halo+.494*streak);
    if(red>.5)c+=vec3(1.336,.854,.796)*streak;
    else{
      float grain=texture2D(matter,vec2(windUV.x*.74-sec*.719,windUV.y*.347)).g;
      c+=cyan*(.342*streak+.314*halo*grain);
    }
    gl_FragColor=vec4(c,shadeP.a);
    #include <colorspace_fragment>
  }
`

// Rigid tumbling chunks. Vertex normals are flat on each facet, with a
// strong point-source highlight and a dark face opposite the spell.
const rocksV=header+`
  attribute vec4 randomP;
  varying vec3 colorP;
  void main(){
    float a=randomP.x*6.283185307,b=randomP.y,c=randomP.z,h=randomP.w;
    vec3 p=position,n=normal;
    float hash=fract(dot(floor(p*27.+.5),vec3(.256,.217,.773))+b);
    p*=vec3(.65+.53*b,.49+.618*c,.777+.541*h)*(.741+.593*hash);
    mat2 tumble=spinP(a+sec*(3.71+9.34*c));
    mat2 rollP=spinP(8.2*h-sec*(1.91+4.36*b));
    p.xy=tumble*p.xy;n.xy=tumble*n.xy;
    p.zy=rollP*p.zy;n.zy=rollP*n.zy;
    vec3 centre;
    float size=0.;
    if(red<.5){
      float birth=.216+.728*h;
      float life=.497+.388*c;
      float k=limitP((sec-birth)/life);
      float phase=a+k*k*(2.946+2.817*h);
      float pull=1.-pow(k,1.764);
      float r=(1.308+pull*(2.863+3.83*c));
      centre=vec3(cos(phase)*r,-1.163+2.381*sin(k*3.14159265)*(.429+.713*c),sin(phase)*r);
      centre.y+=(1.-pull)*(.33+2.187*b+1.263*sin(a*8.1+k*4.41));
      centre*=(1.-.952*smoothstep(1.456,1.754,sec));
      size=(.051+.371*pow(b,3.727))*smoothstep(.0,.112,k)*(1.-smoothstep(.811,1.,k));
      size*=1.-smoothstep(1.624,1.763,sec);
    }else{
      float dt=max(0.,age-.218*h);
      float r=.21+(1.-exp(-2.321*dt))*(1.93+6.417*c);
      float y=(-.763+dt*(4.417+5.874*h)-8.256*dt*dt);
      centre=vec3(cos(a)*r,y,sin(a)*r);
      size=(.042+.197*b*b)*smoothstep(.0,.053,dt)*(1.-smoothstep(.68,1.351,dt));
    }
    float normW=length(centre);
    float key=limitP(dot(n,-centre/max(.0001,normW)));
    float sky=.41+.56*n.y+.21*n.x;
    vec3 dirt=mix(vec3(.059,.049,.046),vec3(.364,.306,.247),.48+.45*sin(84.*c));
    vec3 source=mix(vec3(.06,.619,2.106),vec3(2.036,.226,.081),red);
    float power=mix(1.,exp(-max(.0,age)*4.43),red);
    colorP=dirt*max(.17,sky)+vec3(.005,.008,.012);
    colorP+=source*key*(.113+2.14/(.558+normW*normW))*power;
    vec4 mv=modelViewMatrix*vec4((centre+p*size)*extent,1.);
    gl_Position=projectionMatrix*mv;
  }
`
const rocksF=`
  varying vec3 colorP;
  void main(){
    gl_FragColor=vec4(colorP,1.);
    #include <colorspace_fragment>
  }
`

// Dust advances lower than the ballistic debris and hangs in the air
// after the last stone falls. Each plume tumbles independently.
const dustV=header+`
  attribute vec4 randomP;
  varying vec3 sampleP;
  varying vec2 coords;
  varying float opacityP;
  void main(){
    float a=randomP.x*6.283185307,b=randomP.y,c=randomP.z,h=randomP.w;
    vec3 centre;
    float smokeSize;
    if(red<.5){
      float t=limitP((age+.091-.603*b)/1.364);
      float r=(2.812+2.927*c)*(1.-.734*t);
      float phi=a+t*(1.76+1.988*c);
      centre=vec3(r*cos(phi),-1.23+t*(1.508+1.87*h),r*sin(phi));
      smokeSize=(.631+1.173*h)*smoothstep(.0,.323,t);
      opacityP=.571*(1.-smoothstep(.416,1.,t))*(1.-smoothstep(1.67,2.262,sec));
    }else{
      float t=limitP((age-.07-.232*b)/1.359);
      float r=(1.-pow(1.-t,3.179))*(1.59+5.32*c);
      float height=(1.-pow(1.-t,2.44))*(.356+4.926*h*(1.-c));
      centre=vec3(r*cos(a),-1.146+height,r*sin(a));
      smokeSize=(1.132+1.249*b)*smoothstep(.0,.34,t);
      opacityP=.87*(1.-smoothstep(.441,.99,t));
    }
    vec4 mv=modelViewMatrix*vec4(centre*extent,1.);
    mv.xy+=position.xy*smokeSize*extent;
    coords=spinP(a+.492*sec)*position.xy;
    sampleP=vec3(h,b,c);
    gl_Position=projectionMatrix*mv;
  }
`
const dustF=header+`
  varying vec3 sampleP;
  varying vec2 coords;
  varying float opacityP;
  void main(){
    float r=length(coords);
    if(r>1.)discard;
    vec2 a=texture2D(matter,sampleP.xy+.12*coords-.041*sec).gb;
    vec2 b=texture2D(matter,sampleP.yz+.236*coords+.097*a-.073*sec).gb;
    float f=(a.x*.662+a.y*.118+b.r*.241+b.g*.143)-r*.583;
    float edge=smoothstep(.086,.4,f)*(1.-smoothstep(.748,1.,r));
    float key=limitP(.416+.716*coords.y+.379*a.g-.166*b.g);
    vec3 col=mix(vec3(.079,.057,.047),vec3(.689,.564,.408),key);
    col=mix(vec3(.67,.829,1.137)*(.388+.546*key),col,red);
    col+=mix(ice*.416*lum,ember*.538*exp(-5.13*max(.0,age)),red);
    gl_FragColor=vec4(col,edge*opacityP);
    #include <colorspace_fragment>
  }
`

function strip(){
 const pos=[],idx=[]
 for(let i=0;i<=84;i++){
   pos.push(i/84,-1,0,i/84,1,0)
   if(i){const a=i*2;idx.push(a-2,a-1,a,a-1,a+1,a)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(idx)
 return g
}
export function polarFlight(root){
 const group=new T.Group()
 group.name='反転 / 順転'
 group.visible=false;root.add(group)
 const uniforms={matter:{value:cosmicNoise()},axis:{value:new T.Vector3(0,0,-1)}}
 for(const key of ['red','sec','age','extent','radius','lum','travel'])uniforms[key]={value:0}
 let seed=40030224
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function spawn(geo,vertexShader,fragmentShader,order=0,instances=0){
   const alpha=order>0
   const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
     transparent:alpha,depthTest:true,depthWrite:!alpha,side:alpha?T.DoubleSide:T.FrontSide,
     blending:order>=15?T.AdditiveBlending:T.NormalBlending})
   material.forceSinglePass=true
   if(instances){
     const g=new T.InstancedBufferGeometry()
     const random=new Float32Array(instances*4)
     for(let i=0;i<random.length;i++)random[i]=roll()
     g.attributes=geo.attributes;g.index=geo.index;g.instanceCount=instances
     g.setAttribute('randomP',new T.InstancedBufferAttribute(random,4))
     geo=g
   }
   const m=new T.Mesh(geo,material)
   m.frustumCulled=false;m.renderOrder=order
   group.add(m);return m
 }
 const sphere=spawn(new T.IcosahedronGeometry(1,16),ballV,ballF)
 const glow=spawn(new T.PlaneGeometry(2,2),auraV,auraF,16)
 const wind=spawn(strip(),windsV,windsF,17,70)
 const rocks=spawn(new T.IcosahedronGeometry(1,0),rocksV,rocksF,0,352)
 const dust=spawn(new T.PlaneGeometry(2,2),dustV,dustF,12,48)
 const ease=T.MathUtils.smoothstep
 return (s,start,dest,cheap,kind)=>{
   const red=kind==='K'
   group.visible=s>=0&&s<(red?2.1:2.28)
   if(!group.visible)return
   const delay=red?.39:.56,age=s-delay
   const flight=Math.min(1,s/delay)
   group.position.lerpVectors(start,dest,flight)
   const axis=uniforms.axis.value.subVectors(dest,start)
   const len=axis.length()
   if(len>.0001&&Math.hypot(axis.x,axis.z)>.00001)axis.normalize()
   else axis.set(0,0,-1)
   const extent=.097+.903*ease(len,.1,6.83)
   const alpha=red?1-ease(age,.187,.529):1-ease(s,1.56,1.747)
   const radius=extent*(red?
     (.216+1.833*ease(age,-.023,.113))*(1-.8*ease(age,.121,.41)):
     (.478+.611*ease(s,0,.561)+.476*ease(age,.0,.692)+.056*Math.sin(24.*s))*(1-.914*ease(s,1.497,1.73)))
   uniforms.red.value=+red
   uniforms.sec.value=s
   uniforms.extent.value=extent
   uniforms.age.value=age
   uniforms.radius.value=radius
   uniforms.lum.value=alpha
   uniforms.travel.value=len*flight
   sphere.scale.setScalar(radius*alpha)
   sphere.visible=alpha>.003
   glow.visible=alpha>.003
   wind.geometry.instanceCount=red?(cheap?43:70):(cheap?15:28)
   wind.visible=red?age<.882:s<1.747
   rocks.visible=red?age>0&&age<1.563:s>.216&&s<1.763
   rocks.geometry.instanceCount=red?(cheap?87:179):(cheap?154:352)
   dust.visible=red?age>.07:age>-.091
   dust.geometry.instanceCount=cheap?25:48
 }
}

import * as T from 'three'

const {sin,cos,PI,max,min,pow}=Math, {smoothstep,lerp}=T.MathUtils
const V=T.Vector3, tau=PI*2
const s=(a,b,x)=>smoothstep(x,a,b)
const skin=0xd2a3af, shade=0x986a7e, wine=0x883744, gold=0xefba68, ink=0x301927

// Each moving part is a single indexed surface batch. A separate channel
// selects burnished metal and ink details without changing the material.
function sculpt(){
 const xyz=[],rgba=[],index=[],tint=new T.Color()
 function sheet(n,m,fn){
  const start=xyz.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
   const [p,color,k=1,metal=0]=fn(i*tau/n,j/m)
   xyz.push(p.x,p.y,p.z)
   tint.setHex(color)
   rgba.push(tint.r*k,tint.g*k,tint.b*k,metal)
   if(j<m){
    const l=start+j*n+i,r=start+j*n+(i+1)%n
    index.push(l,r,l+n,r,r+n,l+n)
   }
  }
 }
 function oval(center,size,col,angle=0,n=16,m=10,metal=0){
  const [x,y,z]=center,[a,b,c]=size,h=cos(angle),k=sin(angle)
  sheet(n,m,(u,t)=>{
   const v=PI*(t-.5),dx=cos(v)*cos(u)*a,dy=cos(v)*sin(u)*b
   return [new V(x+h*dx-k*dy,y+k*dx+h*dy,z+c*sin(v)),col,1,metal]
  })
 }
 // Parallel transport keeps the rings of a curved sweep from flipping
 // over at the point where the trunk turns upward.
 function curve(rows,col,n=10,m=rows.length*3,metal=0,ridge=0){
  const path=new T.CatmullRomCurve3(rows.map(r=>new V(...r)),false,'catmullrom',.46)
  const axis=path.getTangent(0),a=Math.abs(axis.x)>.87?new V(0,1,0):new V(1,0,0),b=new V(),p=new V()
  let w,h,k
  sheet(n,m,(u,t)=>{
   if(!u){
    path.getPoint(t,p);path.getTangent(t,axis)
    a.addScaledVector(axis,-a.dot(axis)).normalize()
    b.crossVectors(axis,a)
    const d=(rows.length-1)*t,l=min(rows.length-2,Math.floor(d)),lo=rows[l],hi=rows[l+1]
    const fold=ridge*pow(.5+.5*cos(t*tau*ridge),3)
    w=lerp(lo[3],hi[3],d-l)*(1-fold*.0017)
    h=lerp(lo[4]??lo[3],hi[4]??hi[3],d-l)*(1-fold*.0017)
    k=1-fold*.009
   }
   return [p.clone().addScaledVector(a,w*cos(u)).addScaledVector(b,h*sin(u)),col,k,metal]
  })
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('pigment',new T.Float32BufferAttribute(rgba,4))
  g.setIndex(index);g.computeVertexNormals()
  return g
 }
 return {sheet,oval,curve,geometry}
}

function torso(){
 const {curve,oval,geometry}=sculpt()
 curve([[0,1.63,-1.92,.02],[0,1.63,-1.82,.41,.51],[0,1.62,-1.55,.67,.77],
  [0,1.61,-1.19,.78,.861],[0,1.59,-.71,.86,.865],[0,1.61,-.18,.87,.91],
  [0,1.65,.19,.76,.857],[0,1.65,.48,.58,.633],[0,1.7,.71,.08]],skin,36,36)
 for(const d of [-1,1]){
  for(const fore of [false,true]){
   const x=d*(fore?.486:.463),z=(fore?.15:-1.26)+d*(fore?.112:-.12),lead=fore?.145:-.136
   const foot=z+lead
   curve([[x,.006,foot,.237,.254],[x,.05,foot,.282,.298],[x,.157,foot,.271,.28],
    [x,.33,foot-.028,.228,.249],[x,.44,foot-.024,.231,.243],[x,.69,z-.032,.245,.278],
    [x,.868,z-.055,.268,.295],[x,1.012,z,.271,.30],[x,1.34,z,.338,.378],
    [x,1.59,z,.351,.39],[x*.82,1.863,z,.351,.35],[x*.72,2.21,z,.151,.17]],
    skin,22,33,0,10)
   for(let i=-2;i<=2;i++){
    const a=i*.57
    oval([x+.245*sin(a),.084,foot+.272*cos(a)],[.089,.082,.065],0xeac0bd,0,9,6)
   }
  }
  // Heavy fluted collar and two strings of gold bells along the back.
  for(let j=0;j<12;j++){
   const a=j*.232-1.29
   oval([d*.698*cos(a),1.906+.666*sin(a),.333-.188*sin(a)],[.109,.122,.103],
     j%3===0?0xe6a054:0xa32a39,d*a,10,7,j%3===0?1:0)
  }
  const chain=[]
  for(let j=0;j<=17;j++){
   const f=j/17,z=.17-f*1.835,y=2.424-.105*sin(PI*f)-.085*f-.112*f*f*f
   const w=.865-.143*f-.149*pow(f,5),dy=(y-1.61)/.88
   const x=d*w*Math.sqrt(max(.02,1-dy*dy))
   chain.push([x,y,z,.033])
   if(j%2===1)oval([x+.094*d,y-.078,z],[.061,.052,.052],gold,0,9,6,1)
  }
  curve(chain,gold,8,20,1)
 }
 curve([[0,1.96,-1.762,.074],[.046,1.55,-1.934,.052],[.11,1.19,-1.997,.03],
   [.214,.947,-1.995,.021],[.301,.779,-1.95,.017]],shade,8,16)
 curve([[.215,.95,-1.99,.008],[.265,.813,-1.953,.052],[.371,.564,-1.903,.002]],ink)
 return geometry()
}

function face(){
 const {curve,oval,geometry}=sculpt()
 oval([0,1.991,.716],[.639,.751,.619],skin,0,36,24)
 oval([0,1.47,.931],[.362,.316,.301],shade)
 oval([0,1.525,1.152],[.283,.139,.139],ink)
 const paint=(pts,c=gold,metal=1)=>curve(pts.map(([x,y,r])=>[x,y,
   .716+.619*Math.sqrt(max(.003,1-(x/.639)**2-((y-1.991)/.751)**2))+.005,r]),c,8,pts.length*3,metal)
 for(const d of [-1,1]){
  const line=pts=>pts.map(([x,y,r])=>[d*x,y,r])
  oval([d*.362,1.783,1.065],[.244,.299,.217],skin,-d*.206,20)
  oval([d*.36,2.071,1.219],[.135,.063,.051],0x741f31,d*.474,20)
  oval([d*.352,2.074,1.238],[.109,.041,.049],0x100f19,d*.44,20)
  oval([d*.333,2.086,1.283],[.014,.014,.011],0xfff8db,0,8,6,1)
  paint(line([[.222,1.973,.004],[.275,2.004,.016],[.432,2.11,.018],[.536,2.134,.015],[.54,2.133,.004]]),wine,0)
  paint(line([[.252,1.96,.002],[.343,1.966,.016],[.47,2.01,.011],[.49,2.074,.002]]),shade,0)
  paint(line([[.227,2.07,.005],[.268,2.163,.021],[.383,2.194,.028],[.497,2.224,.003]]),skin,0)
  paint(line([[.128,1.986,.021],[.154,2.114,.023],[.177,2.237,.019],[.332,2.337,.019],[.326,2.463,.024],[.192,2.569,.024],[0,2.581,.027]]))
  paint(line([[0,2.209,.024],[.127,2.228,.018],[.144,2.342,.022],[.048,2.41,.017],[0,2.468,.021]]))
  paint(line([[.312,2.345,.015],[.454,2.337,.024],[.479,2.261,.021],[.434,2.245,.013],[.407,2.287,.002]]))
  // Ivory taper, ferrule, raised gold rims.
  const tusk=[[.342,1.783,1.089,.131],[.412,1.658,1.241,.127],[.481,1.605,1.39,.112],
    [.528,1.625,1.565,.088],[.562,1.723,1.737,.052],[.571,1.875,1.86,.023],[.548,2.008,1.916,.001]]
  curve(tusk.map(([x,...r])=>[x*d,...r]),0xffebca,16,24)
  curve([[d*.365,1.731,1.16,.141],[d*.39,1.681,1.206,.149],[d*.409,1.671,1.239,.141],
   [d*.455,1.624,1.319,.128],[d*.461,1.614,1.334,.14],[d*.47,1.61,1.352,.119]],gold,20,15,1)
 }
 paint([[0,2.132,.022],[0,2.264,.025],[0,2.307,.045],[0,2.349,.002]])
 paint([[0,2.421,.015],[0,2.554,.027],[0,2.66,.047],[0,2.717,.006]])
 return geometry()
}

function ear(){
 const {sheet,geometry}=sculpt()
 sheet(40,24,(a,t)=>{
  const r=sin(t*PI),c=r*cos(a),h=r*sin(a)
  const x=.501+.584*c+.132*h+.025*r*r*cos(a*5),y=.05+.718*h+.143*c+.022*r*r*sin(7*a)
  const z=-.156*x-.069*cos(t*PI)+.134*r*r+.047*r*sin(6*a-.41)-.043*sin(5*r)
  const edge=r+.025*sin(6*a)
  return [new V(x,y,z),edge>.86?0xaf3042:edge>.795?0x793043:0xe69eab,.68+.34*r]
 })
 return geometry()
}

function trunk(high){
 const {curve,oval,geometry}=sculpt()
 const rows=high?[[0,1.734,1.43,.225],[.046,1.67,1.7,.2],[.073,1.76,1.944,.184],
   [.044,1.976,2.09,.162],[0,2.269,2.131,.152],[-.057,2.548,2.053,.137],
   [-.111,2.704,2.045,.124],[-.123,2.789,2.167,.119]]:
   [[0,1.754,1.455,.225],[.024,1.578,1.536,.20],[.063,1.351,1.574,.184],
    [.081,1.225,1.693,.162],[.045,1.214,1.894,.152],[0,1.264,2.079,.137],
    [0,1.287,2.219,.124],[0,1.239,2.35,.119]]
 const [x,y,z]=rows.at(-1)
 curve([[0,2.143,1.136,.136],[0,2.023,1.255,.205],[0,1.886,1.34,.247],...rows],skin,24,78,0,24)
 oval([x,y,z],[.127,.116,.073],skin,0,20,12)
 for(let d of [-1,1])oval([x+d*.054,y+(high?.02:-.013),z+.051],[.039,.064,.025],ink,d*.31)
 curve([[0,1.935,1.312,.246],[0,1.9,1.336,.259],[0,1.869,1.353,.25]],gold,24,6,1)
 const p=rows[4],q=rows[5]
 const band=(f,r)=>[...p.slice(0,3).map((v,i)=>lerp(v,q[i],f)),r]
 curve([band(.22,.154),band(.35,.16),band(.48,.151)],gold,20,5,1)
 return geometry()
}

const finish=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`
const hideVertex=`
 #include <morphtarget_pars_vertex>
 attribute vec4 pigment;
 varying vec4 paint;
 varying vec3 P,N,V;
 void main(){
  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  P=transformed;paint=pigment;
  N=normalMatrix*objectNormal;
  vec4 p=modelViewMatrix*vec4(P,1.);
  V=-p.xyz;
  gl_Position=projectionMatrix*p;
 }`
const hideFragment=`
 uniform float time;
 varying vec4 paint;
 varying vec3 P,N,V;
 float spot(vec2 p,float r){
   float d=length(p);
   return 1.-smoothstep(r-.005,r+.005,d);
 }
 void main(){
  vec3 n=normalize(N),eye=normalize(V);
  vec3 p=P;
  float band=smoothstep(.01,.30,time)*(1.-smoothstep(.77,.945,time));
  float ink=3.43*band-p.y-.15*sin(p.x*9.+p.z*7.+time*23.)-.065*sin(p.z*16.-p.x*17.);
  if(ink<0.)discard;
  vec3 c=paint.rgb;
  #ifdef FLANK
   vec2 f=p.zy;
   float disk=spot(f-vec2(-1.31,1.78),.184)+spot(f-vec2(-.91,1.62),.118)
     +spot(f-vec2(-.5,1.804),.112)+spot(f-vec2(-.259,1.578),.067)
     +spot(f-vec2(-.795,1.921),.052)+spot(f-vec2(-1.036,1.387),.054)
     +spot(f-vec2(-1.533,1.441),.075)+spot(f-vec2(-.068,1.911),.057);
   disk*=smoothstep(.55,.64,abs(p.x))*(1.-step(.1,paint.a));
   c=mix(c,vec3(.194,.021,.052),disk);
   c*=.58+.42*smoothstep(.03,1.28,p.y);
  #endif
  float k=dot(n,vec3(-.38,.684,.62));
  float edge=clamp(dot(n,eye),0.,1.);
  float key=.08+.2*max(k,0.)+.46*smoothstep(.074,.124,k)+.15*smoothstep(.56,.59,k);
  vec3 shade=vec3(.321,.271,.48)+vec3(.98,.905,.754)*key;
  vec3 col=c*shade;
  vec3 h=normalize(eye+vec3(-.38,.684,.62));
  col+=paint.a*vec3(1.,.87,.48)*(.14+1.8*pow(max(0.,dot(n,h)),28.));
  float wash=smoothstep(.52,.73,time);
  col+=vec3(.054,.14,.29)*wash*max(0.,-.39*n.y+.58*n.z);
  col+=pow(1.-edge,3.)*vec3(.27,.25,.36)*smoothstep(.06,.42,edge);
  col=mix(vec3(.014,.004,.021),col,smoothstep(.039,.181,edge));
  col=mix(vec3(.012,.004,.019),col,smoothstep(.034,.26,ink));
  gl_FragColor=vec4(col,1.);
  `+finish+`
 }`

// A continuous volume from the nostrils into the broad breaking lip.
// Spray is part of the same mesh; each droplet has a staggered ballistic arc.
function flood(uniforms){
 const {sheet,geometry}=sculpt()
 sheet(50,40,(a,f)=>[new V(cos(a),sin(a),f),0])
 const cut=50*40*6
 for(let i=0;i<96;i++){
  const seed=(i+.23)*.61803398875%1
  sheet(6,4,(a,f)=>[new V(cos(a)*sin(f*PI),sin(a)*sin(f*PI),cos(f*PI)),0,1,seed+.001])
 }
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
   uniform float time;
   attribute vec4 pigment;
   varying vec3 surface;
   varying float foam;
   void main(){
    vec3 p=position;
    float k=clamp((time-.54)/.18,0.,1.);
    float front=(1.-(1.-k)*(1.-k));
    float carry=clamp((time-.72)/.213,0.,1.);
    float dist=front*4.+carry*.47;
    float seed=pigment.w;
    if(seed<.0001){
     float a=atan(p.y,p.x);
     float z=p.z;
     float d=mix(z,1.-pow(1.-z,2.),.56);
     float r=mix(2.725*carry,dist,d);
     float wave=smoothstep(.13,2.99,r);
     float roll=sin(8.*a+5.*r-time*69.)*.091+sin(a*5.-r*4.+time*37.)*.098;
     float ripple=sin(r*9.-time*92.+sin(4.*a+time*43.))*.071;
     float lip=smoothstep(.61,.926,z);
     float cap=1.-smoothstep(.935,1.,z);
     float size=(1.+wave*(roll+ripple))*cap*(1.-.44*carry);
     float width=(.122+.112*r+1.18*wave+.429*lip*wave)*size;
     float crest=.181*lip*wave+.183*wave*pow(abs(p.x),4.);
     float height=(.101+(.55+crest)*wave+.081*r)*size;
     float y=mix(1.253,.451,smoothstep(.0,1.842,r))+wave*(ripple+roll+crest);
     p=vec3(p.x*width,max(.023,y+p.y*height),2.315+r+wave*(roll+.17*ripple));
     foam=.17*roll+lip*.82+wave*(.33*abs(position.x)+.33*position.y)+.24*ripple;
    }else{
     float f=fract(time*(4.73+1.63*seed)+seed*138.);
     float h=fract(seed*373.);
     float side=sign(seed-.5);
     float spread=.063+smoothstep(.0,2.66,dist)*2.;
     float amp=sin(f*3.141593)*front;
     float x=(.09+.77*h+.51*f)*side;
     float r=dist*(.704+.288*fract(seed*45.)+.192*f);
     float y=mix(1.23,.315,smoothstep(.02,2.,r))+(1.73-.88*h)*amp;
     p*=amp*(.021+.106*fract(seed*316.))*vec3(.69,1.61,.74);
     p.x+=side*p.y*.62;
     p.z+=p.y*.55;
     p+=vec3(x*spread,y,2.32+r);
     foam=.91+.46*h;
    }
    surface=p;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   uniform float time;
   varying vec3 surface;
   varying float foam;
   void main(){
    vec3 p=surface;
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    float flow=p.z*11.-time*119.;
    float chop=sin(p.x*17.-p.y*8.+sin(flow*.37))+sin(flow+p.x*4.+p.y*17.);
    float streak=abs(sin(8.*p.x+13.*p.y+sin(flow*.59)+.31*chop));
    float t=.65*n.y-.23*n.x+.09*chop;
    vec3 c=mix(vec3(.024,.14,.282),vec3(.177,.526,.787),smoothstep(-.22,.11,t));
    c+=vec3(.24,.261,.267)*smoothstep(.59,.67,t);
    float f=foam+.104*chop+.111*sin(flow+p.x*18.);
    float lace=smoothstep(.942,.99,streak)*smoothstep(.13,.214,t);
    c=mix(c,vec3(.88,1.062,1.33),max(.73*lace,smoothstep(.72,.826,f)));
    c=mix(c,vec3(.052,.157,.251),.54*(1.-smoothstep(.0,.079,abs(f-.704))));
    float alpha=smoothstep(.538,.568,time)*(1.-smoothstep(.802,.96,time));
    gl_FragColor=vec4(c,alpha*(.87+.11*smoothstep(.62,.86,f)));
    `+finish+`
   }`
 })
 const mesh=new T.Mesh(geometry(),material)
 mesh.frustumCulled=false
 mesh.userData.smallCount=cut+32*6*4*6
 mesh.renderOrder=7
 return mesh
}

export function maxElephant(parent){
 const animal=new T.Group(),head=new T.Group(),uniforms={time:{value:0}}
 const coat=new T.ShaderMaterial({uniforms,vertexShader:hideVertex,fragmentShader:hideFragment})
 const flank=coat.clone()
 flank.uniforms=uniforms;flank.defines={FLANK:1}
 const body=new T.Mesh(torso(),flank),faceMesh=new T.Mesh(face(),coat)
 const pivot=new V(0,1.813,.445)
 faceMesh.position.copy(pivot).negate()
 const lobes=ear(),ears=[-1,1].map(d=>{
  const m=new T.Mesh(lobes,coat)
  m.position.set(d*.459,2.064,.651).sub(pivot);m.scale.x=d
  head.add(m)
  return m
 })
 const base=trunk(false),lift=trunk(true)
 base.morphAttributes.position=[lift.attributes.position]
 base.morphAttributes.normal=[lift.attributes.normal]
 const nose=new T.Mesh(base,coat)
 nose.position.copy(faceMesh.position)
 head.add(faceMesh,nose);animal.add(body,head)
 const surge=flood(uniforms)
 parent.add(animal,surge)
 animal.name='満象';surge.name='満象・奔流'
 animal.visible=surge.visible=false
 return (t,cheap)=>{
  uniforms.time.value=t
  animal.visible=t>.02&&t<.945
  surge.visible=t>.54&&t<.96
  if(!animal.visible&&!surge.visible)return
  const rise=s(.01,.264,t),leave=s(.785,.948,t)
  const lift=s(.112,.417,t)*(1-s(.441,.548,t)),pulse=s(.514,.56,t)*(1-s(.566,.709,t))
  const recoil=.027*pulse*sin(112*t)
  animal.position.y=-.532*(1-rise)-.391*leave
  animal.scale.y=1-.113*(1-rise)-.031*pulse
  head.position.copy(pivot)
  head.rotation.x=.344*(1-rise)-.093*lift+.026*pulse+recoil
  head.rotation.y=.112*(1-rise)+.073*lift
  head.rotation.z=.05*lift
  nose.morphTargetInfluences[0]=lift
  for(const ear of ears){
   const d=ear.scale.x
   ear.rotation.y=d*(.612*(1-rise)+.137+.131*sin(24*t+d*.42)+.32*pulse)
   ear.rotation.z=d*(-.246*(1-rise)+.069*sin(20*t)+.108*lift)
  }
  surge.geometry.setDrawRange(0,cheap?surge.userData.smallCount:Infinity)
 }
}

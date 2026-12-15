import * as T from 'three'
// A view-dependent plasma shell and tapered fragments. Local coordinates keep
// the pattern stable as projectiles cross the city.
export function plasma(parent,col,radius,style){
 const uniforms={
  tint:{value:new T.Color(col)},phase:{value:0},
  deep:{value:style==='12K'?1:0},wave:{value:style==='11L'?1:0},
 }
 const material=new T.ShaderMaterial({uniforms,
  vertexShader:`
    varying vec3 surface,eyeRay,n;
    void main(){
      surface=position;
      vec4 v=modelViewMatrix*vec4(position,1.);
      eyeRay=-v.xyz;n=normalMatrix*normal;
      gl_Position=projectionMatrix*v;
    }`,
  fragmentShader:`
    varying vec3 surface,eyeRay,n;
    uniform vec3 tint;
    uniform float phase,deep,wave;
    float swirl(vec3 p){
      return sin(p.x+sin(p.z*1.3)+phase*2.)*cos(p.y+sin(p.x+phase)*1.8)*sin(p.z-phase);
    }
    void main(){
      vec3 q=normalize(surface);
      float rim=1.-abs(dot(normalize(n),normalize(eyeRay)));
      float cells=swirl(q*4.+phase)+.49*swirl(q*7.-phase)+.31*swirl(q*15.);
      float arc=pow(1.-clamp(abs(cells),0.,1.),8.);
      vec3 a=tint*(.48+arc+.58*cells)+vec3(.41,.31,.55)*arc;
      vec3 b=tint*(1.6+.8*arc)+vec3(1.9)*arc;
      vec3 c=mix(a,b,smoothstep(.21,.91,rim))+vec3(1.6,1.1,1.4)*pow(rim,8.);
      c=mix(c,vec3(.009,.002,.005),deep*(1.-smoothstep(.28,.55,rim+cells*.15)));
      c+=wave*vec3(.08,.35,.45);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`})
 const orb=new T.Mesh(new T.SphereGeometry(radius,36,23),material)
 parent.add(orb)
 const mist=new T.Mesh(new T.PlaneGeometry(radius*6.5,radius*6.5),new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 v;
   void main(){v=uv-.5;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec2 v;uniform vec3 tint;uniform float phase;
   void main(){
    float d=length(v)*2.;
    float a=atan(v.y,v.x);
    float b=.4+pow(.5+.5*sin(19.*a+6.*d+phase),6.)*.18;
    gl_FragColor=vec4(tint*2.2,smoothstep(.28,.36,d)*pow(max(0.,1.-d),3.)*b);
    #include <colorspace_fragment>
   }`
 }))
 parent.add(mist)
 return u=>{uniforms.phase.value=u*6.6}
}
export function sparks(o,col,n,scale){
 const pos=[],shade=[]
 for(let i=0;i<n;i++){
  const a=Math.random()*Math.PI*2,w=.008+Math.random()*.029
  const r=(.35+Math.random()**2*1.63)*scale,d=(.017+Math.random()**2*.53)*scale
  const v=new T.Vector3(Math.cos(a),Math.sin(a),Math.random()*1.65-.83)
  const t=new T.Vector3(-v.y*w,v.x*w,0),c=new T.Color(col).multiplyScalar(1.62+Math.random()*1.3)
  for(let s of [-1,1]){
   pos.push(...v.clone().multiplyScalar(r).addScaledVector(t,s).toArray())
   shade.push(c.r,c.g,c.b)
  }
  pos.push(...v.clone().multiplyScalar(r+d).toArray())
  shade.push(.43,.42,.6)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false})
 const m=new T.Mesh(g,mat);o.add(m)
 return u=>{m.scale.setScalar(.71+u*.86);m.rotation.z=u*.24;mat.opacity=1-u*u}
}

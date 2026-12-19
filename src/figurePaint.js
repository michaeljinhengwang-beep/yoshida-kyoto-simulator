import * as T from 'three'
// A single palette and the same warm two-band key as Mio, with a narrow
// reflected sky band on the silhouette. Per-eye UVs curve around the socket.
export function figurePaint(iris=null){
 const eyes=Boolean(iris)
 return new T.ShaderMaterial({
  name:eyes?'Yoshida • iris':'Yoshida • dye',side:T.DoubleSide,vertexColors:true,
  uniforms:{iris:{value:new T.Color(iris?'#'+iris:0)},look:{value:new T.Vector2()},tint:{value:new T.Vector3(1,1,1)}},
  defines:eyes?{IRIS:1}:{},
  vertexShader:`
   #include <common>
   #include <morphtarget_pars_vertex>
   #include <skinning_pars_vertex>
   varying vec3 paint,wn,view;
   #ifdef IRIS
    varying vec2 tex;
   #endif
   void main(){
    #include <morphinstance_vertex>
    #include <skinbase_vertex>
    #include <beginnormal_vertex>
    #include <skinnormal_vertex>
    #include <begin_vertex>
    #include <morphtarget_vertex>
    #include <skinning_vertex>
    vec4 p=modelViewMatrix*vec4(transformed,1.);
    wn=normalize(normalMatrix*objectNormal)*mat3(viewMatrix);
    view=normalize(-p.xyz)*mat3(viewMatrix);
    paint=color;
    #ifdef IRIS
     tex=uv;
    #endif
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 paint,wn,view;
   uniform vec3 tint;
   #ifdef IRIS
    varying vec2 tex;
    uniform vec2 look;
    uniform vec3 iris;
    vec3 sclera(){
     vec2 qUV=tex-vec2(6.,0.);vec2 p=qUV-look;
     float d=length(p);
     vec3 white=mix(vec3(.48,.215,.23),vec3(1.,.963,.928),smoothstep(0.,.68,1.99-abs(qUV.x)));
     white*=mix(vec3(1.),vec3(.5,.405,.51),smoothstep(.31,.977,qUV.y));
     if(d>=1.)return white;
     float a=atan(p.y,p.x);
     float g=pow(clamp(.38-p.y*.72,0.,1.),1.38);
     vec3 c=mix(vec3(.012,.006,.026)+iris*.027,iris,g);
     c*=1.+.18*cos(a*23.)*smoothstep(.48,.84,d)*g;
     c=mix(c,vec3(.011,.008,.022),smoothstep(.814,1.,d));
     c=mix(vec3(.011,.004,.017),c,smoothstep(.347,.48,length(p*vec2(1.1,.9))));
     c+=vec3(.085,.074,.156)*smoothstep(.21,.53,p.y)*.72;
     float q=abs(length(p+vec2(.005,.031))-.694);
     c+=(vec3(.15,.074,.022)+.45*iris)*(1.-smoothstep(.021,.092,q))*smoothstep(.37,.72,-p.y);
     c+=vec3(.22,.08,.04)*(1.-smoothstep(.027,.121,distance(p,vec2(.02,-.566))));
     float k=1.-smoothstep(.128,.209,distance(p,vec2(-.352,.34)));
     k+=1.-smoothstep(.058,.099,distance(p,vec2(.46,-.394)));
     k+=.61*(1.-smoothstep(.029,.075,distance(p,vec2(-.61,.086))));
     return mix(white,mix(c,vec3(1.33,1.19,1.17),k),1.-smoothstep(.96,1.,d));
    }
   #endif
   void main(){
    vec3 v=normalize(view),n=normalize(wn);
    if(dot(n,v)<0.)n=-n;
    vec3 sun=normalize(vec3(-.5,.84,.4));
    float edge=1.-clamp(dot(n,v),0.,1.);
    float l=dot(n,sun)*.58+n.y*.15+dot(n,v)*.20;
    vec3 cel=mix(vec3(.69,.588,.689),vec3(.943,.952,1.),smoothstep(-.154,.115,l));
    cel+=vec3(.123,.104,.045)*smoothstep(.37,.788,l);
    float sky=pow(max(0.,dot(n,normalize(vec3(.31,.62,-.64)))),4.);
    vec3 rim=vec3(1.,.69,.41)*(.217*sky+.022)*pow(edge,2.);
    float cheek=smoothstep(.437,.77,paint.r)*smoothstep(.012,.182,paint.r-paint.b);
    cel=mix(cel,mix(vec3(.78,.657,.699),vec3(1.042,1.023,1.022),smoothstep(-.344,.332,l)),cheek*.71);
    vec3 rgb=paint*cel+rim;
    rgb=mix(rgb,rgb*.512,smoothstep(.734,1.,edge));
    #ifdef IRIS
     if(tex.x>2.5)rgb=sclera();
    #endif
    gl_FragColor=vec4(rgb*tint,1.);
    #include <colorspace_fragment>
   }`
 })
}

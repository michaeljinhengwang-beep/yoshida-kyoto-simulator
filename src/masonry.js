// Static architectural solids. Normals and vertex irradiance are byte packed.
// UVs stay in metres up to the material transform so joints align across windows.
import * as T from 'three'
import {facing,finishes} from './facings.js'
const {max,min,hypot,floor,cos,sin,PI}=Math
const colors=new Map()
function ink(h){
 if(h?.isColor)return h
 if(!colors.has(h))colors.set(h,new T.Color(h))
 return colors.get(h)
}
const byte=x=>min(255,max(0,Math.round(255*x)))
class Brickwork{
 constructor(m){
  this.mat=m;this.p=[];this.uv=[];this.n=[];this.c=[];this.i=[];this.extra=[];this.bands=[];this.trims=[];this.lod=0
  this.texel=1/(m.userData.scale||1);this.rim=m.userData.showEdge?[]:null
 }
 point(x,y,z,nx,ny,nz,u,v,col,ao=1,a=0,b=0){
  const c=ink(col)
  this.p.push(x,y,z);this.n.push(Math.round(nx*127),Math.round(ny*127),Math.round(nz*127))
  this.c.push(byte(c.r*ao),byte(c.g*ao),byte(c.b*ao))
  this.uv.push(u*this.texel,v*this.texel)
  if(this.mat.userData.rooms)this.extra.push(a,b)
  if(this.rim&&!(a>0&&b>0))this.rim.push(65535,65535,65535,65535)
 }
 quad(a,b,c,d,n,w,h,col,g0=1,g1=g0,g2=g1,g3=g2,u=0,v=0){
  let i=this.p.length/3
  this.point(...a,...n,u,v,col,g0,w,h)
  this.point(...b,...n,u+w,v,col,g1,w,h)
  this.point(...c,...n,u+w,v+h,col,g2,w,h)
  this.point(...d,...n,u,v+h,col,g3,w,h)
  if(this.rim&&w>0&&h>0){
   const r=min(65535,Math.round(w*512)),t=min(65535,Math.round(h*512))
   this.rim.push(0,0,r,t,r,0,0,t,r,t,0,0,0,t,r,0)
  }
  const list=this.lod===2?this.trims:this.lod===1?this.bands:this.i
  list.push(i,i+1,i+2,i,i+2,i+3)
 }
 flush(c){
  if(!this.i.length&&!this.bands.length&&!this.trims.length)return
  const g=new T.BufferGeometry()
  const attr=(k,data,n,norm=false)=>g.setAttribute(k,new T.BufferAttribute(data,n,norm))
  attr('position',new Float32Array(this.p),3);attr('normal',new Int8Array(this.n),3,true)
  attr('uv',new Float32Array(this.uv),2);attr('color',new Uint8Array(this.c),3,true)
  if(this.rim){attr('cutEnds',new Uint16Array(this.rim),4);this.rim.length=0}
  if(this.extra.length)attr('roomScale',new Float32Array(this.extra),2)
  if(this.bands.length||this.trims.length)g.userData.span=[this.i.length,this.i.length+this.bands.length]
  g.setIndex(this.i.concat(this.bands,this.trims));g.computeBoundingSphere()
  const o=new T.Mesh(g,this.mat);o.receiveShadow=true;o.castShadow=!this.mat.userData.noShadow
  if(this.mat.userData.filigree)o.userData.fine=true
  o.name='吉田 / '+this.mat.name;c.group.add(o)
  this.p.length=this.n.length=this.uv.length=this.i.length=this.c.length=this.bands.length=this.trims.length=this.extra.length=0
 }
}

export function masonry(c,owned){
 const mats=new Map(),buckets=new Map()
 function surface(key){
  if(key?.isMaterial)return key
  if(!mats.has(key)){
   let m=finishes(key)?facing(key):key==='alloy'?new T.MeshStandardMaterial({metalness:.21,roughness:.45}):
    key==='mortar'?new T.MeshStandardMaterial({roughness:.91}):c.mat(key,0xffffff).clone()
   m.vertexColors=true;m.name=key;m.side=T.FrontSide
   if(!m.userData.relief&&!['mortar','alloy'].includes(key))age(m,key)
   mats.set(key,m);owned.push(m)
  }
  return mats.get(key)
 }
 function bucket(key,x,z){
  const m=surface(key),i=m.id+'_'+floor((x+26)/83)+'_'+floor((z+25)/83)
  let run=buckets.get(i)
  if(!run){run=new Brickwork(m);buckets.set(i,run)}
  if(run.p.length>185000)run.flush(c)
  return run
 }
 function horizontal(rings,y,key,col,up=true){
  const v=rings.map(p=>p.map(([x,z])=>new T.Vector2(x,z)))
  const i=T.ShapeUtils.triangulateShape(v[0],v.slice(1)),a=v.flat()
  const b=bucket(key,a[0].x,a[0].y),start=b.p.length/3
  for(let v of a)b.point(v.x,y,v.y,0,up?1:-1,0,v.x,v.y,col)
  for(let [u,v,w] of i)b.i.push(start+u,start+(up?w:v),start+(up?v:w))
 }
 function wall(x,z,angle){
  const ca=cos(angle),sa=sin(angle)
  const pos=(u,y,d)=>[x+ca*u+sa*d,y,z-sa*u+ca*d],N=[sa,0,ca],R=[ca,0,-sa]
  const back=[-sa,0,-ca],L=[-ca,0,sa]
  const B=k=>bucket(k,x,z)
  // Top and bottom ambient coefficients are interpolated in linear space.
  function panel(a,b,y,t,d,k,h,q=1,w=q){
   if(b-a<.001||t-y<.001)return
   B(k).quad(pos(a,y,d),pos(b,y,d),pos(b,t,d),pos(a,t,d),N,b-a,t-y,h,q,q,w,w,a+x*.137+z*.081,y)
  }
  function pane(a,b,y,t,d,k,h){
   if(b-a<.001||t-y<.001)return
   B(k).quad(pos(a,y,d),pos(b,y,d),pos(b,t,d),pos(a,t,d),N,b-a,t-y,h)
  }
  function flat(a,b,y,d,e,k,h,up=true,q=1,w=q){
   if(b-a<.001||e-d<.001)return
   let f=up?e:d,r=up?d:e
   B(k).quad(pos(a,y,f),pos(b,y,f),pos(b,y,r),pos(a,y,r),[0,up?1:-1,0],b-a,e-d,h,q,q,w,w,a,up?-e:d)
  }
  function side(u,y,t,d,e,k,h,right,q=1,w=q){
   if(e-d<.001||t-y<.001)return
   let j=right?e:d,l=right?d:e
   B(k).quad(pos(u,y,j),pos(u,y,l),pos(u,t,l),pos(u,t,j),right?R:L,e-d,t-y,h,right?q:w,right?w:q,right?w:q,right?q:w,d,y)
  }
  // Decorative bands are open at the back where they meet the wall.
  function band(a,b,y,t,d,e,k,h,q=1,caps=true,rev=false){
   if(b-a<.001||t-y<.001||e-d<.001)return
   const run=B(k),thin=min(b-a,t-y)
   run.lod=thin<.057?2:thin<.115?1:0
   panel(a,b,y,t,e,k,h,q)
   if(!rev&&e-d<.237&&thin<.213)run.lod=max(1,run.lod)
   flat(a,b,t,d,e,k,h,true,q,.75*q);flat(a,b,y,d,e,k,h,false,.55*q,.88*q)
   if(caps){side(a,y,t,d,e,k,h,false,q,q);side(b,y,t,d,e,k,h,true,q,q)}
   if(rev)B(k).quad(pos(b,y,d),pos(a,y,d),pos(a,t,d),pos(b,t,d),back,b-a,t-y,h,q,q,q,q,a,y)
   run.lod=0
  }
  return {panel,pane,flat,side,band,pos,angle,x,z}
 }
 const room=roomGlass()
 owned.push(room)
 return {wall,horizontal,surface,room,bucket,finish(){for(let b of buckets.values())b.flush(c);buckets.clear()}}
}

// Rain tracks follow world vertical. The fine relief is band-limited at distance.
function age(m,key){
 const fired=finishes(key)
 if(!fired)m.normalScale?.setScalar(key==='brick'?.57:.36)
 m.onBeforeCompile=s=>{
  s.fragmentShader=`
   float yrHash(vec2 p){ vec3 r=fract(vec3(p.xyx)*vec3(.104,.102,.108));r+=dot(r,r.yzx+19.87);return fract((r.x+r.y)*r.z); }
   float yrN(vec2 p){vec2 a=floor(p),b=fract(p); b=b*b*(3.-2.*b);
    return mix(mix(yrHash(a),yrHash(a+vec2(1,0)),b.x),mix(yrHash(a+vec2(0,1)),yrHash(a+1.),b.x),b.y);}
   `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 yrPos=cameraPosition-vViewPosition*mat3(viewMatrix);
   vec3 yrWorldNormal=inverseTransformDirection(normalize(vNormal),viewMatrix);
   float yrAlong=dot(yrPos.xz,yrWorldNormal.zx*vec2(1.,-1.))+.63*abs(yrWorldNormal.y)*yrPos.x;
   vec2 yr=vec2(yrAlong,yrPos.y);
   float yrD=length(vViewPosition);
   float yrA=yrN(yr*vec2(.58,.34));
   float yrB=yrN(yr*vec2(8.,.42));
   float yrBand=1.-smoothstep(.18,1.86+yrA*1.2,yr.y);
   float yrDust=yrN(yr*vec2(2.6,.17))*.68+yrB*.32;
   diffuseColor.rgb*=mix(vec3(1.03,1.02,.995),vec3(.84,.86,.845),yrDust*${fired?'.557':'1.'});
   diffuseColor.rgb*=1.0-.33*yrBand*(.27+yrA)-.15*pow(yrB,3.0)*(1.-smoothstep(14.,99.,yrD));
   `)
  if(fired)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   #ifdef USE_NORMALMAP
    roughnessFactor=texture2D(normalMap,vNormalMapUv).a;
   #endif
   `)
 }
 m.customProgramCacheKey=()=>'Weathered masonry 4 '+fired
}

function roomGlass(){
 // A view ray exits a recess through a real side wall, ceiling or back wall.
 // Secondary depth planes generate shelves, desks and slatted shades.
 // No offscreen interior cameras or history buffers.
 const m=new T.MeshStandardMaterial({color:0x293538,metalness:.13,roughness:.295,vertexColors:true})
 m.name='window bays';m.userData.rooms=true
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec2 roomScale; varying vec2 rmSize; varying vec2 rmUV;\n'+s.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    rmSize=roomScale;
    rmUV=uv/max(roomScale,vec2(.001));
  `)
  s.fragmentShader=`
    varying vec2 rmSize; varying vec2 rmUV;
    float rk(vec2 p){vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
    float rmBar(float x,float a,float w,float aa){return 1.-smoothstep(w,w+aa,abs(x-a));}
    float rmBand(float x,float w,float aa){return 1.-smoothstep(w,w+aa,abs(fract(x+.5)-.5));}
    vec3 roomRadiance(vec3 v,vec3 n,vec2 uv,vec2 size,vec3 key){
      vec3 t=vec3(n.z,0.,-n.x);
      vec3 ray=vec3(-dot(t,v),-v.y,max(.015,dot(v,n)));
      vec3 p=vec3((uv-.5)*size,0.);
      vec3 bound=vec3(size.x*.56+.76,size.y*.5+.55,3.6+key.x*2.25);
      vec3 farHit=(bound-sign(ray)*p)/max(vec3(.0001),abs(ray));
      float tHit=min(farHit.x,min(farHit.y,farHit.z));
      vec3 hit=p+ray*tHit;
      vec2 st=vec2(farHit.x<=tHit?hit.z:hit.x,hit.y);
      float lit=step(.705,key.g);
      vec3 plaster=mix(vec3(.022,.036,.043),vec3(.126,.106,.071),lit)*(.63+.67*key.b);
      vec3 r=plaster;
      if(farHit.y<=tHit){
        float sky=step(.0,hit.y);
        vec2 grid=hit.xz*vec2(.81,.73);
        r*=mix(.33,.95,sky);
        r*=.85+.15*step(.04,min(fract(grid.x),fract(grid.y)));
        vec2 light=abs(fract(hit.xz*vec2(.44,.49)+.53)-.5);
        r+=lit*sky*vec3(.97,.901,.664)*step(light.x,.238)*step(light.y,.043);
      }else{
        float shelf=step(hit.y,bound.y*.49)*step(.723,key.x);
        vec2 board=abs(st-vec2(0.,.18));
        float framed=step(board.x,1.44)*step(board.y,.69)*step(.42,key.g);
        r=mix(r,vec3(.019,.044,.038),framed*.89);
        vec2 book=st*vec2(8.9,2.82);
        float tint=rk(floor(book)+key.x*4.9);
        vec3 row=mix(vec3(.055,.023,.009),mix(vec3(.083,.124,.136),vec3(.19,.072,.028),tint),step(.1,fract(book.x))*step(.17,fract(book.y))*step(fract(book.y),.85+.13*tint));
        r=mix(r,row*(.34+.36*lit),shelf*.94);
        r*=1.0-.42*step(.91,fract(st.x*.41));
        r*=.47+.53*smoothstep(.0,.36,bound.y-abs(hit.y));
      }
      vec2 desk=p.xy+ray.xy*1.13/ray.z;
      float bn=step(abs(desk.x),bound.x*.95)*step(abs(desk.y+size.y*.43),.064);
      float monitor=step(abs(desk.x-.2),.29)*step(abs(desk.y+size.y*.39-.28),.17);
      r=mix(r,vec3(.013,.015,.013),min(1.,bn+monitor));
      return r;
    }
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 rmV=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
    vec3 rmN=inverseTransformDirection(normal,viewMatrix);
    vec2 uv=clamp(rmUV,0.,1.);
    float rmDist=length(vViewPosition);
    float fade=1.-smoothstep(46.,114.,rmDist);
    vec2 aa=max(fwidth(uv),vec2(.0004));
    vec2 u=min(uv,1.-uv);
    vec3 rmKey=vColor.rgb;
    float glow=step(.705,rmKey.g);
    float edge=min(u.x*rmSize.x,u.y*rmSize.y);
    float rim=1.-smoothstep(.044,.045+max(aa.x,aa.y)*1.4,edge);
    float bays=rmSize.x>13.?12.:clamp(floor(rmSize.x/1.22+.79),1.,7.);
    float stems=rmBand(uv.x*bays,.024*bays/rmSize.x,aa.x*bays*.72);
    float rail=rmBar(uv.y,rmKey.b<.53?.72:.37,.024/rmSize.y,aa.y)*step(.17,rmKey.r);
    vec3 rmOut=mix(vec3(.027,.042,.055),vec3(.146,.109,.064),glow)*(.69+rmKey.z*.36);
    if(rmDist<114.)rmOut=mix(rmOut,roomRadiance(rmV,rmN,uv,rmSize,rmKey),fade);
    float lines=uv.y*rmSize.y*12.8;
    float pleats=.52+.48*cos(6.283185*lines)*max(0.,1.-fwidth(lines)*2.0);
    float shade=step(1.-pow(rmKey.x,2.6)*.92,uv.y);
    vec3 rmBlind=mix(vec3(.081,.095,.089),vec3(.195,.172,.111),glow);
    rmOut=mix(rmOut,rmBlind*(.78+.39*pleats),shade*.88);
    float sill=1.-smoothstep(.017,.021+aa.x*1.6,abs(edge-.066));
    float frm=max(max(rim,rail),stems);
    vec3 metal=mix(vec3(.046,.041,.035),vec3(.41,.414,.4),step(.53,rmKey.b));
    metal*=.65+.35*max(0.,rmN.z);
    rmOut=mix(rmOut*(.61+.39*smoothstep(0.,.18,edge)),metal,frm*.92);
    rmOut+=vec3(.081,.086,.078)*sill*fade;
    outgoingLight=rmOut+outgoingLight*.21;
    #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'Yoshida classroom volume 3.2'
 return m
}

// Mid-distance neighbourhoods retain the surveyed plan (incl. courtyards).
// Road paint and the height shadow of each block are calculated offline.
import * as T from 'three'
import {unpack} from './offline.js'
import {rng} from './space.js'
import {haze} from './air.js'
const {PI,sin,cos,hypot,abs,floor,max,min,round}=Math
export const streetAtlas=`
uniform sampler2D streetSheet;
uniform vec4 streetExtent;
vec3 litGround(vec3 col,vec2 pos,float gain){
 vec2 local=(pos-streetExtent.xy)*streetExtent.zw;
 vec2 factor=smoothstep(vec2(.0),vec2(.024),min(local,1.-local));
 vec4 p=texture2D(streetSheet,local);
 float farEdge=gain*factor.x*factor.y;
 float lawn=smoothstep(.295,.39,p.a);
 float wood=smoothstep(.487,.61,p.a);
 float water=smoothstep(.76,.989,p.a);
 float road=smoothstep(.178,.725,p.g);
 vec3 open=mix(col,vec3(.218,.193,.146),smoothstep(.104,.182,p.a));
 vec3 grass=mix(vec3(.129,.184,.064),vec3(.075,.119,.049),wood);
 grass=mix(grass,vec3(.107,.175,.19),water);
 open=mix(open,grass,lawn);
 vec3 lane=mix(vec3(.217,.201,.174),vec3(.089,.097,.104),smoothstep(.419,.91,p.g));
 open=mix(open,lane,road);
 open+=vec3(.122,.117,.102)*p.b;
 open*=vec3(1.-.796*p.r,1.-.737*p.r,1.-.596*p.r);
 return mix(col,open,farEdge);
}
`
export function streetLayer(c,data,own){
 if(!data.border)return {}
 const {res:[w,h,l,t,s,q],data:raw}=data.border
 const sheet=new T.DataTexture(unpack(raw),w,h,T.RGBAFormat)
 sheet.minFilter=T.LinearMipmapLinearFilter;sheet.magFilter=T.LinearFilter;sheet.generateMipmaps=true
 sheet.needsUpdate=true;sheet.anisotropy=4
 own.push(sheet)
 const uniforms={streetExtent:{value:new T.Vector4(l,t,1/s,1/q)},streetSheet:{value:sheet}}
 if(c.streetBase){
   const m=c.streetBase,old=m.onBeforeCompile,key=m.customProgramCacheKey()
   m.onBeforeCompile=function(s,r){
    old.call(m,s,r)
    Object.assign(s.uniforms,uniforms)
    s.fragmentShader=streetAtlas+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
     float outside=max(max(-walkWorld.z-357.,walkWorld.x+walkWorld.z*.159-258.),max(-walkWorld.x-353.,walkWorld.z-67.));
     outside=max(outside,min(-walkWorld.x-226.,walkWorld.z+88.));
     outside=max(outside,min(walkWorld.x-127.,walkWorld.z-46.));
     outside=max(outside,min(-walkWorld.x-276.,-walkWorld.z-317.));
     // Tint the albedo. Replacing outgoingLight made the contact field,
     // passing shadows and the individual joints disappear at the perimeter.
     if(outside>0.){
      vec3 original=diffuseColor.rgb;
      vec3 tinted=litGround(original,walkWorld.xz,1.);
      vec3 relief=clamp(original*4.45+vec3(.235,.297,.348),.618,1.38);
      diffuseColor.rgb=mix(original,tinted*relief,smoothstep(0.,6.,outside)*.907);
     }
     #include <roughnessmap_fragment>`)
   }
   m.customProgramCacheKey=()=>key+'-street-atlas'
 }
 return uniforms
}

// Scaled architectural modules, not identical rows of black rectangles.
// Wall colours vary by lot. Top lights and AC louvres are filtered with
// screen-space derivatives to avoid crawling when walking or flying.
export const outerFinish=`
 float squareLight(vec2 u,vec2 b,vec2 deriv){
   vec2 m=1.-smoothstep(b-deriv*.47,b+deriv*.47,abs(u));return m.x*m.y;
 }
 vec3 buildingFinish(vec3 where,vec3 color,vec3 plane,vec2 dims,vec3 stats,float d){
   float seed=stats.y;
   float large=step(2.89,stats.z);
   float storyH=mix(3.04,3.69,large);
   float count=max(1.,floor(dims.x/mix(2.312,4.166,fract(seed*13.4))+.52));
   float floors=max(1.,floor((dims.y-stats.x*.72)/storyH+.573));
   vec2 st=vec2(plane.x*count/dims.x,plane.y*floors/max(2.56,dims.y-stats.x*.72));
   vec2 fw=clamp(fwidth(st),vec2(.0002),vec2(.85));
   float fade=1.-smoothstep(.237,1.21,max(fw.x,fw.y));
   if(plane.z<.5){
    vec2 bay=fract(st)-vec2(.5,.557);
    float shift=fract(seed*37.8);
    float v=cityHash(floor(st)+seed*49.39);
    float colId=cityHash(vec2(floor(st.x),seed));
    vec2 span=mix(vec2(.176,.201),vec2(.411,.295),vec2(shift,fract(seed*3.714)));
    span.x*=1.-step(.912,colId)*.592;
    float use=step(.15,plane.y)*step(plane.y,dims.y-stats.x*.72-.166);
    float opening=squareLight(bay,span,fw)*use;
    float recess=squareLight(bay-vec2(.019,-.048),span+vec2(.027,.057),fw)*use;
    float voidMask=squareLight(bay,span-vec2(.027,.033),fw);
    float divider=squareLight(bay,vec2(.013,.374),fw)*step(.246,span.x);
    float curtain=step(.237+.306*v,bay.y+.255)*step(.61,v);
    vec3 pane=mix(vec3(.032,.045,.052),vec3(.199,.26,.27),v*.76+bay.y*.31);
    pane=mix(pane,vec3(.243,.227,.184),curtain*.76);
    pane=mix(pane,vec3(.422,.349,.202),step(.924,v));
    vec3 trim=mix(vec3(.074,.073,.067),vec3(.422,.434,.413),step(.471,fract(seed*3.13)));
    vec3 glass=mix(trim,pane,voidMask*(1.-divider*.72));
    color*=.89+.11*colId;
    color*=mix(.61,1.,smoothstep(.0,5.1,plane.y));
    color*=.88+.12*fade;
    color*=1.-fade*.472*recess;
    color=mix(color,glass,opening*fade*.961);
    float lintel=1.-smoothstep(.0,.076+fw.y,abs(bay.y+.342));
    color*=1.-.447*lintel*fade*step(.526+large*.051,fract(seed*3.51));
    float piers=1.-smoothstep(.023,.061+fw.x,abs(abs(bay.x)-.5));
    color=mix(color,color*1.275,piers*step(.571,seed)*large*fade);
    float cap=1.-smoothstep(.134,.481,dims.y-plane.y-stats.x*.72);
    color=mix(color,color*.432,cap);
    float slot=squareLight(bay+vec2(.284,.346),vec2(.114,.084),fw);
    color=mix(color,vec3(.389,.413,.41),slot*fade*step(.784,v)*.72);
   }else{
    float c=cell(where.xz*vec2(.99,1.077));
    float tile=1.-smoothstep(.023,.112+fw.x,abs(fract(plane.x*2.821)-.5));
    color*=.872+.216*c-.257*tile*fade;
   }
   return color;
 }
`
export function peripheralBlocks(data,mesh,material,functions){
 if(!data.border)return
 const b=unpack(data.border.lots),buf=new DataView(b.buffer,b.byteOffset,b.byteLength)
 const mat=material({
  side:T.DoubleSide,vertexShader:`
   attribute vec3 look,wall;
   varying vec3 where,tint,plane,stats;
   varying vec2 dims;
   void main(){
    tint=color;where=position;
    plane=vec3(uv,wall.x);dims=wall.yz;
    stats=look;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
  vertexColors:true,fragmentShader:`
   varying vec3 where,tint,plane,stats;
   varying vec2 dims;
   ${haze}
   ${functions}
   ${outerFinish}
   void main(){
    vec3 ray=where-cameraPosition;
    float d=length(ray);
    vec3 col=plane.z>1.5?tint:buildingFinish(where,tint,plane,dims,stats,d);
    gl_FragColor=vec4(atmosphereMix(col,ray/max(.021,d),d,where.y),1.);
    #include <colorspace_fragment>
   }`
 })
 let offset=0,chunks=new Map()
 const next=()=>{let p=buf.getInt16(offset,true);offset+=2;return p}
 const concrete=[0xb9b3a8,0xdbd6c8,0xc9bca6,0xc0b9b2,0xceb497,0xbab3a6,0xeee8da,0xcccec9,0xa18978,0x978370]
 const colored=[0xa96352,0x965f48,0xb16c4c,0xcbc0aa,0x9a8679,0xb49671,0x925d49]
 const fog=[0x686766,0x545957,0x9b9d9a,0x746d65,0x777571,0x86847b]
 while(offset<b.length){
  const x=next()/16,z=next()/16,base=next()/24,H=next()/24,cat=buf.getUint8(offset++),seed=buf.getUint8(offset++)/256
  const top=base+H,rings=[],n=next(),cell=floor(x/126)*1000+floor(z/126)
  if(!chunks.has(cell))chunks.set(cell,{p:[],c:[],uv:[],f:[],a:[],I:[]})
  const {p,c,uv,f,a,I}=chunks.get(cell),r=rng(floor((x*19341+z*12467)*3817))
  let len=0,line,X,Z,yaw
  for(let k=0;k<n;k++){
   let ring=[]
   for(let j=0,m=next();j<m;j++)ring.push(new T.Vector2(next()/16,next()/16))
   rings.push(ring)
  }
  let pick=list=>list[floor(list.length*r())],tone=new T.Color(pick((cat===3||H>10)&&r()<.319?colored:concrete))
  let roof=new T.Color(pick(fog))
  function vertex(x,y,z,C,ink,k,w,height,u=0,v=0){
   p.push(x,y,z);c.push(min(255,round(C.r*ink*255)),min(255,round(C.g*ink*255)),min(255,round(C.b*ink*255)))
   uv.push(u,v);f.push(k,w,height);a.push(0,seed,cat)
  }
  function quad(x,z,u,v,l,h,hue,ty,relative=0){
   let at=p.length/3,dx=u-x,dz=v-z,w=hypot(dx,dz)
   if(w<.002)return
   let light=.412+max(0,(dx*.494-dz*.528)/w)*1.03
   vertex(x,l,z,hue,light*.65,ty,w,h-base,0,l-base)
   vertex(u,l,v,hue,light*.65,ty,w,h-base,w,l-base)
   vertex(u,h,v,hue,light,ty,w,h-base,w,h-base)
   vertex(x,h,z,hue,light,ty,w,h-base,0,h-base)
   I.push(at,at+1,at+2,at,at+2,at+3)
   if(w>len){len=w;X=(x+u)*.5;Z=(z+v)*.5;yaw=Math.atan2(-dz,dx)}
  }
  let i=0
  for(let ring of rings){
   for(let j=0;j<ring.length;j++){
    let {x:u,y:v}=ring[j],{x:B,y:D}=ring[(j+1)%ring.length]
    quad(u,v,B,D,base-11,top,tone,0)
    if(i===0&&H>9){
     quad(u,v,B,D,top-.011,top+.48,tone,2)
     quad(u,v,B,D,top+.47,top+.552,roof,2)
    }
   }
   i++
  }
  const tri=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)),at=p.length/3
  for(const q of rings.flat())vertex(q.x,top,q.y,roof,1.03,1,22,H,q.x,q.y)
  for(let t of tri)I.push(t[0]+at,t[2]+at,t[1]+at)
  // On a straight run put vent penthouses behind the parapet. Check the
  // four corners against the real polygon so no vent projects into a court.
  if(len>9&&H>7){
   const c=cos(yaw),s=sin(yaw),spot=(u,d)=>[X+u*c-d*s,Z-u*s-d*c]
   const inside=([a,b])=>{
    let hit=false
    for(let ring of rings)for(let j=0;j<ring.length;j++){
     let p=ring[j],q=ring[(j+1)%ring.length]
     if((p.y>b)!==(q.y>b)&&a<p.x+(q.x-p.x)*(b-p.y)/(q.y-p.y))hit=!hit
    }
    return hit
   }
   const W=len
   for(let j=0,n=min(7,max(2,floor(W/6)));j<n;j++){
    let loc=(j+.5-n*.5)*W/n
    let rw=j===0?min(3.346,.379*W/n):.62+r()*.841,rd=j===0?1.976:.664
    let high=top+(j===0?2.572:1.243)
    let corners=[spot(loc-rw,3-rd),spot(loc+rw,3-rd),spot(loc+rw,3+rd),spot(loc-rw,3+rd)]
    if(!corners.every(inside))continue
    const topC=new T.Color(j===0?0xb3afa4:0xc3c7c4)
    for(let k=0;k<4;k++)quad(...corners[k],...corners[(k+1)%4],top,high,topC,2)
    let at=p.length/3
    for(let [x,z] of corners)vertex(x,high,z,topC,1.112,2,22,H)
    I.push(at,at+1,at+2,at,at+2,at+3)
   }
  }
 }
 for(let {p,c,uv,f,a,I} of chunks.values()){
  const g=new T.BufferGeometry()
  for(let [k,v,n] of [['position',p,3],['uv',uv,2],['look',a,3],['wall',f,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
  g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true))
  g.setIndex(I);g.computeBoundingSphere()
  mesh(g,mat).name='Kyoto / campus perimeter'
 }
}

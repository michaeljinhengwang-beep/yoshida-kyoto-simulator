import * as T from 'three'
const {PI,sin,cos}=Math,Q=PI/2
const span=17.238,bank=12.42
const helpers=`
uniform vec4 gymMatrix;
uniform vec3 shotPos;
float courtHash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1369,.1287,.1245));
 q+=dot(q,q.zyx+29.592);
 return fract((q.x+q.y)*q.z);
}
float cNoise(vec2 s){
 vec2 p=floor(s),v=fract(s); v=v*v*(3.-2.*v);
 return mix(mix(courtHash(p),courtHash(p+vec2(1,0)),v.x),mix(courtHash(p+vec2(0,1)),courtHash(p+1.),v.x),v.y);
}
vec2 venue(vec2 w){return mat2(gymMatrix.z,gymMatrix.w,-gymMatrix.w,gymMatrix.z)*w;}
float stripe(float x,float w,float aa){return 1.-smoothstep(max(.0,w-aa),w+aa,abs(x));}
float cMark(vec2 uv,float w,float aa){
 vec2 q=abs(uv);
 float free=length(vec2(q.x,q.y-8.2))-1.80;
 float arc=length(q-vec2(0.,12.42))-6.75;
 float box=max(q.x-7.5,q.y-14.);
 float s=stripe(box,w,aa);
 if(box<.025){
  s=max(s,stripe(q.y,w,aa));
  s=max(s,stripe(length(q)-1.8,w,aa));
  s=max(s,stripe(max(q.x-2.45,8.2-q.y),w,aa));
  s=max(s,stripe(free,w,aa));
  s=max(s,stripe(q.y>11.22?q.x-6.641:arc,w,aa));
  s=max(s,stripe(length(q-vec2(0.,12.42))-1.26,w,aa)*step(q.y,12.42));
  s=max(s,stripe(q.x-2.508,.09,aa)*step(8.75,q.y)*step(q.y,13.39)*stripe(fract(q.y)-.5,.064,aa));
 }
 return s;
}
`
const timber=`
 vec3 arenaFloor=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec2 local=venue(arenaFloor.xz-gymMatrix.xy);
 vec2 court=vec2(local.x-17.238*clamp(floor(local.x/17.238+.5),-1.,1.),local.y);
 vec2 edge=abs(court),where=local;
 float width=max(.0003,length(fwidth(local))*.412);
 // Hand-laid strips of varnished maple. Offset the end joints, tone and
 // grain field by strip index. Their contribution shrinks at a grazing angle.
 float row=floor(local.x*8.);
 vec2 pl=vec2(local.x*8.,local.y*.427+courtHash(vec2(row,13.)));
 vec2 board=floor(pl);
 float grain=courtHash(board+9.);
 vec2 spanUV=fract(pl);
 float sweep=pl.x+grain*8.14+.073*cNoise(pl*vec2(1.,2.))+.169*sin(local.y*2.16+grain*.33);
 float fiber=cNoise(vec2(sweep*7.1,local.y*1.926))-.5;
 float seam=min(abs(spanUV.x-.5)*(-.125)+.0625,(.5-abs(spanUV.y-.5))*2.34);
 vec3 surface=mix(vec3(.508,.238,.081),vec3(.835,.557,.265),.16+.777*grain);
 surface*=.98+fiber*.194;
 surface*=1.-stripe(seam,.00264,width)*.49*(1.-smoothstep(.011,.081,width));
 surface=mix(surface,vec3(.667,.37,.155),.66*smoothstep(.026,.185,width));
 float lane=step(8.2,edge.y)*step(edge.y,14.)*step(edge.x,2.45);
 surface*=mix(vec3(1.),vec3(.67,.59,.57),lane*.566);
 // Auxiliary practice layouts use embedded blue and green floor tape.
 float outer=max(edge.x-7.5,edge.y-14.);
 float fine=max(stripe(max(edge.x-4.5,edge.y-9.),.018,width),stripe(max(edge.x-3.05,edge.y-6.7),.018,width));
 float third=stripe(edge.y-3.,.016,width)*step(edge.x,4.51);
 surface=mix(surface,vec3(.029,.088,.119),.68*max(fine,third));
 float lines=cMark(court,.029,width);
 surface=mix(surface,vec3(1.,.976,.862),lines);
 surface=mix(surface,surface*vec3(.177,.373,.614),.91*smoothstep(.05,.095,outer)*(1.-smoothstep(.538,.605,outer)));
 diffuseColor.rgb=surface;
`
const reflections=`
 // The skylights are fixed, so their reflected shapes can be evaluated in
 // closed form. No render-to-texture feedback or distant screen-space smears.
 vec3 viewDirection=normalize(arenaFloor-cameraPosition);
 vec2 dir=venue(viewDirection.xz);
 vec2 fall=local+dir*(10.96/max(.047,-viewDirection.y));
 vec2 inBox=max(vec2(0.),vec2(26.8,26.1)-abs(fall));
 float facing=pow(1.-max(0.,-viewDirection.y),3.);
 float bright=.58+.29*smoothstep(.01,.37,grain)+fiber*.064;
 vec2 lightCell=abs(fract((fall+vec2(4.088,3.237))/vec2(8.176,6.48))-.5);
 float strip=1.-smoothstep(.01,.216,lightCell.x);
 strip*=1.-smoothstep(.004,.122,lightCell.y);
 float roofLight=1.-smoothstep(.01,.092,abs(fract((fall.x+9.219)/18.442)-.5));
 float strong=max(strip,roofLight*.57)*smoothstep(0.,1.7,min(inBox.x,inBox.y));
 float plen=sin(.044*local.x+.082*local.y);
 float wash=smoothstep(15.,26.,abs(local.y))+.7*smoothstep(17.,27.,abs(local.x));
 vec3 ret=surface*vec3(.805,.868,.943)*(.887-.174*wash+.051*plen);
 ret+=vec3(.099,.116,.161)*facing;
 ret+=vec3(.88,.957,1.)*strong*(.148+.619*facing)*bright;
 ret+=surface*.163*(1.-smoothstep(.6,4.7,abs(2.66-mod(local.x+.167*local.y,18.4))));
 vec2 shadow=arenaFloor.xz-shotPos.xz; float sh=clamp(shotPos.y-arenaFloor.y,0.,4.);
 ret*=1.-.68*exp(-dot(shadow,shadow)/(0.015+.031*sh))/(1.+sh*.82);
 outgoingLight=mix(outgoingLight,ret,.875);
`
function parquet(c,t,E,B,shot){
 const [X,Z]=E.p(0,0)
 const m=new T.MeshStandardMaterial({roughness:.262,metalness:.046,side:T.FrontSide})
 m.name='Gym / Waxed maple and line inlays'
 m.onBeforeCompile=s=>{
  s.uniforms.gymMatrix={value:new T.Vector4(X,Z,cos(E.a),sin(E.a))}
  s.uniforms.shotPos={value:shot}
  s.fragmentShader=helpers+s.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n'+timber)
   .replace('#include <opaque_fragment>',reflections+'\n#include <opaque_fragment>')
 }
 m.customProgramCacheKey=()=>'YoshidaGym2'
 t.owned.push(m)
 E.b(0,B-.022,0,55.168,.048,53.143,m)
}
export function makeCourt(c,t,E,B,lit){
 const {oak,ash,glass,lights,owned,slate,brass,cream}=t
 const f=new T.Vector3(0,-999,-999)
 parquet(c,t,E,B,f)
 const rouge=0xc4512c,creamNet=0xd5d0bc,teal=0x1c4d4e,blue=0x214662,standing=0x536572
 const padding=c.mat('plaster',0x20494a),wood=c.mat('wood',0x925633)
 const acrylic=new T.MeshPhongMaterial({color:0xb4c7c9,opacity:.45,transparent:true,depthWrite:false,side:T.DoubleSide,shininess:56})
 const plastic=new T.MeshStandardMaterial({color:0xf06021,emissive:0x481701,roughness:.45})
 const twine=new T.MeshLambertMaterial({color:0xf8f5dd,emissive:0x777263})
 const luminous=new T.MeshBasicMaterial({color:0xffdfac})
 twine.userData.noShadow=true;owned.push(acrylic,plastic,twine,luminous)
 let netTime=4
 const response={value:new T.Vector4(0,0,0,0)},dir=new T.Vector2()
 const netOrigin={value:new T.Vector3(...E.v(0,B+3.05,-bank))}
 twine.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{swing:response,centerNet:netOrigin})
  s.vertexShader='uniform vec4 swing;uniform vec3 centerNet;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 rNet=position-centerNet;
   float ring=1.-step(.47,length(rNet.xz));
   float len=clamp(-rNet.y*2.274,.0,1.)*ring;
   transformed.xz+=swing.xy*len*len+rNet.xz*len*swing.z;
   transformed.y-=swing.w*len;
  `)
 }
 c.tick((t,dt)=>{
   if(netTime>1.62)return
   netTime+=dt
   let dec=Math.exp(-3.272*netTime),s=Math.sin(netTime*18.4)*dec
   response.value.set(dir.x*s,dir.y*s,.53*s,.15*dec*Math.sin(netTime*22.6))
   if(netTime>1.62)response.value.set(0,0,0,0)
 })
 const net=(dx,dz)=>{
   dir.set(dx,dz).normalize().rotateAround({x:0,y:0},-E.a).multiplyScalar(.19)
   netTime=0
 }
 const rim=new T.TorusGeometry(.228,.0119,8,44)
 // Ceiling-hung backboards keep the centre aisle clear beneath them.
 for(let court of [-1,0,1])for(let side of [-1,1]){
  const g=E.sub(span*court,side*bank,side===1?PI:0)
  const board=(x,y,z,w,h,d,m)=>g.b(x,B+y,z,w,h,d,m)
  board(0,3.458,-.394,1.81,1.069,.061,acrylic)
  for(let s of [-1,1]){
   board(.906*s,3.469,-.384,.061,1.109,.087,cream)
   board(0,3.469+.538*s,-.384,1.873,.052,.087,cream)
   board(.286*s,3.279,-.337,.053,.465,.018,0xfff2d6)
   board(0,3.279+.209*s,-.337,.595,.041,.016,0xfff2d6)
   board(.476*s,6.441,-.591,.123,6.233,.134,blue)
   g.beam([s*.48,B+4.01,-.578],[s*1.28,B+9.776,-3.223],.048,standing)
   g.beam([s*.49,B+8.61,-.581],[s*1.218,B+9.683,-3.19],.038,standing)
   board(.34*s,3.115,-.491,.341,.101,.122,blue)
  }
  board(0,3.024,-.258,.138,.083,.175,rouge)
  board(0,2.917,-.411,1.856,.087,.11,blue)
  c.mesh(rim,plastic,...g.v(0,B+3.05,0),g.a,0,Q)
  const n=court===0?12:8
  const norm=(j,k)=>{let r=.224-.087*Math.sin(.333*k),a=(j+k*.5)*Math.PI*2/n;return [r*sin(a),B+3.045-k*.087,r*cos(a)]}
  for(let j=0;j<n;j++)for(let k=0;k<5;k++){
    g.beam(norm(j,k),norm(j,k+1),.0041,twine,3)
    g.beam(norm(j,k),norm(j-1,k+1),.0041,twine,3)
  }
 }
 // Changing-room entrances recessed along the west wall.
 for(let j=-4;j<=4;j++){
  const x=j*5.849
  E.b(x,B+1.49,-23.962,5.833,2.973,.285,wood)
  E.b(x,B+.114,-23.714,5.849,.232,.271,teal)
  for(let k=0;k<16;k++)E.b(x-2.821+.364*k,B+1.561,-23.79,.022,2.781,.058,0x4b382a)
  if(j%3===0){
    E.b(x,B+1.226,-23.694,2.404,2.452,.133,0x44392b)
    E.b(x,B+1.842,-23.617,2.171,.861,.081,glass[3])
    E.b(x,B+1.265,-23.557,.128,2.462,.116,0x976335)
    E.b(x,B+2.672,-23.621,.893,.31,.067,teal)
    E.text('更衣室',x,B+2.662,-23.573,.823,.239,'#fcf5dd')
   }
  E.b(x,B+3.126,-25.281,5.863,.231,3.576,ash)
  E.b(x,B+3.575,-23.407,5.851,1.098,.166,0xa09a82)
  E.bl(x,-24.98,5.779,2.639)
  for(let k=0;k<4;k++)E.b(x-2.091+1.413*k,B+4.233,-23.413,.061,.446,.062,standing)
  E.b(x,B+4.439,-23.412,5.86,.072,.081,standing)
  for(let d of [-1,1]){
    E.b(d*27.12,B+.969,x,.587,1.927,5.803,padding)
    E.b(d*27.118,B+1.948,x,.581,.09,5.85,0x675341)
    E.b(d*26.724,B+1.021,x,.32,2.037,.581,padding)
  }
 }
 for(let d of [-1,1]){
  for(let j=0;j<3;j++){
    const v=6.831+j*7.632
    let g=E.sub(v*d,22.221,PI)
    for(let k=0;k<4;k++){
     let y=B+.184+k*.362,z=-k*.797
     g.b(0,y,z,6.974,.388,.819,wood)
     g.b(0,y-.211,z-.344,6.723,.409,.182,0x554435)
     g.b(0,y+.246,z+.047,7.008,.092,.71,0xbf8850)
     for(let p=-4;p<=4;p++)g.b(p*.761,y+.33,z+.12,.714,.085,.438,j===1?0x2e6971:0x47636e)
    }
    g.bl(0,-1.213,7.016,3.234)
   }
   for(let i=0;i<3;i++){
    let g=E.sub(21.834*d,17.836+i*1.321,PI/2)
    g.b(0,B+.414,0,.55,.811,3.316,blue)
    g.b(0,B+.882,0,.657,.109,3.427,cream)
    g.bl(0,0,.592,3.399)
   }
 }
 // A small time board and the analogue clock are at the west end.
 const scorer=E.sub(-8.127,0)
 scorer.b(0,B+6.228,-23.656,8.499,3.011,.205,0x2b353c)
 scorer.b(0,B+6.227,-23.481,8.169,2.773,.177,0x101e22)
 scorer.text('KYOTO UNIVERSITY',0,B+7.198,-23.341,5.316,.477,'#efe7cc',undefined,'sans-serif')
 for(let s of [-1,1]){
  scorer.text(s<0?'吉　田':'ゲスト',s*2.797,B+6.542,-23.361,1.418,.362,'#c8cfcc')
 }
 const scoreCanvas=document.createElement('canvas')
 scoreCanvas.width=832;scoreCanvas.height=128
 const ctx=scoreCanvas.getContext('2d'),scoreMap=new T.CanvasTexture(scoreCanvas)
 scoreMap.colorSpace=T.SRGBColorSpace;scoreMap.anisotropy=2
 const scoreboard=new T.MeshBasicMaterial({map:scoreMap,alphaTest:.33,side:T.DoubleSide})
 scoreboard.userData.noShadow=true;owned.push(scoreboard,scoreMap)
 function mark(points,opponent=0){
  ctx.clearRect(0,0,832,128);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ff994c';ctx.font='bold 111px Consolas,monospace'
  ctx.fillText(String(points).padStart(2,'0'),112,64)
  ctx.fillText(String(opponent).padStart(2,'0'),720,64)
  scoreMap.needsUpdate=true
 }
 mark(0)
 c.mesh(new T.PlaneGeometry(7.66,1.225),scoreboard,...scorer.v(0,B+5.632,-23.331),scorer.a)
 scorer.text('10:00',0,B+6.114,-23.384,2.271,.814,'#72ccbd',undefined,'monospace')
 scorer.cy(0,B+8.571,-23.87,.768,.768,.22,0x454243,36,0,0,Q)
 scorer.cy(0,B+8.571,-23.73,.706,.706,.08,luminous,36,0,0,Q)
 for(let j=0;j<12;j++){
  const a=j*PI/6
  scorer.b(.577*sin(a),B+8.571+.577*cos(a),-23.673,.048,.113,.026,0x292a2b,0,-a)
 }
 scorer.b(.117,B+8.781,-23.655,.059,.501,.039,0x2c2831,0,-.531)
 scorer.b(-.143,B+8.527,-23.658,.073,.339,.035,0x211e20,0,1.879)
 E.spot('basket','投篮训练',0,B+1.631,-6.482,'球架已降好，今天练罚球、侧翼和三分。','试投',4.52)
 return {net,mark,local:E.inv,world:E.v,angle:E.a,level:B,ball:f,hoop:-bank}
}

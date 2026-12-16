import {weather} from './campusSeason.js'
import {diningRoom,dining,notice} from './camphora.js'
import {seimon} from './seimon.js'
// Yoshida main campus. Local ENU from the main gate, 35.0253874 N 135.7808942 E.
// Footprints, landscaping and lane traces adapted from © OpenStreetMap contributors, ODbL.
// Architectural detailing from Kyoto University visitor & photographic references, see CREDITS.txt.
import {dressed} from './cladding.js'
import {masonry} from './masonry.js'
import {roomEmitters} from './luminaires.js'
import {mainLibrary} from './kulib.js'
import {grounds} from './grounds.js'
import {canopy} from './zelkova.js'
import {hardscape} from './hardscape.js'
import {academics} from './academic.js'
import {yards} from './autumn.js'
import * as T from 'three';
import {analysisBoard,finishes} from './folio.js'
import {upperLibrary} from './upperLibrary.js'
import {libraryRooms} from './campusLibrary.js';
import {izumidono} from './izumi.js'
import {westCampus} from './campusWest.js';
import {northCampus} from './campusNorth.js';

export default function build(c) {
  const PI=Math.PI, Q=PI/2, A=.058, {sin,cos,abs,max,min,hypot}=Math;
  let seed=1925;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const clamp=x=>min(1,max(0,x)), both=[-1,1];
  const stonework=[]
  const dryStone=(col,kind='dressed',base='concrete')=>{
    let m=dressed(kind,col)
    if(!m)return c.mat(base,col)
    stonework.push(m);return m
  }
  const ash=dryStone(0xb4afa6), trim=c.mat('plaster','#ece5d2'), marble=dryStone(0xe1dacb,'cutgrain'),
    granite=dryStone(0xa29f98,'basalt','stone'), honey=c.mat('wood','#a36f42'), oak=c.mat('wood','#684431'), slate=c.mat('concrete','#686765'),
    umber=c.mat('darkwood','#493023'), clay=c.mat('brick','#a06343'), terra=c.mat('concrete','#bc926c'),
    bronze=0x403d32, brass=0xb18c4d, pine=0x233937, shade=0x38352f, cream=0xe8dfc7, ink='#25363b', gold='#ecdcad';
  const lights=new T.MeshBasicMaterial({color:0xffefbb});
  const glass=[0x374d57,0x3c5159,0x475e68,0x38515c,0x536872,0x404f56,0x655f54].map(color=>c.mat('glass',color));
  const pane=()=>glass[Math.floor(rnd()*glass.length)];
  // Glazing uses a view-dependent sky and a coarse reflected tree line. A second
  // layer of blinds varies by bay. This avoids an extra reflection-camera pass.
  const owned=[lights,...stonework], handPaint=new T.MeshBasicMaterial({color:0x182022});
  owned.push(handPaint);
  function sashGlass(){
    const material=new T.MeshStandardMaterial({color:0x31444d,metalness:.19,roughness:.29});
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 campusPos;\n'+shader.vertexShader.replace('#include <project_vertex>',[
        'campusPos=(modelMatrix*vec4(transformed,1.)).xyz;','#include <project_vertex>'
      ].join('\n'));
      shader.fragmentShader=[
        'varying vec3 campusPos;',
        'float campusRand(vec2 v){vec3 r=fract(vec3(v.xyx)*.1031);r+=dot(r,r.yzx+33.33);return fract((r.x+r.y)*r.z);}',
        'float campusNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(campusRand(i),campusRand(i+vec2(1,0)),f.x),mix(campusRand(i+vec2(0,1)),campusRand(i+vec2(1)),f.x),f.y);}',
        shader.fragmentShader
      ].join('\n').replace('#include <opaque_fragment>',[
        'vec3 reflDir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);',
        'float fres=1.-abs(dot(normalize(vViewPosition),normal));',
        'vec2 skyUV=vec2(dot(reflDir.xz,vec2(3.7,2.9)),reflDir.y*5.)+campusPos.xy*.074;',
        'float leaf=campusNoise(skyUV*2.)+.42*campusNoise(skyUV*6.)+.23*campusNoise(skyUV*16.)+.12*campusNoise(skyUV*43.);',
        'float mask=smoothstep(.08,.17,leaf*.465-.22-reflDir.y-campusPos.y*.006);',
        'vec3 sky=mix(vec3(.35,.409,.401),vec3(.098,.224,.372),smoothstep(-.06,.56,reflDir.y));',
        'sky=mix(sky,vec3(.026,.054,.035)+vec3(.037,.046,.011)*leaf*leaf,mask);',
        'vec2 section=floor(vec2(dot(campusPos.xz,vec2(.998,-.058))/3.515+.253,campusPos.y/6.3));',
        'float drop=campusRand(section);',
        'float line=campusPos.y*8.6;',
        'float blind=smoothstep(.25,.31,drop)*smoothstep(6.02-drop*2.8,6.10-drop*2.8,mod(campusPos.y,6.3));',
        'vec3 indoor=mix(vec3(.021,.032,.042),vec3(.28,.229,.168)*(.47+.15*sin(line*6.283)),blind);',
        'float on=smoothstep(.267,.37,drop)*(.933+.054*sin(line*6.28));',
        'vec3 glow=vec3(.44,.273,.097)*on+vec3(.013,.024,.043);',
        'indoor=mix(indoor,glow,min(1.,yDay.z+.61*yDusk));',
        'outgoingLight=indoor*.74+sky*(.244+.425*fres)*(1.-.928*yDay.z)+outgoingLight*.41;',
        '#include <opaque_fragment>'
      ].join('\n'));
    };
    owned.push(material);return material
  }
  const french=sashGlass();
  function softMaterial(strength,round){
    const n=96,d=new Uint8Array(n*n*4);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const u=abs((i+.5)/n*2-1),v=abs((j+.5)/n*2-1),o=(j*n+i)*4;
      const edge=round?hypot(u,v):max(u,v);
      const t=clamp((1-edge)/(round?.89:.36));
      d[o]=32;d[o+1]=20;d[o+2]=10;d[o+3]=255*t*t*(3-2*t)*strength;
    }
    const map=new T.DataTexture(d,n,n);map.colorSpace=T.SRGBColorSpace;map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
    const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    m.userData.noShadow=true;owned.push(m,map);return m
  }
  const soft=softMaterial(.39,true),edgeShade=softMaterial(.45,false);
  function occlude(f,x,y,z,w,d,boxy=false,front=false){
    const g=new T.PlaneGeometry(w,d);
    if(!front)g.rotateX(-Q);
    c.mesh(g,boxy?edgeShade:soft,...f.v(x,y,z),f.a)
  }
  const stroke=0x5b5448;
  // The Takeda building has stack-bonded glazed facing rather than a red brick running bond.
  function ceramic(){
    const n=512, data=new Uint8Array(n*n*4), variations=Array.from({length:512},()=>rnd()*18-9);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      let t=variations[(j>>4)*16+(i>>5)]+(rnd()-.5)*10, k=(j*n+i)*4;
      if(!(i%32)||!(j%16)) t-=25;
      if((j%16===1)||(i%32===1)) t+=12;
      data[k]=137+t;data[k+1]=85+t;data[k+2]=62+t;data[k+3]=255;
    }
    const map=new T.DataTexture(data,n,n);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/3.2,1/3.2);
    map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true;
    return new T.MeshStandardMaterial({map,roughness:.76,bumpMap:map,bumpScale:.035});
  }
  const russet=dressed('azuki',0x79504a)||ceramic();
  if(!russet.userData.relief){russet.userData.scale=1;owned.push(russet.map)}
  else {
    // Skip the fallback ceramic's 512+512² LCG draws without evaluating
    // the pixels. Identical planted positions with either decoder.
    let a=1664525,b=1013904223
    for(let count=512+512*512;count;count>>=1){
      if(count&1)seed=(Math.imul(seed,a)+b)>>>0
      b=Math.imul(b,a+1)>>>0;a=Math.imul(a,a)>>>0
    }
  }
  owned.push(russet)
  const release=c.dispose;
  c.dispose=()=>{for(let m of owned)m.dispose();release.call(c)};
  function frame(X=0,Z=0,a=0){
    const ca=cos(a),sa=sin(a);
    const p=(x,z)=>[X+ca*x+sa*z,Z-sa*x+ca*z], v=(x,y,z)=>[X+ca*x+sa*z,y,Z-sa*x+ca*z];
    function b(x,y,z,w,h,d,m,r=0,t=0,g=0){c.box(...v(x,y,z),w,h,d,m,a+r,t,g)}
    function cy(x,y,z,rt,rb,h,m,n=12,r=0,t=0,g=0){c.cyl(...v(x,y,z),rt,rb,h,m,n,a+r,t,g)}
    const bl=(x,z,w,d,r=0)=>c.block(...p(x,z),w,d,a+r);
    const rect=(x,z,w,d,m)=>c.outline([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p(x+i*w/2,z+j*d/2)),m);
    const text=(s,x,y,z,w,h,fg=ink,bg='transparent',font='serif',r=0)=>c.label(s,...v(x,y,z),w,h,a+r,fg,bg,font);
    const beam=(u,w,r,m,n=8)=>c.beam(v(...u),v(...w),r,m,n);
    const orb=(x,y,z,w,h,d,m,n=10)=>c.ball(...v(x,y,z),w,h,d,m,n);
    const spot=(id,title,x,y,z,desc,act,rad)=>c.spot(id,title,...v(x,y,z),desc,act,rad);
    const sub=(x,z,ang=0)=>frame(...p(x,z),a+ang);
    const inv=(x,z)=>[(x-X)*ca-(z-Z)*sa,(x-X)*sa+(z-Z)*ca];
    return {a,p,v,b,cy,bl,rect,text,beam,orb,spot,sub,inv};
  }
  const W=frame(), H=frame(-2.65,-57.13,A), L=frame(-92.8,-124,Q+A);
  const urbanTree=canopy(c,owned)
  const {box,block,outline,path,bush}=c;
  const plannedTrees=[];
  const tree=(x,z,h,t='broad',y=.045,inBed=false)=>plannedTrees.push([x,y,z,h,t,Math.floor(rnd()*100000),inBed]);
  function polygon(points,y,m){
    // World-space planar texture coordinates keep seams aligned across paths.
    const pts=points.map(([x,z])=>new T.Vector2(x,z));
    const faces=T.ShapeUtils.triangulateShape(pts,[]),geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>[p.x,y,p.y]),3));
    const scale=c.mat(m).userData.scale||1;
    geo.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(p=>[p.x/scale,p.y/scale]),2));
    geo.setIndex(faces.flatMap(([a,b,d])=>[a,d,b]));geo.computeVertexNormals();c.mesh(geo,m,0,0,0);
  }
  const paving=hardscape(c,{frame,owned,polygon})
  c.streetBase=paving.court
  function road(points,w,m='asphalt',y=.012,color='#e6ddc8'){
    const angles=points.slice(1).map(([x,z],i)=>Math.atan2(z-points[i][1],x-points[i][0]));
    const edge=s=>points.map(([x,z],i)=>{
      let a=angles[i]??angles[i-1],b=angles[i-1]??a;
      let j=s*w/(2*max(.6,abs(cos((a-b)/2))))*Math.sign(cos((a-b)/2));
      return [x-j*sin((a+b)/2),z+j*cos((a+b)/2)]
    });
    const surface=m==='asphalt'?(w>6?paving.lane:paving.court):m==='paving'?paving.flags:m
    polygon(edge(1).concat(edge(-1).reverse()),y,surface);path(points,w,color);
  }
  function lawn(points,y=.085){
    polygon(points,y,'grass');outline(points,'#a5ba82');
    points.forEach(([x,z],i)=>{let [u,v]=points[(i+1)%points.length];box((x+u)/2,y*.62,(z+v)/2,hypot(x-u,z-v)+.07,y*1.38,.18,ash,Math.atan2(z-v,u-x))});
  }
  function mass(f,x,z,w,d,h,m=ash,col='#b8997e'){
    f.b(x,h/2,z,w,h,d,m);f.bl(x,z,w,d);f.rect(x,z,w,d,col);
  }
  function board(f,x,z,w,h,y=0){
    f.b(x,y+h*.5+.6,z,w,h,.09,pine);
    for(let i of both)f.b(x+i*(w/2-.07),y+.3,z,.08,.6,.08,pine);
    f.b(x,y+h+.62,z,w+.14,.055,.22,brass);f.bl(x,z,w,.11)
  }
  function stairs(f,w,height,num,len,z=0){
    let step=len/num;
    for(let i=0;i<num;i++){
      let h=height*(num-i)/num,v=z+step*(i+.5);
      f.b(0,h/2,v,w,h,step,granite);
      f.b(0,h-.025,v+.012,w+.05,.05,step+.022,marble);
    }
    for(let i of both)f.b(i*(w/2+.14),height*.55+.14,z+len/2,.29,.32,hypot(len,height),ash,0,0,Math.atan(height/len));
  }
  // Ground, forecourt and the east-west approach along Higashi Ichijo.
  box(-18,-.351,-141,802,.692,538,paving.court)
  polygon([[-347,-217],[-321,-327],[-163,-321],[-204,-130],[-218,-78],[-333,-117],[-359,-169]],.002,paving.dusty)
  road([[-196,-162],[-201,-141],[-205,-117],[-208,-92],[-209,-59],[-210,-36],[-209.7,59.7],[-209,160]],12.3,'asphalt',.015,'#aea89f');
  polygon([[-199,-112],[-145,-349],[28,-345],[301,-337],[244,22],[128,11],[-200,10]],.006,paving.court);
  road([[-191,-159],[-197,-108],[-199,-93],[-202,-36],[-202,132]],3.7,'paving',.017);
  road([[-204,-161],[-208,-143],[-214,-103],[-216,-59],[-217.6,130]],3.3,'paving',.019);
  road([[-292,15],[-210,15],[-105,14.7],[15,14.2],[65,14.12],[94.192,14.663]],8,'asphalt',.021,'#b1aca0');
  road([[-202,8.6],[-102,8.1],[20,7.65],[68,7.64],[91,5.67]],5.45,'paving',.023);
  road([[-202,21.5],[0,20.55],[63,20.17],[90,21.26]],5.4,'paving',.025);
  for(let x=-193;x<83;x+=10){
    let z=x<0?14.33-x*.0038:14.25-x*.002;
    if(x<65)box(x,.031,z,4,.012,.12,cream);
    for(let s of both)box(x,.036,z+s*3.71,10,.014,.11,cream,x<0?.0038:.002);
  }
  for(let j=-17;j<=16;j++)if(j!==1&&j!==2){
    const x=j<-10?-208-(92+j*9)*.174:-209.9+(j*9)*.004;
    box(x,.031,j*9,.145,.015,3.7,cream);
    for(let s of both)box(x+s*5.72,.032,j*9,.1,.014,9,cream,.004);
  }
  for(let x of [-197,-49,0,89.726])for(let i=-4;i<=4;i++)box(x,.039,14.37-x*.002+i*.91,4,.014,.45,cream);
  for(let i=-5;i<=5;i++)for(let z of [6,23])box(-209.9+i*1.05,.037,z,.52,.017,3.7,cream);
  polygon([[-53,-49],[-24,-62],[21,-63],[47,-54],[35,-33],[16,-19],[8,-11],[6,7],[-12,6],[-14,-14],[-35,-27]],.024,paving.flags);
  let streets=[
    [[-52,-49],[-45,-42],[-37,-32],[-29,-28],[-25,-26],[-13,-22],[0,-21],[12,-23],[24,-28],[26,-29],[28,-31],[34,-36],[38,-41],[42,-45],[46,-54]],
    [[-52,-49],[-62,-68],[-66,-79],[-67,-85],[-69,-99],[-71,-125],[-73,-164],[-74,-204]],
    [[46,-54],[51,-69],[54,-84],[56,-96],[58,-107],[60,-114],[61,-115],[58,-167],[58,-172],[59,-175],[58,-201]],
    [[-67,-85],[-76,-85],[-83,-85],[-154,-81],[-169,-82],[-184,-85],[-181,-130]],
    [[-153,-157],[-149,-157],[-87,-163],[-73,-164],[-27,-167],[-11,-168],[18,-169],[21,-170],[42,-171],[58,-172]],
    [[-200,-4],[-184,-5],[-144,-5],[-102,-6],[-95,-6],[-90,-9.2],[-75,-10],[-60,-11],[-41,-17],[-10,-19],[0,-21]],
    [[57,-98],[84,-99],[90,-97],[147,-100]],[[21,-26],[42,-20],[65,-13],[118,-15]],
    [[-52,-49],[-42,-49],[-18,-51],[-2,-52],[15,-53],[41,-54],[46,-54]]
  ];
  streets.forEach((p,i)=>road(p,i===8?4.4:5.7,i<3||i===5||i===7?paving.brick:paving.court,.028+i*.0009));
  road([[-83,-85],[-85,-124],[-87,-163]],3,'paving',.039);
  road([[-71,-125],[-93,-124]],6.7,'paving',.041);
  path([[0,7],[0,-7],[-.85,-21],[-1.4,-30]],7.9);
  paving.forecourt()
  path([[-1.4,-30],[-9,-32],[-14,-38],[-16,-45],[-13,-51],[-8,-55],[-3,-57],[6,-55],[11,-51],[13,-44],[12,-38],[9,-33],[4,-31],[-1.4,-30]],3.1);
  const greens=[
    [[17,-50],[36,-51],[38,-50],[34,-44],[30,-40],[26,-37],[21,-33],[15,-35],[17,-42]],
    [[-21,-47],[-21,-40],[-20,-37],[-17,-33],[-24,-30],[-29,-32],[-35,-37],[-45,-45],[-44,-46]],
    [[-15,-60],[-19,-56],[-32,-55],[-35,-52],[-48,-51],[-50,-54],[-54,-61],[-58,-76],[-56,-79],[-52,-79],[-51,-73],[-26,-74],[-26,-59]],
    [[11,-61],[22,-62],[22,-76],[43,-77],[45,-84],[50,-80],[46,-66],[42,-57],[15,-55]],
    [[-49,-36.47],[-36,-27],[-21,-21],[-44,-20],[-61.227,-13.16],[-71.071,-12.913],[-71.675,-35.019]],
    [[-72.102,-39.986],[-73,-60],[-64,-60],[-57,-45],[-51.637,-41.38]],
    [[-64,-79],[-62,-83],[-56,-84],[-53,-77],[-54,-72],[-61,-70]],
    [[15,-17],[33,-19],[52,-14],[62,-10],[59,3],[17,4]],
    [[-78.469,-89],[-74.11,-89],[-75.265,-104.742],[-79.288,-104.627]],
    [[-82.41,-129.78],[-79.411,-130.18],[-80.803,-154.373],[-83.121,-154.294]],
    [[-90,-96],[-87,-96],[-88,-119],[-92,-119]],
    [[-6,-14],[-6,-19],[-29,-16],[-31,-14]]
  ];
  greens.forEach(p=>lawn(p));
  const disc=(r,y,m)=>polygon(Array.from({length:84},(_,i)=>[-2+r*cos(PI*i/42),-40.9+r*sin(PI*i/42)]),y,m);
  disc(15.464,.061,paving.graphite);
  occlude(W,-2,.072,-40.9,19.64,19.64);
  occlude(W,-2,.464,-40.9,7.114,6.443);
  W.cy(-2,.165,-40.9,7.32,7.4,.33,granite,76);
  W.cy(-2,.37,-40.9,7.46,7.46,.115,marble,76);
  disc(7.02,.451,'grass');
  outline(Array.from({length:32},(_,i)=>[-2+7.4*cos(i*PI/16),-40.9+7.4*sin(i*PI/16)]),'#79965b');
  for(let i=0;i<52;i++){
    const a=i*PI/26;
    box(-2+7.23*sin(a),.429,-40.9+7.23*cos(a),.018,.007,.45,slate,a)
  }
  // The courtyard camphor has its own silhouette. Build a bent, fluted trunk,
  // tapering limbs, root flares, multi-order branching and fine evergreen sprays.
  function greatCamphor(){
    const state=seed;
    const v=(x,y,z)=>new T.Vector3(x,y,z),pt=(p,a,d,h)=>p.clone().add(v(d*sin(a),h,d*cos(a)));
    const rings=[],normUV=[],tri=[];
    function branch(points,base,tip,segments=7,steps=9){
      const curve=new T.CatmullRomCurve3(points),path=curve.getPoints(steps),fr=curve.computeFrenetFrames(steps,false);
      const offset=rings.length/3,phase=rnd()*6.28;
      let dist=0;
      for(let i=0;i<=steps;i++){
        if(i>0)dist+=path[i].distanceTo(path[i-1]);
        const t=i/steps,r=tip+(base-tip)*(1-t)**1.13;
        for(let j=0;j<=segments;j++){
          const a=j/segments*2*PI,R=r*(1+.081*cos(a*5+phase+t*1.73)+.035*cos(a*3+phase+t*.9));
          let p=path[i].clone().addScaledVector(fr.normals[i],R*cos(a)).addScaledVector(fr.binormals[i],R*sin(a));
          rings.push(p.x,p.y,p.z);normUV.push(j/segments*max(base*3.91,.22),dist/2.37);
          if(i&&j){
            let k=offset+i*(segments+1)+j,l=k-segments-1;
            tri.push(k-1,l-1,l,k-1,l,k)
          }
        }
      }
      return curve
    }
    let el=document.createElement('canvas');el.width=512;el.height=512;
    let ctx=el.getContext('2d');
    function line(x,y,u,w,size){
      ctx.strokeStyle='#65553e';ctx.lineWidth=size;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,w);ctx.stroke();
    }
    // Feathered sprays, with sky holes down to individual elliptical leaves.
    for(let k=0;k<12;k++){
      let a=(k-5.5)*.172+.04*(rnd()-.5),x=251+(rnd()-.5)*81,y=437+rnd()*43;
      let l=(291+rnd()*119)*(1-.36*abs(sin(a)));
      for(let j=0;j<10;j++){
        let angle=a+(rnd()-.5)*.36,u=x+l*.1*sin(angle),w=y-l*.1*cos(angle);
        line(x,y,u,w,3.38-j*.265);x=u;y=w;
        if(j<1)continue;
        for(let s of both){
          let z=angle+s*(.33+rnd()*.843),len=21+rnd()*36;
          let q=x+len*sin(z),h=y-len*cos(z);
          line(x,y,q,h,1.417);
          let hue=Math.round(116+84*rnd()+32*j/10);
          ctx.fillStyle='rgb('+hue+','+Math.round(hue*1.019)+','+Math.floor(hue*.838)+')';
          ctx.beginPath();ctx.ellipse(q,h,8+rnd()*9,18+rnd()*16,z,0,2*PI);ctx.fill();
          if(rnd()<.52)line(q-15*sin(z),h+15*cos(z),q+15*sin(z),h-15*cos(z),.89)
        }
      }
    }
    const tex=new T.CanvasTexture(el);
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=3;
    const foliage=new T.MeshLambertMaterial({vertexColors:true,map:tex,alphaTest:.317,emissive:0x172007,side:T.DoubleSide});
    foliage.shadowSide=T.DoubleSide;owned.push(foliage,tex);
    const pos=[],idx=[],uv=[],normal=[],colors=[];
    function spray(p,size,a,n=6){
      size*=.716;
      let h=clamp((p.y-5.6)/8.7);
      for(let i=0;i<n;i++){
        let yaw=a+i*2.4+rnd()*.54,slope=rnd()*1.94-.62;
        let side=v(cos(yaw),rnd()*.32-.16,-sin(yaw)).normalize(),up=v(sin(yaw)*cos(slope),sin(slope),cos(yaw)*cos(slope));
        let center=pt(p,yaw,.24*size,(rnd()-.5)*.42*size);
        const w=(.522+rnd()*.344)*size,dy=(.622+rnd()*.303)*size,off=pos.length/3;
        const tint=new T.Color([0x91ad4c,0x668f45,0x67883d,0x719743,0x86a34e,0x567843][Math.floor(rnd()*6)]);
        let brightness=.907+rnd()*.517+h*.861;
        for(let [j,k] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
          const p=center.clone().addScaledVector(side,j*w).addScaledVector(up,k*dy);
          const nor=v(sin(yaw)*.623,.73+.17*k,cos(yaw)*.623).normalize();
          pos.push(p.x,p.y,p.z);uv.push((j+1)*.5,(k+1)*.5);normal.push(nor.x,nor.y,nor.z);
          const b=brightness*(1+.19*k);colors.push(tint.r*b,tint.g*b,tint.b*b)
        }
        idx.push(off,off+2,off+1,off+2,off+3,off+1)
      }
    }
    let trunk=branch([v(.03,.275,0),v(.067,.738,-.066),v(-.104,1.53,-.033),v(.11,2.396,-.208),
      v(.284,3.327,-.226),v(.195,4.223,.103),v(-.216,5.329,.307),v(-.382,6.575,.37),
      v(-.725,7.267,.244),v(-1.212,8.07,.113)],.841,.196,17,25);
    for(let i=0;i<13;i++){
      let a=i*2.403,d=1.772+rnd()*.972;
      const r=branch([pt(v(0,1.962,0),a,.299,0),pt(v(0,.916,0),a+.117,.656,0),
        pt(v(0,.558,0),a-.135,d*.537,0),pt(v(0,.353,0),a+.067,d,0)],.298+rnd()*.131,.027,8,8);
      const root=r.getPoint(.738);
      branch([root,pt(root,a+.634,.398,-.09),pt(root,a+.742,1.034,-.287)],.111,.016,5,4)
    }
    let arms=[
      // azimuth, trunk junction, radial reach, top, laterals
      [1.27,.381,6.978,7.316,6],[-1.578,.421,7.118,7.527,6],
      [.027,.478,6.314,7.628,5],[2.383,.555,6.74,9.336,6],[-2.597,.614,6.652,8.349,5],
      [-.761,.568,6.511,9.282,6],[.868,.735,5.521,9.883,5],[1.871,.688,5.632,10.83,5],
      [-1.917,.77,4.966,10.72,5],[-.131,.808,4.033,11.57,5],[3.047,.863,4.388,11.439,5],
      [-1.003,.929,3.172,12.545,4],[1.531,.951,2.519,12.274,4],[2.613,.996,1.516,13.618,4]
    ];
    for(let [a,t,d,top,n] of arms){
      const p=trunk.getPoint(t),rise=top-p.y;
      let lean=rnd()>.5?1:-1;
      const arm=branch([p,pt(p,a+.212*lean,d*.14,rise*.243),
        pt(p,a-.153*lean,d*.301,rise*.49),pt(p,a-.182*lean,d*.608,rise*.664),
        pt(p,a+.043*lean,d*.819,rise*.701),pt(p,a,d,rise)],.31-.12*t,.041,9,14);
      for(let j=0;j<n;j++){
        const root=arm.getPoint(.455+.513*(j+rnd()*.47)/n);
        const dir=a+(j%2?1:-1)*(.483+rnd()*.794),len=.7+rnd()*1.669;
        const h=Math.min(13.993-root.y,.37+rnd()*1.691+(1-j/n)*.535);
        const twig=branch([root,pt(root,dir-.298,len*.395,h*.791),pt(root,dir+.082,len*.78,h*.844),pt(root,dir,len,h)],
          .104-.051*j/n,.022,6,6);
        for(let k=0;k<3;k++){
          let st=twig.getPoint(.483+k*.223),a1=dir+(k-1)*1.627,L=.569+rnd()*.771;
          let lift=Math.min(14.096-st.y,(rnd()-.21)*1.287);
          const mid=pt(st,a1-.19,L*.612,lift*.754),p2=pt(st,a1,L,lift);
          branch([st,mid,p2],.035,.008,4,3);
          spray(p2,.919+rnd()*.812,a1);
        }
        spray(twig.getPoint(.857),1.547,dir,6)
      }
      spray(arm.getPoint(.829),1.54,a,7);
      spray(arm.getPoint(1),1.456,a,8)
    }
    const woodGeo=new T.BufferGeometry();
    woodGeo.setAttribute('position',new T.Float32BufferAttribute(rings,3));woodGeo.setAttribute('uv',new T.Float32BufferAttribute(normUV,2));woodGeo.setIndex(tri);woodGeo.computeVertexNormals();
    c.mesh(woodGeo,c.mat('bark','#574336'),-2,0,-40.9);
    const green=new T.BufferGeometry();green.setAttribute('position',new T.Float32BufferAttribute(pos,3));green.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    green.setAttribute('normal',new T.Float32BufferAttribute(normal,3));green.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    green.setIndex(idx);c.mesh(green,foliage,-2,0,-40.9);block(-2,-40.9,1.443,1.503);
    seed=state;for(let i=0;i<38;i++)rnd(); // keep the independent campus fixtures stable
  }
  greatCamphor();
  W.spot('camphor','大楠树',-2,1.6,-33,'1934 年风灾过后，京都大学补种了这棵楠树。它的树冠和后方的钟楼一起成为学校的标志。','观察',3.2);


  // Rounded lintels, recessed glazing and radial fanlights are separate solids.
  function arch(f,x,y,z,w,h,arched=true,detail=true){
    const r=w/2,y0=y+h,sw=detail?.112:.087, edge=detail?ash:marble;
    const glazing=detail?french:pane();
    if(detail)occlude(f,x,y+h*.49,z+.013,w+1.11,h+1.87,true,true);
    f.b(x,y+h/2,z+.046,w+.24,h+.18,.13,shade);
    f.b(x,y+h/2,z+.125,w,h,.05,glazing);
    f.b(x,y-.1,z+.18,w+.48,.2,.42,edge);
    for(let s of both)f.b(x+s*(r+.048),y+h/2,z+.175,sw,h+.08,.24,edge);
    f.b(x,y0,z+.181,w+.14,.11,.2,edge);
    const rails=detail?3:2;
    for(let j=1;j<rails;j++){
      f.b(x-r+w*j/rails,y+h/2,z+.18,.052,h,.064,cream);
      f.b(x,y+h*j/rails,z+.184,w,.055,.071,cream);
    }
    if(!arched)return;
    const arc=new T.Shape();arc.moveTo(-r,0);arc.lineTo(r,0);arc.absarc(0,0,r,0,PI,false);arc.lineTo(-r,0);
    const g=new T.ShapeGeometry(arc,8);c.mesh(g,glazing,...f.v(x,y0,z+.147),f.a);
    for(let i=0,n=detail?12:8;i<n;i++){
      const a=PI*(i+.5)/n;
      f.b(x+(r+.055)*cos(a),y0+(r+.055)*sin(a),z+.165,.142,(r+.157)*PI/n,.22,i===5&&detail?trim:edge,0,a);
    }
    if(detail)for(let i=1;i<6;i++)f.beam([x,y0,z+.19],[x+r*cos(PI*i/6),y0+r*sin(PI*i/6),z+.19],.027,cream,6);
  }
  function band(f,w,y,z,stone=marble){
    for(let [h,d,m,dy] of [[.25,.24,ash,-.57],[.56,.3,stone,-.25],[.067,.42,stroke,.075],[.17,.5,stone,.17]])
      f.b(0,y+dy,z,w+d,h,d,m);
  }
  const clockFace=(f,y,z,scallop)=>{
    const d=(x,dy,v,r,h,m,n=48)=>f.cy(x,y+dy,z+v,r,r,h,m,n,0,0,Q);
    const white=0xfff9e9;
    d(0,0,.11,1.88,.28,bronze);d(0,0,.27,1.818,.09,brass);
    for(let j=0;j<12;j++){
      let a=PI*j/6,x=sin(a)*1.56,h=cos(a)*1.56;
      if(scallop)d(x,h,.29,.364,.08,white,16);
      d(x,h,.34,.195,.078,bronze,16);d(x,h,.385,.114,.039,white,12)
    }
    d(0,0,.33,1.405,.088,white);d(0,0,.468,.136,.118,bronze,20);d(0,0,.54,.063,.04,brass,16);
    let anchor=new T.Group();anchor.position.set(...f.v(0,y,z+.405));anchor.rotation.y=f.a;c.group.add(anchor);
    for(let i=0;i<2;i++){
      const length=i?1.45:1.11;
      const hand=new T.Mesh(new T.BoxGeometry(i?.073:.123,length,.055).translate(0,length*.5-.18,i*.061),handPaint);
      anchor.add(hand);
      const update=()=>hand.rotation.z=-2*PI*c.clock()/(i?60:720);update();c.tick(update);
    }
  };
  function tower(){
    const F=H.sub(0,-14.2);
    F.b(0,21.8,0,8.56,17.8,6.86,russet);
    F.b(0,30.72,0,8.82,.39,7.12,ash);
    F.b(0,30.99,0,8.66,.18,6.95,marble);
    for(let dir=0;dir<4;dir++){
      const f=F.sub(0,0,dir*Q),front=dir%2===0,z=front?3.43:4.28;
      const w=front?4.22:3.56;
      f.b(0,22,z,w+1.02,17.5,.37,russet);
      f.b(0,30.88,z,w+.62,1,.47,russet);
      f.b(0,31.38,z,w+.94,.208,.72,marble);
      f.b(0,31.528,z,w+1.12,.092,.82,ash);
      for(let s of both){
        const x=front?3.86:2.99;
        f.b(s*x,21.85,z,.84,17.1,.55,russet);
        f.b(s*x,30.28,z,1.02,.21,.81,marble);
        f.b(s*x,30.04,z,.97,.17,.64,ash);
        for(let i=0;i<3;i++)f.b(s*(x-.25+i*.25),29,z+.31,.123,2-.3*abs(i-1),.085,marble);
      }
      for(let i of (front?both:[0])){
        const x=i*1.02;
        f.b(x,20,z+.25,1.15,11.4,.14,shade);
        for(let k=0;k<7;k++){
          const y=15.26+k*1.483;
          f.b(x,y,z+.327,.82,1.344,.065,pane());f.b(x,y,z+.385,.053,1.34,.05,ash);
        }
        for(let s of both)f.b(x+s*.553,19.87,z+.35,.16,11.6,.3,ash);
        f.b(x,25.53,z+.366,1.51,.39,.32,marble);
        f.b(x,25.95,z+.33,.94,.53,.19,trim);
        f.b(x,26.31,z+.33,.36,.51,.16,trim);
        if(front){
          f.b(x,21.1,z+.6,1.66,.202,1.08,marble);
          f.b(x,21.95,z+1.092,1.55,.091,.072,bronze);
          for(let k=-4;k<=4;k++)f.b(x+k*.181,21.54,z+1.08,.035,.81,.035,bronze);
          for(let s of both)f.b(x+s*.73,21.95,z+.7,.065,.09,.8,bronze);
        }
      }
      clockFace(f,28.72,z+.28,true)
    }
  }
  function hall(){
    const {b,bl,rect,sub}=H;
    // Hollow shell. A continuous 4.9 metre opening leads to the exhibition.
    rect(0,-20.72,40.64,30.37,'#a36946');rect(0,-2.77,11.08,5.55,'#c99b71');
    b(0,9.38,-20.72,40.64,7.66,30.35,russet);
    b(0,.35,-20.72,40.64,.7,30.35,'paving');
    b(0,5.47,-20.72,40.34,.19,30.22,trim);
    b(0,13.2,-20.72,41,.25,30.74,ash);
    b(0,13.47,-20.72,39.8,.4,29.55,slate);
    b(0,2.83,-35.7,40.64,5.52,.4,russet);bl(0,-35.7,40.64,.4);
    for(let s of both){
      mass(H,s*15.12,-20.72,10.4,30.35,5.56,russet);
      b(s*6.2,2.78,-5.8,7.58,5.56,.51,russet);bl(s*6.2,-5.8,7.58,.51);
      b(s*11.4,.665,-5.5,17.95,1.33,.34,granite);
      b(s*11.4,1.41,-5.38,17.95,.19,.46,ash);
      b(s*18.11,7.35,-5.48,4.25,11.68,.25,russet);
      b(s*18.11,13.18,-5.53,4.39,.52,.68,marble);
      // Return elevations and lower wings.
      const side=sub(s*20.32,-12.82,s*Q);
      for(let j=-1;j<=1;j++){
        arch(side,j*3.77,1.78,0,1.75,4,false,false);
        arch(side,j*3.77,7.48,0,1.75,3.2,true,false)
      }
      side.b(0,1.34,0,14.75,.35,.5,ash);band(side,14.65,12.96,0);
      const wing=sub(s*33.05,-20.1);
      mass(wing,0,-7.89,25.58,15.78,10.56,russet);
      wing.b(0,.71,.02,25.73,1.42,.24,granite);
      wing.b(0,1.48,.1,25.71,.21,.4,ash);
      wing.b(0,10.62,-7.88,26.1,.33,16.32,marble);
      wing.b(0,5.43,0,25.71,.27,.37,marble);
      for(let i=-2;i<=2;i++)for(let j of both)for(let y of [1.78,5.99])
        arch(wing,i*4.79+j*.95,y,0,1.4,3.05,false,false);
      const sideWing=wing.sub(s*12.8,-7.89,s*Q);
      for(let i=-2;i<=2;i++)for(let y of [1.78,5.99])arch(sideWing,i*2.98,y,0,1.61,3.05,false,false);
      for(let i=-2;i<=2;i++){
        wing.b(i*4,11.45,-11,2.45,1.42,2,ash);
        wing.b(i*4,11.49,-9.97,1.99,.71,.09,slate);
      }
      b(14*s,14.4,-28,9.7,2.8,11,russet);b(14*s,15.87,-28,10,.24,11.3,marble)
    }
    mass(H,0,-40.22,33.8,8.65,13.15,russet);mass(H,0,-55.35,28.9,21.62,15.15,slate);
    for(let i=0;i<21;i++)rnd(); // preserve downstream fixture seeds
    band(H,40.5,12.95,-5.5);
    for(let i=-4;i<=4;i++){
      const x=i*3.53;
      if(i!==0)arch(H,x,1.78,-5.52,1.67,4.03,false);
      arch(H,x,7.43,-5.52,1.67,3.14);
      b(x,6.48,-5.385,1.94,1.12,.115,marble);
      for(let j=-3;j<=3;j++)b(x+j*.245,6.48,-5.299,.113,.92,.073,ash);
    }
    for(let j=-5;j<=4;j++){
      const x=(j+.5)*3.53;
      b(x,7.04,-5.36,.95,11.2,.37,russet);
      for(let i=-1;i<=1;i++)b(x+i*.238,11.16+(i?.19:0),-5.109,.164,2.73-(i?.38:0),.2,marble);
      for(let s of both)for(let k=0;k<3;k++)b(x+.41*s,11.3+k*.421,-5.095,.22,.228,.246,trim);
      b(x,12.45,-5.115,1.14,.44,.28,trim);b(x,12.83,-5.115,1.28,.164,.29,marble)
    }
    for(let s of both)for(let j=0;j<3;j++)b(s*(17.53+j*.61),12.36,-5.28,.29,1.23,.24,ash);
    tower();
    // Stone portico, ashlar joints, weathered bronze lamps and glazed timber doors.
    b(0,.35,-2.81,11.06,.7,5.72,'paving');stairs(H,8.2,.7,5,1.84);
    b(0,5.91,-2.63,11.07,.72,5.87,marble);
    b(0,6.39,-2.63,11.36,.25,5.98,ash);b(0,6.58,-2.63,11.52,.117,6.13,granite);
    b(0,5.4,-2.71,10.31,.3,5.49,trim);
    for(let i=-4;i<=4;i++)b(i*1.162,5.933,.33,.015,.67,.012,ash);
    for(let s of both){
      mass(H,s*4.72,-2.8,1.6,5.61,5.83,marble);
      for(let j=0;j<8;j++){
        const y=1.01+j*.589;
        b(s*4.72,y,.062,1.68,.576,.18,j===2||j===6?ash:marble)
      }
      b(s*4.72,.56,.11,1.82,1.12,.42,granite);b(s*4.72,4.91,.089,1.83,.27,.45,marble);
      const x=s*2.05;
      b(x,2.99,-.41,.44,4.73,.5,marble);bl(x,-.41,.44,.5);
      for(let i of [-1,0,1])b(x+i*.142,2.98,-.15,.063,3.32,.05,ash);
      b(x,1.03,-.41,.66,.66,.64,granite);b(x,5.11,-.41,.72,.34,.73,ash);
      b(s*4.72,3.32,.254,.24,.81,.27,bronze);
      b(s*4.72,3.37,.487,.32,.65,.29,lights);
      for(let i of both)b(s*4.72+.156*i,3.37,.63,.025,.68,.024,pine);
      for(let i of both)b(s*4.72,3.37+.339*i,.487,.42,.069,.4,pine);
      H.cy(s*4.72,3.82,.487,.074,.291,.179,pine,4,PI/4);
      b(s*3.09,2.46,-5.21,1.42,3.7,.2,umber);
      b(s*3.09,2.55,-5.064,1.16,2.66,.1,pane());
      for(let j=1;j<=3;j++)b(s*3.09,1.12+j*.68,-4.97,1.21,.053,.09,oak);
      b(s*2.329,2.51,-5.1,.163,3.65,.52,umber);
      b(s*2.262,2.47,-4.36,.13,3.42,1.47,oak);bl(s*2.26,-4.36,.14,1.5);
      b(s*2.14,1.91,-3.86,.048,.72,.072,brass);
    }
    b(0,4.76,-5.266,7.96,.94,.32,umber);
    b(0,4.79,-5.061,7.45,.68,.11,glass[2]);
    for(let i=-5;i<=5;i++)b(i*.677,4.79,-4.965,.062,.677,.112,oak);
    H.text('百周年時計台記念館',0,5.96,.339,4.61,.38,'#544a37');
    H.b(0,5.14,-2.78,1.86,.121,.81,lights);
    path([H.p(0,1.86),H.p(0,-33.6)],2.4,'#eee2c6');
  }
  hall();


  // Rebuilt playable lobby, exhibition and adjoining seminar area.
  const oxblood=c.mat('plaster','#99382f');
  function lamp(f,x,y,z,w=.46){
    f.cy(x,y+.42,z,.027,.027,.84,bronze,8);f.cy(x,y,z,w,w*.81,.263,lights,8,PI/8);
    for(let d of both)f.cy(x,y+.136*d,z,w*(d>0?1.08:.9),w*(d>0?1.08:.9),.046,bronze,8,PI/8)
  }
  function chair(f,x,z,a,y=.7,red=false){
    f=f.sub(x,z,a);
    let m=red?oxblood:honey;
    f.b(0,y+.453,0,.543,.12,.536,m);f.b(0,y+.69,-.256,.53,.431,.107,m,0,0,-.14);
    for(let s of both)f.b(s*.183,y+.205,0,.046,.411,.392,red?umber:bronze);
    if(red)for(let s of both)f.b(s*.308,y+.55,0,.121,.22,.5,oxblood);
    f.bl(0,0,.53,.52);
    occlude(f,0,y+.034,0,1.07,.982)
  }
  const mill=finishes(c)
  function desk(f,x,z,w,y=.7){
    f.b(x,y+.75,z,w,.087,.923,mill.oak);f.b(x,y+.629,z,w-.076,.15,.77,mill.walnut);
    for(let s of both)f.b(x+s*(w/2-.151),y+.301,z,.103,.609,.766,umber);f.bl(x,z,w,.854);
    occlude(f,x,y+.036,z,w*1.38,1.596,true)
  }
  const books=[0x41444c,0x753027,0xc4ab7b,0xb39052,0x264239,0x776447,0xe8d4a3,0x993730];
  function book(f,x,y,z,i=0){
    let m=books[(i+2)%8];
    f.b(x,y+.033,z,.232,.04,.318,m);f.b(x+.005,y+.031,z+.008,.224,.023,.311,cream);
    f.b(x,y+.055,z,.232,.006,.318,m);f.b(x-.052,y+.06,z,.034,.005,.26,brass)
  }
  function interior(){
    let {b,cy,text,bl}=H;
    for(let i=-9;i<=9;i++)b(i,.70075,-20.74,.008,.0014,29.73,0x817c71);
    for(let j=0;j<30;j++)b(0,.7009,-6.1-j,19.7,.0014,.008,0x817c71);
    for(let s of both){
      b(s*9.84,3.02,-20.79,.168,4.65,29.87,trim);
      b(s*9.72,1.22,-20.79,.129,1.15,29.87,mill.walnut);
      for(let h of [1.807,.824,4.98])b(s*9.67,h,-20.79,.165,.118,29.87,umber);
      b(s*6.11,3.01,-6.14,7.35,4.62,.091,trim);
      b(s*6.11,1.22,-6.2,7.35,1.13,.15,oak);
      for(let i=0;i<6;i++){
        const z=-8.42-i*4.4;
        b(s*9.51,2.997,z,.39,4.64,.38,marble);b(s*9.5,1.228,z,.48,1.13,.48,oak);
      }
    }
    const hallLamps=roomEmitters(c,'Memorial',H,[-10.497,.284,-35.772],[10.497,5.673,.467],3.587)
    hallLamps?.window(0,2.582,-.271,5.891,1.031)
    hallLamps?.bar(0,4.936,-2.787,1.86,1.647)
    for(let j=-3;j<=3;j++)hallLamps?.bar(j*1.883,3.997,-33.419,.35,.973,[1,.852,.626])
    for(let z=-8.42;z>-35;z-=4.4){
      b(0,5.21,z,19.31,.298,.55,marble);
      for(let x of [-6,0,6]){
       lamp(H,x,4.37,z)
       hallLamps?.bar(x,4.015,z,.711,2.091,[1,.823,.598],0,8.422)
      }
    }
    for(let i of both){
      b(i*5.72,5.26,-20.11,.44,.26,28.61,marble);
      b(i*6.34,3,-22.8,7.13,4.85,.312,trim);bl(i*6.34,-22.8,7.13,.312);
      b(i*6.34,1.29,-22.55,7.13,1.2,.21,oak);
      b(i*2.68,3.04,-22.8,.24,4.72,.58,oak);
    }
    b(0,4.68,-22.8,5.42,1.32,.43,trim);b(0,4,-22.8,5.6,.135,.55,oak);
    text('講義室   ·   SEMINAR',0,4.51,-22.565,3.51,.448,ink);
    b(0,2.97,-35.39,19.87,4.63,.22,trim);b(0,1.275,-35.14,19.76,1.14,.318,oak);
    b(0,2.68,-35.15,10.17,2.27,.22,umber);b(0,2.68,-35,9.96,2.085,.18,0x24433a);
    b(0,1.59,-34.91,10.15,.086,.34,brass);
    text('日本近代建築史   │   京都の大学建築\n武田五一     1872 – 1938\n京都帝国大学   ▫   1925',0,2.768,-34.88,7.49,1.42,'#eeeedd');
    analysisBoard(c,H);desk(H,0,-33.12,2.91);book(H,-.87,1.5,-33.16,1);
    for(let i of [-1,0,1])for(let k=0;k<3;k++){
      const x=5.51*i,z=-30.9+k*2.24;
      desk(H,x,z,3.84);
      for(let j=-1;j<=1;j++)chair(H,x+j*1.22,z+.853,PI);
      book(H,x+rnd()*2-1,1.5,z,i+k+1);
    }
    H.spot('seminar','近代建筑史',0,2.11,-24.45,'今天的课程讲解武田五一的钟楼设计。走出大厅后，看看九扇拱窗上方的浅色石饰怎样形成连续的节奏。','听课',3.3);
    // Visitors' reading corner and university history displays.
    for(let i of [-1,1]){
      b(i*5.43,3.02,-14.52,.54,4.62,.54,marble);b(i*5.43,1.27,-14.52,.73,1.18,.72,granite);
      bl(i*5.43,-14.52,.73,.73);b(i*5.43,4.98,-14.52,.84,.37,.84,ash)
    }
    b(-5.21,.73,-9.85,6.83,.034,4.35,oxblood);desk(H,-5.32,-10,2.589);
    for(let s of both)for(let j of [-1,0,1])chair(H,-5.32+j*.91,-10+s*1.06,s>0?PI:0,.719,true);
    for(let j=-1;j<=1;j++)book(H,-5.31+j*.588,1.5,-10,3+j);
    b(6.3,1.198,-9.9,5.61,.986,1.42,oak);b(6.3,1.739,-9.9,5.77,.108,1.53,granite);bl(6.3,-9.9,5.63,1.45);
    b(6.3,1.31,-9.162,4.44,.43,.07,umber);
    text('総 合 案 内     INFORMATION',6.3,1.312,-9.108,3.67,.333,gold);
    cy(5.03,1.899,-9.99,.189,.205,.217,bronze);
    b(5.03,2.235,-9.99,.962,.55,.108,ink);b(5.03,2.235,-9.928,.856,.427,.031,glass[0]);
    for(let i=0;i<4;i++)book(H,7.74,1.784+i*.055,-9.84,i);
    for(let s of both){
      let x=5.917*s;
      const title=s<0?'1897     京都帝国大学 創立':'1925     時計台の誕生';
      b(x,2.93,-22.43,5.11,2.47,.22,oak);b(x,2.93,-22.303,4.992,2.32,.074,0x203c43);
      text(title,x,3.668,-22.249,4.54,.456,gold);
      text(s<0?'創立から百年\n研究と教育の歩みをたどる':'武田五一の設計\n百周年時計台記念館',x,2.641,-22.249,4.23,.82,cream);
      b(x,1.012,-18.56,4.73,.602,1.8,oak);b(x,1.352,-18.56,4.847,.127,1.84,marble);bl(x,-18.56,4.78,1.81);
      if(s>0){
        b(x,1.779,-18.56,2,.735,1.29,clay);b(x,2.209,-18.657,.472,1.69,.488,clay);
        b(x,3.083,-18.657,.54,.063,.56,cream);cy(x,2.814,-18.391,.122,.122,.065,cream,12,0,0,Q);
        b(x,1.618,-17.883,.681,.407,.24,marble);
        for(let k=-4;k<=4;k++)b(x+k*.177,1.912,-17.899,.1,.252,.031,glass[2]);
        for(let i of both)b(x+i*1.588,1.71,-18.887,1.182,.593,.611,clay);
      }else{
        for(let i=0;i<9;i++){
          let k=i%3-1,t=(i/3|0)-1;
          b(x+k*1.45,1.43,-18.56+t*.526,.993,.022,.42,cream);
          b(x+k*1.45-.245,1.446,-18.56+t*.526,.344,.009,.327,books[i%7]);
          for(let j=0;j<4;j++)b(x+k*1.45+.214,1.45,-18.689+t*.526+j*.082,.337,.01,.019,bronze)
        }
      }
    }
    H.spot('museum','钟楼纪念馆 · 校史展',3.65,2.26,-16.42,'京都帝国大学创立于 1897 年。武田五一设计的钟楼于 1925 年落成，2003 年改修后作为百周年纪念馆重新开放。','参观',4.65);
  }
  interior();

  const fabric=masonry(c,owned)
  let stacks
  function library(){
    mainLibrary(c,L,fabric,{owned,frame,tree,lights,occlude,ash,slate,paving,trim,french,bronze,glass,pine})
    libraryRooms(c,L,{occlude,owned,french,glass,brass,pine,honey,oak,ash,granite,slate,marble,trim,lights,bronze,cream,ink,book});
    stacks=upperLibrary(c,L,{occlude,book,marble,trim,granite,slate,ash,lights,cream})
    for(let s of both)path([L.p(0,7.38),L.p(3.427*s,5.358),L.p(3.427*s,2.685),L.p(0,1.537),L.p(0,-6.37)],1.673,'#eee2c6');
  }
  library();


  const gateWork=seimon(c,{frame,occlude,paving,ash,slate,granite,lights,pine,oak,honey,cream})

  function vending(f,x,z){
    f.b(x,.996,z,1.173,1.898,.794,cream);f.bl(x,z,1.16,.792);
    f.b(x,1.439,z+.414,1.036,.805,.053,glass[5]);
    for(let i=0;i<8;i++)for(let k=0;k<3;k++){
      const u=x+(i-3.5)*.118,h=1.211+k*.239;
      f.cy(u,h,z+.467,.037,.041,.127,[0xcd3423,0x77a8ac,0x789d5c,0xa07838,0xefb727][(i+k*2)%5],6);
      f.cy(u,h+.061,z+.467,.026,.026,.026,cream,6);
      f.b(u,h-.102,z+.48,.049,.023,.021,lights)
    }
    f.b(x-.076,.397,z+.404,.71,.241,.065,shade);
    f.b(x+.281,.819,z+.441,.264,.27,.058,bronze);
    f.text('お茶',x-.201,.823,z+.439,.38,.181,ink);
  }
  function cafe(){
    let C=frame(-30.011,-11.949,PI+.019),{b,bl,text}=C;
    diningRoom(c,C,{terra,trim,marble,slate,honey,pine,cream,lights,clay,occlude})
    b(0,4.571,-7.098,30.872,.473,15.99,umber);
    b(0,4.927,-7.098,30.441,.292,15.52,'copper');
    b(0,3.841,.811,28.908,.162,1.863,0x39554a,0,0,.156);
    b(0,3.541,1.699,28.905,.328,.13,0x3e5b48);
    text('C A M P H O R A',0,4.521,.94,6.61,.48,gold);
    for(let x of [-11.84,-7,7,11.84]){
      C.cy(x,.804,3,.602,.602,.084,oak,18);
      C.cy(x,.431,3,.059,.098,.731,bronze,8);
      C.cy(x,.115,3,.329,.363,.101,bronze,12);bl(x,3,.961,.961);
      for(let s of both)chair(C,x+s*.972,3,-s*Q,.065);
      C.cy(x-.135,.956,3,.088,.062,.216,cream,10);C.cy(x-.135,1.081,3,.092,.092,.021,bronze,10);
    }
    board(C,-2.79,2.437,1.143,1.395);
    text('カンフォーラ\nLUNCH\n本日のパスタ\nカレーライス\nコーヒー',-2.79,1.301,2.493,1.046,1.193,cream);
    C.spot('camphora','楠树餐厅',-.039,1.64,2.89,'在正门西面的餐厅歇一会儿。北侧露台朝向楠树和钟楼广场。','午餐',3.41);
  }
  cafe();vending(frame(-14.297,-11.893,PI),0,0);

  // Perimeter schools and institutes, arranged on the actual grain of the campus.
  function roof(f,w,d,y,h){
    let slope=Math.atan2(h,d*.53);
    for(let s of both)f.b(0,y+h*.498,s*d*.267,w+.782,.253,hypot(h,d*.535)+.177,'tile',0,0,s*slope);
    f.b(0,y+h+.081,0,w+.879,.263,.279,slate);
    for(let s of both){
      const side=f.sub(s*w/2,0,s*Q);
      for(let i=0;i<11;i++){
        const dy=h*(1-abs(i-5)/5.5);
        side.b((i-5)*d/11,y+dy/2,-.148,d/11+.017,dy,.293,clay)
      }
    }
  }
  // The west-side pavilions are placed with the approach forecourt in grounds.js.
  function townhouse(f,w,d,h,m){
    mass(f,0,0,w,d,h,m,'#afa48e');
    for(let s of both)f.b(0,h+.889,s*d*.261,w+.527,.224,hypot(d*.524,1.787),'tile',0,0,s*Math.atan2(1.786,d*.524));
    f.b(0,h+1.816,0,w+.647,.23,.26,slate);
    f.b(0,1.514,d/2,w*.776,2.761,.223,umber);
    f.b(0,1.819,d/2+.153,w*.657,1.855,.126,glass[1]);
    for(let j=-3;j<=3;j++)f.b(j*w*.105,1.642,d/2+.231,.093,2.381,.094,oak);
    f.b(0,3.164,d/2+.492,w+.483,.181,1.379,'tile',0,0,.211);
    for(let y=4.657;y<h-.337;y+=3.13){
      f.b(0,y,d/2,w*.701,1.471,.218,glass[0]);
      for(let i=-2;i<=2;i++)f.b(w*.164*i,y,d/2+.139,.066,1.473,.103,cream);
      f.b(0,y-.711,d/2+.234,w*.737,.132,.577,ash)
    }
  }

  for(let s of [-1,1]){
    let f=frame(s*57.51-7,26.03,PI);
    f.b(0,.649,0,80.41,1.296,.37,granite);f.b(0,1.335,0,80.51,.159,.511,ash);f.bl(0,0,80.43,.46);

    for(let j=-8;j<=8;j++)f.b(j*4.96,.777,0,.519,1.567,.488,marble);
  }
  const posts=[],bulb=c.keep(new T.MeshStandardMaterial({color:0xdfddd1,emissive:0xffd092,emissiveIntensity:0}))
  function lampPost(x,z,h=5.15){
    posts.push([x,z,h])
    let f=frame(x,z);
    f.cy(0,.339,0,.153,.239,.678,pine);f.cy(0,h*.511,0,.052,.091,h,pine);
    f.cy(0,h-.309,0,.118,.131,.187,brass);
    f.cy(0,h+.063,0,.332,.21,.619,bulb,4,PI/4);
    f.cy(0,h+.47,0,.061,.492,.21,pine,4,PI/4);
    f.cy(0,h-.273,0,.298,.116,.149,pine,4,PI/4);
    f.orb(0,h+.664,0,.065,.123,.065,pine,7);
    for(let i of both)for(let j of both)f.beam([i*.151,h-.271,j*.151],[i*.247,h+.378,j*.247],.023,pine,6);
    f.bl(0,0,.311,.311)
  }
  function bench(x,z,a){
    let f=frame(x,z,a);
    for(let i=-2;i<=2;i++)f.b(0,.493,i*.116,1.976,.068,.105,honey);
    for(let i=0;i<3;i++)f.b(0,.699+i*.113,-.241-i*.017,1.974,.106,.065,honey,0,0,-.141);
    for(let s of both){
      f.b(s*.738,.244,0,.086,.457,.497,pine);
      f.b(s*.738,.636,-.304,.081,.669,.109,pine,0,0,-.141)
    }
    f.bl(0,0,2.013,.599);
    occlude(f,0,.107,0,3.521,1.68);
  }
  function campusSign(x,z,a){
    let f=frame(x,z,a);board(f,0,0,2.378,1.563);
    f.text('京都大学    吉田キャンパス',0,1.927,.058,2.15,.235,cream);
    f.b(0,1.236,.065,2.174,1.045,.029,cream);
    const rects=[[-.77,.11,.364,.331],[-.49,.31,.179,.141],[-.8,-.252,.251,.26],[-.164,.352,.348,.087],[.265,.35,.233,.089],[.721,.308,.431,.202],[.598,.007,.136,.252],[.831,-.179,.196,.272],[.26,-.312,.495,.094],[-.477,-.364,.351,.061],[-.159,.137,.44,.211]];
    rects.forEach(([a,b,w,h],i)=>f.b(a,1.236+b,.097,w,h,.018,i%2?0x837253:pine));
    f.cy(-.159,1.164,.102,.103,.103,.024,0x8a9853,12,0,0,Q);
    f.cy(-.159,.917,.108,.067,.067,.029,0xc23b25,12,0,0,Q);
    f.text('東一条通    正門   ↑',0,.806,.117,1.758,.115,ink);
  }
  function bicycle(f,m){
    for(let s of both){
      const g=new T.TorusGeometry(.319,.027,5,18);
      c.mesh(g,bronze,...f.v(s*.541,.392,0),f.a);
      f.cy(s*.541,.392,0,.049,.049,.147,slate,8,0,0,Q);
      for(let i=0;i<4;i++){
        const dx=.318*cos(i*PI/4),dy=.318*sin(i*PI/4);
        f.beam([s*.541+dx,.392+dy,0],[s*.541-dx,.392-dy,0],.006,ash,4)
      }
    }
    for(let [a,b] of [[[-.541,.392,0],[-.125,.873,0]],[[-.541,.392,0],[.015,.38,0]],[[.015,.38,0],[-.152,.938,0]],[[.015,.38,0],[.364,.777,0]],[[-.11,.828,0],[.364,.777,0]],[[.541,.392,0],[.293,1.117,0]]])
      f.beam(a,b,.023,m,6);
    f.b(-.143,.946,0,.273,.068,.169,bronze);
    f.b(.302,1.128,0,.049,.037,.524,bronze);
    f.cy(.01,.379,0,.098,.098,.103,slate,12,0,0,Q)
  }
  c.cycleRacks=[]
  for(let [x,z,a,n] of [[46,-101,Q-.16,5],[52,-94,Q-.16,4],[-43,-23,.56,4],[-172,-10,.1,3]]){
    let f=frame(x,z,a);
    for(let j=0;j<n;j++)bicycle(f.sub(0,(j-(n-1)/2)*.813,(rnd()-.5)*.273),[pine,0x9c412b,0x464540,0x4e686e,ash][j%5]);
    f.bl(0,0,1.761,n*.795)
    c.cycleRacks.push({x,z,radius:n*.396+1.59})
    f.b(0,.058,0,2.61,.058,n*.817+.37,c.mat('concrete',0xb6b9af))
    for(let j=0;j<=n;j++)f.b(0,.088,(j-n/2)*.813,2.339,.004,.035,cream)
    const side=-n*.419
    f.b(-.807,.803,side,.044,1.543,.052,slate)
    f.b(-.807,1.426,side,.044,.281,.759,ash)
    for(let t of both)f.text('P　駐 輪 場',-.807+t*.024,1.426,side,.72,.24,cream,0x1f6461,'sans',t*Q)
  }
  campusSign(-55.8,-51.2,.947);campusSign(33.4,-28.6,-.792);campusSign(5.1,-9.4,-.683);
  const poster=frame(7.274,-7.631,-.683)
  notice(c,poster,board)
  for(let [x,z,a] of [[-20,-35,.845],[-22,-40,1.38],[-20,-45,1.581],[15,-38,-1.23],[16,-43,-1.683],[17,-48,-1.997],[-23,-56,.081],[17,-56,.018],[-79,-91,.1],[-79,-133,1.529],[36,-18,PI],[15,-11,-Q]])bench(x,z,a);
  for(let p of [[-3.42,-5.781,5.667],[3.598,-11.341,5.746],[-13,-27.441],[-19.65,-46.41],[15.78,-34.22],[16.879,-45.887],[22,-56],[-27,-55.71],[-46,-44.8],[-61.3,-76],[-74.78,-91.96],[-75.782,-119],[-76.31,-143.3],[-70,-155],[43,-59],[52,-82],[54,-112],[-5.52,7.48],[23,5.85],[-52,6.23],[-82,6.36],[-119,6.67],[-151,6.98],[-179,7.059],[-201.286,5.964],[-201.33,27.851],[-201.641,52.671]])lampPost(...p);
  const trees=[
    [-34,-43,8.7,'pine'],[-26,-37,8.4,'ginkgo'],[-40,-44,6,'maple'],[-27,-45,6.8,'pine'],
    [23,-42,7.9,'pine'],[25,-37,6.15,'maple'],[32,-48,8.9,'ginkgo'],[19,-48,5.6,'pine'],
    [-43,-57,9.8,'maple'],[-39,-69,8,'pine'],[-49,-67,8.3,'broad'],[-27,-65,7.8,'ginkgo'],
    [32,-65,7.1,'pine'],[23,-69,9.56,'ginkgo'],[38,-72,8.41,'broad'],[39,-62,7.42,'maple'],
    [-9.92,-16.31,7.668,'pine'],[8.672,-8.561,5.89,'pine'],[11.52,-14.75,7.65,'maple'],
    [18.31,-9.17,8.81,'broad'],[27.49,-5.31,6.8,'pine'],[39.37,-10.64,9.1,'ginkgo'],
    [49.38,-3.76,11.13,'broad'],[-45.15,-26.524,7.75,'broad'],[-53.38,-22.318,9.527,'ginkgo'],
    [-61.838,-42.635,9.621,'ginkgo'],[-58.52,-49.48,7.515,'maple'],[-68.983,-58.363,9.58,'pine'],
    [-76.54,-95.089,8.69,'ginkgo'],[-76.569,-103.083,7.539],[-78.76,-132.316,8.639,'broad'],[-81.154,-139.276,9.335,'ginkgo'],
    [-87.54,-103.773,9.163,'garden'],[-87.268,-111.43,6.167,'keyaki'],[-81.657,-152.275,6.644,'maple'],
    [34.271,-98.924,8.313,'broad'],[47.233,-85.765,9.497,'broad'],[51.178,-124.343,8.74,'ginkgo']
  ];
  for(let p of trees)tree(...p);
  for(let i=0;i<25;i++){
    let x=-190.13+i*12.049;
    if(abs(x)>7.4&&x<89&&!(x>-47&&x<-6))tree(x,2.887+1.1*rnd(),6+rnd()*4.81,i%5?'broad':'ginkgo');
    if(abs(x)>12.1&&x<90)tree(x,24.456,8.837+rnd()*3,i%4?'pine':'ginkgo');
  }
  for(let [x,z,dx,dz,n] of [[-196.581,-160,.78,14,15],[-191.112,-92,14.013,-.49,8],[-105,-52,.188,11,4],[-42.572,-105,.028,9,4],[38.844,-107,-.043,9,4],[45,-88,.315,9,3],[65,-154,.17,9,3],[86,-161,11,.42,5]]){
    for(let i=0;i<n;i++)tree(x+i*dx,z+i*dz,7.617+rnd()*3.6,['pine','broad','ginkgo','maple'][i%4])
  }
  for(let [x,z,w,d] of [[-31,-35,5.38,2.18],[24,-35.983,6.37,2.251],[19.876,-36.776,4,2.86],[-31,-65,5.44,3],[-28,-42,9.55,4.43],[29,-43,7.22,3.33],[33,-46,4.62,3.13],[-39,-57,7.72,3.31],[26.57,-60,6.96,4.53],[9.372,-3.596,5.25,2.842],[-11.197,-15.421,5.14,2.81],[-39.927,-34.227,4,3.228],[-50.551,-25.53,7,3.054],[-77.214,-97.53,4.811,8.86],[-80.95,-137.699,2.17,7.16]]){
    for(let i=0;i<8;i++)bush(x+w*(rnd()-.5),.064,z+d*(rnd()-.5),1.526+rnd()*.516,.562+rnd()*.716,1.15+rnd()*.453,[0x78934c,0x607936,0x74954e,0x98a044][i%4]);
  }
  for(let x=-195;x<91;x+=3.643)if(abs(x)>12.49)bush(x,.03,24.94,3.679,.85,1.46,0x68863c);
  for(let x=8.8;x<47;x+=3.111)bush(x,.027,-1.795,3.771,1.541,1.84,0x62783b);
  // Landscape memorial markers among the side gardens.
  // Static students placed individually away from doorways and work surfaces.
  c.npc(2.877,.06,-13.771,-2.54,1);c.npc(3.865,.06,-14.386,-.83,2);
  c.npc(-11.466,.06,-34.171,-2.69,0);c.npc(-30.98,.064,-15.924,2.91,2);
  c.npc(...H.v(6.15,.704,-11.489),PI-.131,1);c.npc(...H.v(1.35,.704,-34.229),PI+.33,0);
  c.npc(...L.v(-1.612,.734,-12.461),Q-.41,2);
  c.npc(-73.917,.049,-120.585,-1.895,1);
  // Small construction details that become visible within walking distance.
  function doorwayAndTower(){
    const {b,bl,cy,beam,sub}=H;
    for(let s of both){
      const pier=sub(s*4.73,-.13);
      for(let i=0;i<7;i++){
        pier.b(0,1.284+i*.587,.296,1.64,.019,.015,slate);
        pier.b(i%2?.351:-.336,1.005+i*.587,.297,.016,.566,.014,slate);
      }
      const side=pier.sub(s*.794,-2.421,s*Q);
      // Joint positions run continuously around the porch returns.
      for(let j=0;j<8;j++){
        const y=1.013+j*.589;
        side.b(0,y+.279,.023,5.31,.015,.021,slate);
        for(let i=0;i<4;i++)side.b((i-1.51)*1.26+(j%2?.309:-.309),y,.024,.012,.579,.023,slate);
      }
      for(let j of [1.171,4.911])side.b(0,j,.061,5.41,.136,.148,ash);
      let x=3.331*s;
      // Vestibule moulding, kick plates, knobs, and hinges.
      for(let d of both)b(x+d*.468,2.347,-4.928,.071,2.691,.057,brass);
      for(let y of [.868,1.17,3.954,4.206])b(x,y,-4.89,1.08,.061,.084,oak);
      b(s*2.167,.92,-4.34,.049,.284,1.297,brass);
      for(let y of [1.02,2.244,3.81])cy(s*2.111,y,-5.033,.043,.043,.157,brass,8);
      for(let y of [1.173,1.948,2.636,3.31])b(s*2.182,y,-4.374,.041,.053,1.379,brass);
      b(s*2.124,1.873,-3.862,.062,.656,.186,brass);
      H.orb(s*2.055,1.861,-3.854,.096,.096,.096,brass,12);
      // Copper rainwater leaders and strap bands at the outermost piers.
      for(let x of [16.27*s,19.922*s]){
        cy(x,6.837,-5.061,.067,.084,11.839,0x676d60,9);
        beam([x,.91,-5.062],[x,.495,-4.758],.094,0x646658);
        for(let i=0;i<5;i++)cy(x,1.276+i*2.564,-5.061,.104,.104,.096,bronze,9)
      }
      for(let i=0;i<7;i++){
        const xx=(6.724+i*2.022)*s;
        b(xx,.713,-5.327,.022,1.061,.051,slate);
      }
      // Paired basement vents below the principal bays.
      for(let i=2;i<=4;i++){
        let x=i*3.53*s;
        b(x,.622,-5.277,1.42,.553,.127,slate);
        for(let j=0;j<5;j++)b(x,.421+j*.097,-5.184,1.242,.045,.092,bronze,0,0,.32)
      }
      occlude(H,s*4.688,.072,-2.56,4.039,8.017,true);
      occlude(H,s*2.05,.713,-.452,1.486,1.482);
      occlude(H,s*11.559,.071,-5.507,24.978,2.233,true);
      for(let x of [4.42*s])for(let j=0;j<3;j++){
        let z=.214+j*.744,h=.71-j*.252;
        b(x,h+.547,z,.063,1.104,.067,bronze);
        b(x,h+.124,z,.121,.169,.119,bronze)
      }
      for(let h of [.653,1.072])beam([4.42*s,.731+h,.106],[4.42*s,.167+h,1.835],.036,bronze);
    }
    // Aged copper lintel under the coffered soffit.
    b(0,5.187,-.41,8.233,.131,.793,ash);
    for(let i=-3;i<=3;i++)b(i*1.088,5.207,-2.444,.073,.122,4.182,ash);
    for(let j=0;j<3;j++)b(0,5.188,-1.598-j*1.122,7.916,.123,.073,marble);
    // Broad landing inlays and brass threshold.
    b(0,.711,-5.211,4.226,.019,.19,brass);
    b(0,.709,-3.077,3.571,.017,1.812,0x524740);
    for(let j=0;j<21;j++)b(0,.722,-3.908+j*.082,3.484,.009,.021,bronze);
    for(let i=0;i<5;i++)b(0,.718-.14*i,.334+i*.368,8.06,.01,.037,slate);
    const K=H.sub(5.836,.859,-.442);
    board(K,0,0,1.159,1.201);
    K.text('百周年時計台\n記念館\n\n↑  歴史展示室',0,1.201,.062,1.032,1.047,cream);
    K.b(0,1.106,.064,.948,.023,.022,brass);
    // Dial minute ticks and gilt ring.
    for(let dir=0;dir<4;dir++){
      let f=H.sub(0,-14.2,dir*Q),vz=(dir%2?4.28:3.43)+.677;
      for(let i=0;i<60;i++){
        const a=i*PI/30;
        f.b(1.293*sin(a),28.72+1.293*cos(a),vz,.021,i%5?.062:.143,.017,i%5?bronze:brass,0,-a)
      }
      c.mesh(new T.TorusGeometry(1.379,.029,5,56),brass,...f.v(0,28.72,vz),f.a)
    }
    // Pale granite edging laid in concentric arcs around the camphor.
    for(let r of [7.631,10.129,15.367]){
      let n=Math.floor(2*PI*r/.865);
      for(let i=0;i<n;i++){
        let a=i*2*PI/n;
        box(-2+r*sin(a),r<10?.069:.067,-40.9+r*cos(a),2*r*Math.tan(PI/n)-.011,.015,r===13.071?.08:.186,i%5?ash:marble,a)
      }
    }
    // A scatter of fallen ginkgo and maple leaves, grouped near the kerbs.
    const leaves=new T.BufferGeometry(), vertices=[],cols=[];
    for(let [x,z] of [[-24,-36],[16.56,-33.27],[34,-49],[-3,-32],[4,-11],[-5,-16],[-6,-48],[8.87,-38],[-83,-115],[-74,-129],[2.37,-6.6]]){
      for(let j=0;j<46;j++){
        const a=2*PI*rnd(),r=.5+rnd()*3.23,X=x+r*sin(a),Z=z+r*cos(a),d=hypot(X+2,Z+40.9);
        const y=d<7.2?.464:d<10?.082:d<15?.069:.068;
        const col=new T.Color([0xc78b36,0xd8bd55,0xb36d2b,0xaba448,0x775a33][j%5]);
        const L=.036+rnd()*.069;
        for(let k=0;k<3;k++){
          let q=a+k*PI*2/3;
          vertices.push(X+L*cos(q),y+(k===1?.013:0),Z+L*.716*sin(q));cols.push(col.r,col.g,col.b)
        }
      }
    }
    leaves.setAttribute('position',new T.Float32BufferAttribute(vertices,3));leaves.setAttribute('color',new T.Float32BufferAttribute(cols,3));leaves.computeVertexNormals();
    const leafMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});leafMat.userData.noShadow=true;owned.push(leafMat);c.mesh(leaves,leafMat,0,0,0);
  }
  doorwayAndTower();

  // The Yoshida South baseball field, landscaped hedge and tall protective net.
  const baseball=[[-90,139],[-94,142],[-183,151],[-188,145],[-188,119],[-195,119],[-195,42],[-190,36],[-103,31],[-94,38],[-88,43],[-88,78],[-93,80]];
  polygon(baseball,.018,c.mat('earth','#b79865'));outline(baseball,'#d1b78b');
  const diamond=frame(-182,50,PI*.273);
  diamond.b(0,.04,27.35,54.7,.021,.116,cream,0);
  for(let i of both){
    diamond.b(i*19.35,.04,19.35,54.7,.018,.135,cream,i>0?-PI/4:PI/4);
    diamond.b(i*19.35,.09,19.35,.393,.165,.393,cream,PI/4)
  }
  diamond.b(0,.085,0,.411,.133,.411,cream,PI/4);
  const netTex=new Uint8Array(64*64*4).fill(255);
  for(let j=0;j<64;j++)for(let i=0;i<64;i++)netTex[4*(j*64+i)+3]=(j===0||i===0)?132:0;
  const tex=new T.DataTexture(netTex,64,64);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(26,58);
  tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  const net=new T.MeshBasicMaterial({map:tex,transparent:true,color:0x43685d,side:T.DoubleSide,depthWrite:false});
  net.userData.noShadow=true;owned.push(tex,net);
  function fence(x,z,angle,n){
    const f=frame(x,z,angle);
    for(let j=0;j<=n;j++){
      f.cy(j*5,5.45,0,.064,.097,10.86,pine,7);
      f.cy(j*5,.57,0,.158,.17,1.107,ash,8);
      if(j<n)c.mesh(new T.PlaneGeometry(5,10.72),net,...f.v(j*5+2.5,5.424,0),f.a);
    }
    for(let y of [.37,3.059,10.84])f.b(n*2.5,y,0,n*5,.064,.053,pine);
    f.bl(n*2.5,0,n*5,.1);
    f.b(n*2.5,.335,0,n*5,.671,.34,granite);
  }
  fence(-196.6,33.08,-Q,14);fence(-196.6,33.08,.688,2);fence(-188.93,26.753,.037,20);
  for(let i=0;i<14;i++)bush(-197.636,.038,35+i*3.182,1.785,2.108,3.818,0x637b42);
  for(let j=0;j<11;j++)tree(-193.34,36.96+j*5.96,6+j%4*.86,j%3?'pine':'ginkgo');
  road([[-264,71],[-230,52],[-216,52]],4.9,'asphalt',.048);
  road([[-228,17],[-230,52]],4,'asphalt',.051);
  for(let [x,z,a] of [[-201.593,6.09,Q],[-218.021,22.091,-Q],[-202.06,22.9,0],[-217.31,6.988,PI]]){
    const f=frame(x,z,a);
    f.cy(0,3.154,0,.088,.134,6.257,ash);
    f.b(-2.367,6.066,0,4.91,.118,.146,slate);
    f.b(-4.091,5.694,0,1.618,.567,.229,bronze);
    for(let j=-1;j<=1;j++)f.cy(-4.091+j*.512,5.701,.129,.174,.174,.153,j===-1?0x1ab68d:0x161d24,14,0,0,Q);
    f.b(-1.736,5.61,0,2.024,.65,.134,0x235d72);f.text('東一条通',-1.736,5.604,.078,1.766,.449,cream);
    f.bl(0,0,.167,.167)
  }
  for(let z=-110;z<109;z+=27){
    let f=frame(-220.369,z,Q);
    f.cy(0,5.763,0,.103,.163,11.427,ash);
    for(let y of [8.798,10.319,11.169])f.b(0,y,0,.126,.12,2.346,slate);
    f.cy(0,9.709,-.579,.329,.323,.986,slate);
    f.cy(0,9.709,.582,.338,.355,.981,slate);
    if(z<97)for(let h of [8.47,10.49,10.93])for(let j=0;j<6;j++){
      const p=t=>[27*t,h-.618*sin(PI*t),h>10.6?.974:-.869];
      f.beam(p(j/6),p((j+1)/6),.022,bronze,5)
    }
  }
  // Pedestrian level character on the western side of Higashioji.
  for(let j=0;j<3;j++){
    const f=frame(-232.1,27.323+j*8.21,Q);
    townhouse(f.sub(0,-4.371),7.962,8.692,9.27,j?marble:terra);
    f.b(0,3.572,.082,7.94,.913,.38,j===2?pine:ink);
    f.text(['不動産','賃 貸','住まいの相談'][j],0,3.616,.296,4.783,.73,cream);
    f.b(0,1.543,.244,6.316,2.414,.112,french);
    for(let i=-2;i<=2;i++)f.b(i*1.213,1.496,.347,.092,2.531,.113,ash)
  }
  function accents(){
    // Library stair rails, oak threshold and glazed entry side panels.
    for(let s of both){
      L.b(2.75*s,2.516,.141,.115,3.717,.34,bronze);L.b(2.69*s,2.092,.29,.071,1.382,.066,brass);
      L.b(2.733*s,2.511,-1.239,.074,3.566,2.27,french);
      L.bl(2.733*s,-1.232,.089,2.291);
      L.b(2.729*s,2.473,-2.36,.166,3.531,.141,bronze);
    }
    for(let s of both){
      // Timber wainscoting and acoustic panels flank the seminar blackboard.
      H.b(7.364*s,2.967,-35.107,3.595,3.776,.278,oak);
      for(let k=0;k<19;k++)H.b((5.737+k*.176)*s,2.96,-34.89,.094,3.364,.22,honey);
      H.b(6.952*s,3.424,-34.628,.734,1.168,.301,bronze);
      for(let j of both)H.cy(6.952*s,3.474+j*.243,-34.443,.193,.193,.081,shade,12,0,0,Q);
      for(let j=0;j<5;j++){
        let f=H.sub(s*9.603,-10.613-j*4.431,-s*Q);
        f.b(0,3.099,.095,3.187,2.076,.138,umber);
        f.b(0,3.099,.183,3.071,1.939,.097,marble);
        const m=j%2?pine:bronze;
        f.b(0,3.24,.244,2.863,1.396,.044,m);
        // Graphic elevation study with tower, paired wings, and a small key.
        for(let q of both)f.b(q*.796,2.969,.276,.969,.523,.034,cream);
        f.b(0,3.241,.276,.576,1.036,.037,cream);
        f.cy(0,3.572,.301,.114,.114,.038,m,12,0,0,Q);
        for(let k=-6;k<=6;k++)f.b(k*.193,2.985,.313,.096,.327,.027,m);
        f.text(['京都大学','百周年時計台記念館','吉田本部構内','時計台正面','建築意匠'][j],0,2.318,.289,2.489,.239,ink);
        for(let k=-4;k<=4;k++)f.b(k*.443,1.313,.096,.052,.859,.079,umber)
      }
      occlude(H,9.184*s,.714,-20.783,2.5,40,true);
      occlude(H,6.303*s,.718,-22.65,8.56,1.98,true);
      occlude(H,5.93*s,.718,-18.457,6.287,3.14,true);
      occlude(H,5.436*s,.716,-14.52,2.257,2.251);
    }
    occlude(H,0,.716,-35.07,26,2.45,true);occlude(H,6.276,.716,-9.9,7.22,2.558,true);
    H.b(0,.713,-29.131,19.299,.012,12.214,c.mat('planks','#ae8151'));
    H.b(0,.723,-23.075,5.233,.019,.137,brass);
    for(let i=-1;i<=1;i++)H.b(5.51*i,.721,-28.369,4.953,.013,8.101,c.mat('plaster','#6c3631'));
    for(let i=0;i<7;i++){
      const x=(i-3)*1.883;
      H.b(x,4.772,-33.431,.137,.964,.119,bronze);
      H.cy(x,4.316,-33.438,.155,.209,.324,bronze,8);
      H.cy(x,4.143,-33.438,.165,.165,.033,lights,8)
    }
    // Wall clock in the seminar hall.
    H.cy(0,4.446,-35.043,.388,.388,.149,bronze,20,0,0,Q);
    H.cy(0,4.446,-34.942,.331,.331,.059,cream,20,0,0,Q);
    H.beam([0,4.446,-34.887],[.265,4.465,-34.887],.012,bronze);
    H.beam([0,4.446,-34.887],[-.126,4.606,-34.887],.021,bronze);
  }
  accents();
  const west=westCampus(c,{frame,mass,road,lawn,bench,lampPost,tree,polygon,occlude,bicycle,owned,ash,granite,marble,cream,ink,brass,slate,pine,shade,bronze,glass,french,oak,honey,lights,net});
  const north=northCampus(c,{frame,mass,road,lawn,bench,lampPost,tree,polygon,occlude,bicycle,owned,ash,granite,marble,cream,ink,brass,slate,pine,shade,bronze,glass,french,oak,honey,lights,net,arch,roof,board,campusSign,trim,clay,terra,russet});
  const villa=izumidono(c,{frame,owned,tree,ash,marble,granite,cream,pine,glass,lights,occlude})
  const academic=academics(c,{frame,owned,paving,fabric,road,tree,bench,occlude,lampPost,lights,bicycle,polygon});
  const yard=grounds(c,{fabric,litter:trees,H,arch,russet,roofWork:academic.roofWork,frame,owned,paving,polygon,road,tree,occlude,bench,lampPost,bicycle,lawn,glass,french,ash,cream,granite,marble,slate,pine,bronze,lights,campusSign,board,brass,ink,honey,oak})
  // Irregular plantings within the two triangular beds. Enclose each lawn
  // while keeping the clock and the accessible entrance in the main sightline.
  for(let [x,z,h,t] of [
    [18.76,-39.79,6.667,'garden'],[21.046,-46.208,9.375,'keyaki'],[28.923,-45.825,8.941,'garden'],
    [33.971,-47.318,7.89,'garden'],[27.7,-40.586,5.764,'garden'],[23.437,-35.365,5.8,'sakura'],
    [-23.654,-42.468,7.88,'garden'],[-29.4,-38.337,9.432,'keyaki'],[-32.778,-44.185,7.431,'garden'],
    [-33.39,-40.185,5.628,'garden'],[-21.814,-36.21,6.828,'garden'],[-36.863,-43.662,5.857,'garden'],
    [-57.83,-31.661,10.821,'keyaki'],[-50.821,-33.881,9.24,'garden'],[-41.57,-22.959,7.452,'sakura'],
    [-55.033,-45.485,9.316,'garden'],[-60.743,-66.185,11.236,'keyaki'],[-59.96,-71.21,9.16,'garden'],
    [13.53,-11.076,11.522,'garden'],[9.592,-4.989,7.324,'garden'],[16.018,-15.901,8.992,'keyaki'],
    [9.03,-13.187,7.173,'maple'],[21.038,-9.336,9.993,'garden'],[24.685,-11.043,8.022,'garden'],
    [31.198,-9.62,7.946,'garden'],[37.473,-5.321,9.18,'keyaki'],[42.847,-4.609,7.151,'garden'],
    [49.101,-10.134,9.114,'garden'],[47.241,-7.03,5.916,'sakura'],[53.224,-3.613,10.109,'garden'],
    [54.855,-7.838,8.087,'garden'],[59.187,-5.311,9.194,'keyaki'],
    [40.338,-66.077,8.76,'garden'],[29.322,-57.883,8.716,'garden'],[36.772,-61.011,7.329,'garden']
  ])tree(x,z,h,t)
  for(let [x,y,z,h,t,s,inBed] of plannedTrees){
    if(!inBed&&c.solid(x,z,Math.min(1.4,h*.115)))continue
    if(t==='broad')t=s%3?'keyaki':'garden'
    if(t==='pine'&&z> -177&&x> -99&&x<130)t='garden'
    if(t==='pine'||t==='cedar'||t==='camphor'||h<4.3)c.tree(x,y,z,h,t,s)
    else urbanTree(x,y,z,h,t,s)
    block(x,z,h*.047,h*.047);
  }
  const onLawn=typeof window==='undefined'?()=>false:yards(c,greens,trees,owned)
  function height(x,z,reference){
    if(x< -89&&x> -148&&z< -94&&z> -151){
      const h=stacks.localY(...L.inv(x,z),reference)
      if(h!=null)return h
    }
    if(x< -44&&x> -72&&z< -8&&z> -13){const v=yard.health.height(x,z);if(v!==null)return v}
    if(x>96&&x<115&&z < -253){const y=north.level(x,z);if(y!==null)return y}
    if(x< -177&&z< -180){const u=west.gym.level(x,z,reference);if(u!==null)return u}
    if(x< -207&&z< -183){const u=yard.coop(x,z,reference);if(u!==null)return u}
    if(x < -219)return west.level(x,z);
    if(x< -144&&x> -160&&z< -151&&z> -162){const s=yard.steps(x,z);if(s!=null)return s}
    let [u,v]=H.inv(x,z);
    if(v<=1.84&&v>-35.9&&abs(u)<(v>0?4.42:v>-5.57?5.54:20.29))
      return v>0?.048+.652*clamp(1-v/1.84):.719;
    if(z< -99&&z> -126){let val=yard.level(x,z);if(val!=null)return val}
    if(z< -105&&z> -120){let v=academic.steps(x,z);if(v!=null)return v}
    let [m,n]=L.inv(x,z);
    if(n<=4.985&&n>(m>=0?-52.15:-40.881)&&abs(m)<(n>0?6.156:25.237))
      return n>3.11?.042+.678*clamp(1-(n-3.11)/1.874):.736;
    let r=hypot(x+2,z+40.9);
    if(r<7.687)return .061+.396*clamp((7.687-r)/.493);
    return onLawn(x,z)?.086:z>10||x< -195?.036:.064;
  }
  weather(c,posts,bulb,height)
  const spawn=[.12,6.61,-.04], transit=[-202.5,59.7,0];
  return {spawn,stacks,sports:west.gym.sports,bounds:[-353,-361,308,68],height,transit,walkable:(x,z)=>(x>=-221||z<=-80||z<=12&&x>=-275)&&(x<254-z*.152)&&(x<143||z<=33),views:[
    ['京都大学正门',...spawn],
    ['楠树与钟楼',13.673,-24.581,-.452],
    ['钟楼纪念馆',-12.343,-51.454,.706],
    ['校史展厅',...H.p(0,-12.613),.535],
    ['讲堂',...H.p(0,-23.992),-.058],
    ['附属图书馆',-70.716,-125.229,-1.625,.247],
    ['楠树餐厅',-31.69,-19.961,2.943],
    ['京大正门前站',...transit],
    ['附图 · 开架阅览区',...L.p(13.111,-6.836),-1.339],
    ['附图 · 学习共享空间',...L.p(2.098,-26.153),-1.376],
    ...west.views,north.views[0],yard.exhibit.view,...north.views.slice(1),...academic.views,['体育馆 · 主场',...west.gym.hall],['西部构内 · 连桥',...west.gym.bridge],['体育实习 · 投篮',...west.gym.sports.world(0,0,-4.421).filter((q,i)=>i!==1),-west.gym.sports.angle,.135],villa.view,...yard.views,['法经本馆 · 西翼',-53.811,-94.178,.064,.347],['法经本馆 · 东翼',43.276,-101.021,-.157,.341],['百周年纪念馆 · 北庭',-18.721,-138.485,2.592,.301],['纪念馆 · 侧厅',-34.85,-115.863,1.763,.239],['旧建筑学教室 · 南廊',209.289,-261.887,-.043,.239],['旧建筑学教室 · 北庭',211.497,-302.104,-2.992,.197],...yard.shien,...yard.history,...stacks.views,['正门 · 学生公告栏',...poster.p(.122,2.082),-poster.a,-.09],['楠树餐厅 · 窗边座',...dining(.41,-1.514,.628)]
  ]};
}


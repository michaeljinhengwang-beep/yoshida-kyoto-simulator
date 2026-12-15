import {sportsHall} from './gym.js'
// OpenStreetMap 422113153 and Kyoto University's 50 m, eight lane pool.
// The sports grounds are across Higashioji, not on the main campus.
import * as T from 'three';

export function westCampus(c,tools){
  const {frame,mass,road,lawn,bench,lampPost,tree,polygon,occlude,bicycle,owned,ash,granite,marble,cream,ink,brass,slate,pine,shade,bronze,glass,french,oak,honey,lights,net}=tools;
  const pi=Math.PI,Q=pi/2,both=[-1,1],{sin,cos,abs,hypot}=Math;
  const a=-.2044,P=frame(-305.074,-242.277,a),G=frame(-240.132,-277.217,a);
  const steel=0x8c9699,blue=0x2364a1,blueWall=c.mat('concrete','#326889'),rubber=c.mat('concrete','#5088af');
  const chrome=new T.MeshStandardMaterial({color:0xc2ccce,roughness:.26,metalness:.315});owned.push(chrome);
  // Caustic patterns are evaluated entirely in the pool's own XY grid. The
  // surface is only two triangles. No offscreen reflection pass is required.
  const water=new T.ShaderMaterial({
    uniforms:{clock:{value:0}},
    vertexShader:[
      'varying vec2 m;varying vec3 eye;',
      'void main(){m=(uv-.5)*vec2(20.,50.);vec4 p=modelMatrix*vec4(position,1.);eye=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}'
    ].join('\n'),
    fragmentShader:[
      'varying vec2 m; varying vec3 eye; uniform float clock;',
      'float hash(vec2 p){return fract(sin(dot(p,vec2(104.1,123.7)))*433.514);}',
      'void main(){',
      'float t=clock*.56;vec2 p=m*vec2(1.13,1.57);',
      'float d=sin(p.x*5.6+p.y*3.8+t*1.9+1.14*sin(p.y*2.1-t))*.32+sin(p.x*2.43-p.y*5.7-t*1.65+sin(p.x*4.6+p.y*1.8+t))*.37;',
      'float g=cos(p.y*4.1+p.x*2.33-t*2.+d)*.37+sin(p.x*4.21-p.y*3.52+t+d)*.28;',
      'vec2 q=m+vec2(.073*d,.068*g);vec2 cell=abs(fract(q*4.)-.5);',
      'float tile=1.-smoothstep(.47,.5,max(cell.x,cell.y));',
      'float lane=abs(mod(q.x,2.5)-1.25);float stripe=(1.-smoothstep(.099,.128,lane))*(1.-smoothstep(23.,23.075,abs(q.y)));',
      'float endMark=(1.-smoothstep(.064,.096,abs(abs(q.y)-23.)))*(1.-smoothstep(.489,.512,lane));',
      'float caust=pow(.5+.5*sin(4.95*p.x+t*.4+3.61*g+2.14*d),12.)*pow(.5+.5*sin(3.17*p.y-t+2.73*d),3.);',
      'vec3 pool=mix(vec3(.017,.335,.509),vec3(.048,.562,.715),.56+.29*g+.119*d+.05*tile);',
      'pool=mix(pool,vec3(.018,.086,.213),max(stripe,endMark));',
      'vec3 n=normalize(vec3(.135*d,1.,.122*g));vec3 v=normalize(eye);float F=pow(1.-max(0.,dot(v,n)),3.34);',
      'vec3 sky=mix(vec3(.128,.293,.441),vec3(.514,.651,.81),smoothstep(-.05,.41,reflect(-v,n).y));',
      'float sun=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.33,.47,.91)))),63.);',
      'vec3 rgb=mix(pool,sky,.17+F*.715)+vec3(.4,.83,.86)*(.28*caust+.08*max(d,0.))+sun*vec3(1.,.92,.77);',
      'gl_FragColor=vec4(rgb,1.);',
      '#include <colorspace_fragment>',
      '}'
    ].join('\n')
  });
  water.userData.noShadow=true;owned.push(water);
  c.tick(t=>water.uniforms.clock.value=t);
  polygon([[-360,-198],[-326,-318],[-206,-302],[-236,-170]],.009,c.mat('asphalt','#92958a'));
  road([[-198,-161],[-184,-217],[-176,-256],[-161,-326],[-154,-365]],12.53,'asphalt',.026,'#a4a3a0');
  road([[-204,-161],[-194,-219],[-180,-281],[-172,-321],[-165,-355]],3.17,'paving',.028);
  road([[-191,-159],[-175,-215],[-161,-279],[-145,-353]],3.46,'paving',.029);
  road([[-181,-130],[-181,-165],[-177,-165],[-150,-168],[-149,-157]],4.067,'paving',.035);
  road([[-181,-165],[-172,-211],[-170,-219]],3.446,'paving',.034);
  road([[-169,-214],[-176,-215],[-184,-217],[-194,-219],[-201,-219]],2.861,'paving',.036);
  road([[-196,-162],[-203,-169],[-211,-178],[-213,-181],[-213,-184],[-206,-212],[-204,-214],[-195,-213],[-185,-211]],4.671,'asphalt',.037);
  road([[-206,-212],[-290,-230],[-297,-204],[-297,-203],[-213,-184]],5.521,'asphalt',.038);
  road([[-297,-204],[-344,-216]],4.52,'asphalt',.031);
  road([[-201,-141],[-208,-143],[-216,-145],[-221,-146],[-223,-150],[-227,-154],[-273,-164]],4.97,'asphalt',.033);
  road([[-325,-317],[-329,-301],[-337,-268],[-346,-232],[-353,-203],[-365,-157],[-378,-97]],5.41,'asphalt',.021);
  road([[-195,-214],[-203,-221],[-207,-237],[-221,-242],[-274,-253],[-291,-242]],4.117,'paving',.044);
  function line(x,z,u,v,w,m,y=.044){
    c.box((x+u)/2,y,(z+v)/2,hypot(x-u,z-v),.013,w,m,Math.atan2(z-v,u-x))
  }
  for(let [x,z,u,v] of [[-196,-162,-185,-211],[-185,-211,-162,-318],[-162,-318,-152,-368]]){
    const d=hypot(x-u,z-v),nx=(z-v)/d,nz=(u-x)/d;
    for(let s of both)line(x+nx*s*5.69,z+nz*s*5.69,u+nx*s*5.69,v+nz*s*5.69,.122,cream);
    const n=Math.floor(d/9.1);
    for(let i=0;i<n;i++){
      let px=x+(u-x)*i/n,pz=z+(v-z)*i/n;
      line(px,pz,px+(u-x)*.45/n,pz+(v-z)*.45/n,.138,cream)
    }
  }
  const crossing=frame(-184.471,-216.994,-.212);
  for(let i=-6;i<=6;i++)crossing.b(i*.906,.059,0,.451,.012,3.611,cream);
  for(let s of both){
    crossing.b(s*3,.062,s*5.611,4.93,.013,.34,cream);
    let f=crossing.sub(7.413*s,s*4.153,s*Q);
    f.cy(0,2.753,0,.081,.143,5.537,ash);
    f.b(0,2.86,-.087,.438,.843,.234,slate);f.b(0,3.048,-.217,.29,.29,.055,0x923624);
    f.b(0,2.666,-.217,.287,.286,.057,0x187b54);f.bl(0,0,.231,.233);
    f.b(0,5.427,-1.794,.108,.137,3.887,steel);
    f.b(0,5.041,-3.624,.276,.492,1.422,shade);
    for(let j=0;j<3;j++)f.cy(.156,5.046,-4.074+j*.464,.169,.169,.103,j===2?0xb83723:j===1?0x473b34:0x21352f,12,0,Q);
    f.b(0,5.288,-3.624,.496,.053,1.499,0x44423e);
    for(let j=0;j<3;j++)f.b(.28,5.212,-4.074+j*.464,.324,.035,.377,0x514c41);
    f.beam([0,5.541,-.149],[0,5.366,-3.322],.028,steel,6);
    f.cy(0,.34,0,.171,.173,.612,slate,10);
    f.b(0,1.671,-.166,.294,.518,.11,0x73706a);
    f.b(0,2.86,-.264,.332,.721,.021,0x393b37);
    f.text('人',0,2.68,-.288,.271,.301,'#55d39a','#16402f','serif',pi);

  }
  // The deck follows the approximately 12° rotation of the mapped pool.
  P.b(0,.095,0,29.114,.189,58.873,rubber);P.rect(0,0,29.11,58.876,'#79abc0');
  P.b(0,.166,0,20.764,.108,50.818,marble);
  c.mesh(new T.PlaneGeometry(20,50).rotateX(-Q),water,...P.v(0,.233,0),a);
  P.rect(0,0,20,50,'#3896be');P.bl(0,0,19.986,49.973);
  for(let s of both){
    P.b(s*10.32,.24,0,.267,.072,50.57,cream);
    P.b(0,.238,s*25.267,20.42,.069,.476,cream);
    P.b(s*10.655,.202,0,.141,.026,50.98,slate);
    P.b(0,.207,25.811*s,20.776,.033,.175,slate);
    for(let k=0;k<4;k++)P.b(s*(10.966+k*.922),.196,0,.016,.013,58.674,0x407293);
    for(let k=-12;k<=12;k++)P.b(s*12.513,.201,k*2.105,3.994,.016,.024,0x3e6f8d);
    for(let k of [-1,1]){
      const z=20.115*k;
      for(let j of [-.339,.339]){
        const x=s*10.618;
        P.beam([x,.166,z+j],[x,.933,z+j],.029,chrome,8);
        P.beam([x,.971,z+j],[x-.825*s,.971,z+j],.027,chrome,8);
        P.beam([x-.825*s,.971,z+j],[x-.825*s,.201,z+j],.031,chrome,8);
      }
      P.b(s*9.797,.537,z,.104,.063,.765,chrome);
      P.bl(s*10.283,z,.861,.683);
      P.cy(s*11.062,1.683,z,.034,.045,3.011,chrome,9);
      P.cy(s*11.062,.275,z,.126,.126,.141,chrome);
    }
    const z=s*20.112;
    for(let j=-18;j<=18;j++){
      let x=j*.574,h=2.763+.19*(x/10)**2;
      P.beam([x-.308,h-.003,z],[x+.308,h+.004,z],.012,ink,5);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute([x-.226,h,z,x+.226,h,z,x,h-.373,z+.074*sin(j)],3));
      c.mesh(g,j%2?cream:blue,...P.v(0,0,0),a);
    }
  }
  // Lane ropes turn red for the last five metres. Small discs have reduced
  // radial segment counts to preserve the budget in long views.
  for(let i=0;i<=8;i++){
    const x=(i-4)*2.5;
    for(let j=-50;j<50;j++){
      const z=(j+.5)*.5,tint=abs(z)>=20?0xd64a36:i%2?0x2c659b:0xe1be49;
      P.cy(x,.274,z,.056,.056,.491,tint,7,0,0,Q);
      P.cy(x,.274,z+.093,.069,.069,.091,j%2?tint:cream,7,0,0,Q);
    }
  }
  for(let i=0;i<8;i++){
    let x=(i-3.5)*2.5;
    for(let s of both){
      const z=s*25.474;
      P.b(x,.281,z,.737,.155,.884,marble);
      P.b(x,.511,z,.431,.567,.524,cream);P.bl(x,z,.652,.764);
      P.b(x,.839,z,.724,.085,.787,marble);P.b(x,.887,z,.712,.047,.781,blue);
      P.b(x,.942,z+s*.192,.707,.073,.135,navy(),0,0,-s*.33);
      P.text(String(i+1),x,.583,z+s*.27,.321,.31,ink,'transparent','sans',s>0?0:pi);
      P.b(x,.648,z-s*.475,.509,.038,.051,chrome);
      for(let k of both)P.b(x+k*.228,.746,z-s*.464,.042,.212,.044,chrome);
    }
  }
  function navy(){return 0x24405b}
  function fence(f,len,n){
    for(let j=0;j<=n;j++){
      let x=len*(j/n-.5);f.cy(x,1.23,0,.046,.06,2.34,pine,7);
      if(j<n)c.mesh(new T.PlaneGeometry(len/n,2.077),net,...f.v(x+len/n*.5,1.291,0),f.a);
    }
    for(let h of [.322,2.317])f.b(0,h,0,len,.058,.07,pine);
    f.bl(0,0,len,.069)
  }
  fence(P.sub(-14.697,0,Q),58.718,22);
  fence(P.sub(14.697,-4.55,Q),49.6,19);fence(P.sub(14.697,27.951,Q),3.084,2);
  fence(P.sub(0,-29.384),29.371,12);fence(P.sub(0,29.384),29.371,12);
  const gate=P.sub(14.702,23.105,Q);
  gate.b(0,2.822,0,6.176,.527,.224,blue);
  for(let d of both)gate.b(d*2.91,1.441,0,.163,2.887,.191,pine);
  gate.text('京都大学   総合体育館附設プール',0,2.821,.119,5.983,.384,cream);
  for(let z of [-24,-8,8,24]){
    let f=P.sub(-12.782,z,Q);
    for(let d of both){
      f.b(2.287*d,1.487,0,.091,2.817,.09,chrome);
      f.b(2.287*d,1.487,-1.659,.091,2.817,.09,chrome);
    }
    f.b(0,2.837,-.845,5.538,.174,2.649,cream,0,0,-.117);
    for(let k=0;k<5;k++)f.b(0,.662+k*.032,-k*.137,4.295,.083,.143,0x477898);
    f.b(0,.925,-.694,4.288,.393,.078,blue);f.bl(0,-.472,4.392,.776);
    for(let i of both)f.b(i*1.493,.464,-.291,.134,.501,.633,steel)
  }
  for(let s of both)for(let j of [-1,0,1]){
    let f=P.sub(s*15.398,j*25.693,-s*Q);
    f.cy(0,5.841,0,.089,.178,11.687,steel,9);
    f.b(0,11.612,0,2.762,.219,.143,slate);
    for(let i=-2;i<=2;i++){
      f.b(i*.521,11.271,.049,.459,.516,.223,steel,0,0,.372);
      f.b(i*.521,11.235,.168,.388,.398,.061,marble,0,0,.372)
    }
  }
  P.spot('pool','西部构内 · 露天泳池',11.853,1.693,22.817,'眼前是综合体育馆附设的露天泳池。八条泳道每条长 50 米，校游泳队在这里训练。从水池旁边可以望见东北方的综合体育馆。','参观',3.278);
  // Marked forecourt and the narrow east car park.
  P.b(21.466,.024,-4.487,12.551,.069,51.592,'asphalt');
  for(let i=0;i<18;i++){
    let z=-28.17+i*2.678;
    P.b(18.961,.067,z,5.143,.015,.089,cream);P.b(16.412,.068,z,.087,.015,2.692,cream);
    if(i<17)P.b(17.142,.157,z+1.349,.292,.211,1.673,ash)
  }
  for(let j of [2,6,12]){
    const f=P.sub(19.044,-28.17+j*2.678+1.351,-Q);
    const paint=[0xd4d1c2,0x294357,0x657473][j%3];
    f.b(0,.665,0,1.716,.672,4.112,paint);f.b(0,1.193,-.24,1.593,.469,2.497,glass[1]);
    f.b(0,1.447,-.25,1.608,.12,2.513,paint);f.b(0,.918,.967,1.587,.07,1.391,paint);
    f.b(0,1.189,1.116,1.536,.057,.622,glass[2],0,0,.877);
    for(let s of both){
      f.b(.842*s,1.203,-.213,.073,.516,.11,paint);f.b(.616*s,.739,2.067,.371,.174,.083,cream);
      for(let d of both)f.cy(.788*s,.369,d*1.226,.326,.326,.261,shade,12,0,Q)
    }
    f.bl(0,0,1.729,4.117);occlude(f,0,.074,0,2.815,6.281,true)
  }
  const gym=sportsHall(c,tools,G)
  // Background streets beyond the court and the old Yoshida approach.

  for(let i=0;i<9;i++){
    const z=-177.093-i*14.433;
    tree(-201.32+i*3.096,z,6.64+(i%4),i%3?'broad':'ginkgo');
    if(i!==3&&i!==2)tree(-183.65+i*3.193,z,7.356+i%3,i%4?'broad':'maple')
  }
  for(let i=0;i<8;i++)tree(-333.524+i*1.574,-223.786-i*7.751,7.817+i%4,i%2?'pine':'maple');
  for(let i=0;i<6;i++){if(i!==3)tree(-275+i*9.03,-240.212+i*1.939,6.372+i%2,'broad');if(i!==2)lampPost(-272+i*11.82,-235.38+i*2.491)}
  const SP=P.p(10.881,24.311),GY=gym.approach;
  return {
    views:[['西部构内 · 露天泳池',...SP,-.235],['综合体育馆',...GY]],gym,
    level(x,z){
      const [u,v]=P.inv(x,z);if(abs(u)<14.591&&abs(v)<29.461)return .205;
      return .061
    }
  }
}


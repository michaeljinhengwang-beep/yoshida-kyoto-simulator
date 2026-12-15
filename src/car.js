// Kyoto city transport, modelled in metres about the centre of the vehicle.
// Forward = -Z. x<0 is the boarding side. Passenger coordinates are at shoe height.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function vehicle(c,kind,headsign){
  const bus=kind==='bus',tozai=kind==='T';
  const length=bus?10.5:tozai?16:20,width=bus?2.49:tozai?2.42:2.78,half=width/2,F=-length/2,R=length/2;
  const pi=Math.PI,Q=pi/2,both=[-1,1],floor=bus?.35:.02,ceiling=floor+(bus?2.227:tozai?2.143:2.284);
  const stops=bus?[-4.15,.37]:tozai?[-4.73,0,4.73]:[-6.38,-1.86,2.66,7.18];
  const wDoor=i=>bus?(i?1.209:1.006):1.307;
  const {box:b,beam,cyl,mesh,label}=c;
  const cream=0xede9d9,bar=0xa2a9a8,dark=0x21292e,coal=0x161c20,black=0x0b1013,
    blue=0x276b80,wood=c.mat('wood','#876041'),silver=0xbcc4c4,doorSilver=0xc6cbc9,
    orange=0xe69228,navy=0x213649, line=bus?0x14503e:tozai?0xc54a30:0x16845a,
    accent=bus?0x297552:tozai?0xef833f:0x77b650,body=bus?0xa8d9bc:0xd0d6d4;
  const owned=[],own=o=>(owned.push(o),o);
  const glass=own(new T.MeshPhongMaterial({color:0x4e8e9b,opacity:.212,transparent:true,depthWrite:false,shininess:80,specular:0x869eaf}));
  const windshield=own(new T.MeshPhongMaterial({color:0x5e94a2,opacity:.189,transparent:true,depthWrite:false,shininess:106,specular:0x759aa7}));
  const lamp=own(new T.MeshBasicMaterial({color:0xfff6d2}));
  const led=own(new T.MeshBasicMaterial({color:0xf29d2e}));
  const red=own(new T.MeshBasicMaterial({color:0xd73e2c}));
  const polished=own(new T.MeshStandardMaterial({color:0xc3c9c6,roughness:.335,metalness:.266}));
  const roundCache=new Map();
  function rb(x,y,z,w,h,d,r,m,a=0,t=0,p=0){
    let key=[w,h,d,r].join(',');
    if(!roundCache.has(key))roundCache.set(key,new RoundedBoxGeometry(w,h,d,1,r));
    mesh(roundCache.get(key),m,x,y,z,a,t,p)
  }
  function torus(x,y,z,r,t,m,a=0,p=0,detail=22){
    mesh(new T.TorusGeometry(r,t,6,detail),m,x,y,z,a,0,p);
  }
  const side=(s,z,y,x,l,h,w,m)=>b(s*(half+x),y,z,w,h,l,m);
  const name=String(headsign|| (bus?'京都駅前':tozai?'六地蔵':'竹田'));
  const text=(s,x,y,z,w,h,ry=0,fg='#ffdc83',bg='#10191d')=>label(s,x,y,z,w,h,ry,fg,bg,'sans');
  const release=c.dispose;
  c.dispose=()=>{for(let o of owned)o.dispose();release.call(c)};
  const sliders=[];
  // Bake each door into a rigid assembly so it moves independently of the car.
  function door(s,z,w,openable,dir){
    const h=bus?1.969:2.004,m=bus?dark:doorSilver;
    const group=new T.Group();group.position.set(s*(half-.045),floor,z);
    const parts=new Map();
    const add=(x,y,v,d,t,l,key)=>{
      if(!parts.has(key))parts.set(key,[]);
      parts.get(key).push(new T.BoxGeometry(d,t,l).toNonIndexed().translate(x,y,v))
    };
    let base=.672,top=h-.196,mid=(base+top)/2;
    add(0,base/2,0,.067,base,w-.011,m);add(0,h-.108,0,.067,.217,w-.011,m);
    for(let j of both){
      add(0,mid,j*(w*.5-.057),.066,top-base,.098,m);
      add(0,mid,j*(w*.5-.108),.069,top-base,.023,coal);
      add(0,h*.5,j*(w*.5-.01),.073,h,.022,coal)
    }
    add(0,mid,0,.011,top-base,w-.207,glass);
    if(!bus){
      for(let y of [base,top])add(0,y,0,.073,.043,w-.152,coal);
      add(s*.038,.47,0,.014,.147,w-.038,line);
      add(s*.038,.348,0,.014,.032,w-.038,accent);
    }else{
      add(s*.036,.289,0,.011,.447,w-.093,glass);
      add(-s*.056,1.046,0,.028,.036,w-.051,orange)
    }
    add(0,.044,0,.077,.083,w-.014,orange);
    add(-s*.04,h-.137,0,.016,.071,w-.156,orange);
    for(let [key,partsOfOneKind] of parts){
      let geo=mergeGeometries(partsOfOneKind,false);
      for(let q of partsOfOneKind)q.dispose();
      const obj=new T.Mesh(geo,c.mat(key));obj.castShadow=!obj.material.transparent;obj.receiveShadow=true;group.add(obj)
    }
    c.group.add(group);
    if(openable)sliders.push({g:group,dir,z,dist:w+.018,s});
  }
  function doors(t){
    const x=T.MathUtils.clamp(t,0,1),a=T.MathUtils.smoothstep(x,.103,1),p=T.MathUtils.smoothstep(x,0,.179);
    for(let e of sliders){
      e.g.position.x=e.s*(half-.045+(bus?.122:-.161)*p);
      e.g.position.z=e.z+e.dir*e.dist*a
    }
  }
  function doorBay(s,z,i){
    const w=wDoor(i),h=bus?1.969:2.004;
    for(let dir of both){
      const v=z+dir*(w/2+.031);
      side(s,v,floor+h/2,-.044,.062,h,.11,dark);
      // Moving left-hand doors. The reverse side is a fixed station-facing shell.
      if(s<0)door(s,z+dir*w*.25,w/2,true,dir);
      else {
        let a=z+dir*w*.25;
        side(s,a,floor+.333,-.039,w/2-.011,.666,.071,doorSilver);
        side(s,a,floor+1.219,-.038,w/2-.114,1.112,.017,glass);
        for(let j of both)side(s,a+j*(w*.25-.036),floor+1.21,-.044,.068,1.181,.077,doorSilver);
        side(s,a,floor+1.882,-.044,w/2-.005,.239,.086,doorSilver);
        side(s,a,floor+.462,.002,w/2-.016,.154,.017,line);
        side(s,a,floor+.349,.002,w/2-.016,.039,.017,accent);
      }
      const px=s*(half-.214),pz=v+dir*.091;
      if(!bus||i!==0||dir>0){
        beam([px,floor+.09,pz],[px,floor+1.936,pz],.018,bus?orange:polished);
        for(let y of [.236,1.647])beam([px,y+floor,pz],[s*(half-.06),y+floor,pz],.018,polished);
        if(bus){
          rb(px,1.513,pz,.078,.149,.117,.022,0xcc7319);
          b(px+.041,1.516,pz,.009,.089,.065,red)
        }
      }
    }
    side(s,z,floor+h+(ceiling-floor-h)/2,-.036,w+.134,ceiling-floor-h,.088,bus?dark:body);
    side(s,z,floor-.002,-.105,w+.049,.035,.245,orange);
    side(s,z,floor+h+.046,-.132,w+.094,.088,.161,polished);
    if(!bus){
      side(s,z,floor+2.118,-.136,1.118,.211,.147,coal);
      text(name,s*(half-.216),floor+2.116,z,.996,.143,-s*Q,'#fff8e3','#193942');
      side(s,z,floor+2.119,.02,.104,.036,.027,red);
      text(String(i+1),s*(half+.029),floor+1.937,z-.738,.132,.136,s*Q,'#fffdf2',line)
    }else{
      const v=z+w*.5+.221;
      text(i?'入口':'出口',s*(half+.024),floor+.742,v,.344,.194,s*Q,'#f7f8ef',i?'#175a8d':'#9b3932')
    }
  }
  // Speckled vinyl flooring with metre-scaled UVs.
  function flooring(color){
    let seed=81923;
    let data=new Uint8Array(128*128*4);
    for(let k=0;k<data.length;k+=4){
      seed=(seed*1664525+1013904223)>>>0;
      const value=200+(seed>>26)*.51;
      data[k]=value;data[k+1]=value;data[k+2]=value;data[k+3]=255
    }
    const map=own(new T.DataTexture(data,128,128));
    map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
    map.magFilter=T.LinearFilter;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
    const m=own(new T.MeshStandardMaterial({map,color,roughness:.745}));
    m.userData.scale=1.167;return m
  }
  const deckMat=flooring(bus?0x879593:0xb3ada1);
  const seatMat=c.mat('plaster',bus?'#477977':tozai?'#93554b':'#687540');
  const priority=c.mat('plaster','#37607e');
  function seat(x,z,a,m=seatMat,low=false,lift=0){
    const y=floor+lift,sa=Math.sin(a),ca=Math.cos(a);
    function part(u,t,v,w,h,d,r,mat,p=0){rb(x+u*ca+v*sa,y+t,z-u*sa+v*ca,w,h,d,r,mat,a,0,p)}
    part(0,.265,0,.365,.248,.341,.041,bus?dark:bar);
    part(0,.333,0,.459,.107,.498,.053,bus?navy:polished);
    part(0,.406,.015,.469,.089,.479,.041,m);
    part(0,low?.695:.792,-.239,.472,low?.462:.654,.114,.052,bus?navy:bar,-.102);
    part(0,low?.695:.804,-.168,.447,low?.436:.629,.112,.05,m,-.102);
    if(!low){
      part(0,1.142,-.279,.353,.046,.052,.019,orange);
      for(let j of both)part(j*.154,1.102,-.282,.038,.108,.038,.015,orange)
    }
  }
  function sidePanel(s,z1,z2){
    let span=z2-z1;if(span<.021)return;
    const z=(z1+z2)/2,h=ceiling-floor,lo=bus?.85:.764,hi=bus?1.967:1.868;
    if(span<.65){side(s,z,floor+h/2,-.056,span,h,.1,body);return}
    // Lower panels stop at the wheel arch.
    function strip(h,t,x,w,col){
      let runs=[[z1,z2]];
      if(bus&&floor+h-t/2<.958){
        let cutoff=Math.max(0,floor+h-t/2-.445);
        let radius=Math.sqrt(Math.max(0,.508**2-cutoff**2));
        for(let centre of [-2.926,2.839]){
          const a=centre-radius,d=centre+radius;
          runs=runs.flatMap(([i,j])=>i>d||j<a?[[i,j]]:[[i,Math.min(a,j)],[Math.max(d,i),j]]);
        }
      }
      for(let [a,d] of runs)if(d-a>.001)side(s,(a+d)/2,floor+h,x,d-a,t,w,col);
    }
    strip(lo/2,lo,-.058,.105,body);
    if(bus)for(let v of [-2.926,2.839]){
      if(v<z1||v>z2)continue;
      for(let i=0;i<18;i++){
        let dz=(i-8.5)*.0565,start=.445+Math.sqrt(.508**2-dz**2);
        side(s,v+dz,(start+floor+lo)/2,-.059,.05672,floor+lo-start,.105,body);
      }
    }
    side(s,z,floor+(hi+h)/2,-.058,span,h-hi,.102,bus?dark:body);
    strip(lo*.47,lo-.087,-.124,.038,bus?cream:0xd8d1bc);
    side(s,z,floor+(hi+lo)/2,-.037,span-.093,hi-lo,.014,glass);
    for(let y of [lo,hi])side(s,z,y+floor,-.043,span,.083,.112,dark);
    const bays=Math.max(1,Math.round(span/(bus?1.28:1.56)));
    for(let i=0;i<=bays;i++){
      const v=z1+.059+(span-.118)*i/bays;
      const thick=i===0||i===bays||(!bus&&i%2===0);
      side(s,v,floor+(lo+hi)/2,-.045,thick?.122:.045,hi-lo,.113,dark);
      if(!bus&&thick)side(s,v,floor+(lo+hi)/2,.012,.077,hi-lo,.018,body)
    }
    for(let [y,h,col] of (bus?[[.341,.11,line],[.454,.037,accent],[.777,.055,line]]:[[.463,.154,line],[.348,.044,accent],[2.069,.082,line]]))
      strip(y,h,-.002,.026,col);
    if(bus){
      side(s,z,floor+1.538,-.039,span,.043,.108,dark);
      side(s,z,floor+.929,-.115,span,.045,.061,orange)
    }else{
      side(s,z,floor+.775,-.113,span-.193,.067,.125,wood);
      side(s,z,floor+1.976,-.121,span-.201,.126,.084,cream);
    }
  }
  const left=F+.147,right=R-.151;
  for(let s of both){
    let start=left;
    if(!bus||s===-1){
      for(let i=0;i<stops.length;i++){
        const z=stops[i],d=wDoor(i)/2+.063;
        sidePanel(s,start,z-d);doorBay(s,z,i);start=z+d
      }
    }
    sidePanel(s,start,right);
  }
  b(0,floor-.057,0,width-.062,.119,length-.199,slateMat());
  function slateMat(){return deckMat}
  b(0,ceiling-.024,0,width-.135,.059,length-.29,cream);
  rb(0,ceiling+.045,0,width-.03,.184,length-.161,.084,body);
  const driver=[bus?.629:.719,floor,F+(bus?1.179:1.108),0];
  seat(driver[0],driver[2],pi,navy);
  const passengers=[];
  let hero,camera;


  function bogies(){
    const y=bus?.445:tozai?-.539:-.689,rad=bus?.438:tozai?.341:.411;
    for(let z of (bus?[-2.926,2.839]:[F+2.937,R-2.937])){
      if(!bus){
        rb(0,y-.013,z,1.863,.356,2.791,.084,dark);
        b(0,-.319,z,1.991,.353,2.037,0x444e53)
      }
      for(let z0 of (bus?[z]:[z-.964,z+.964])){
        cyl(0,y,z0,.132,.132,width-.591,coal,12,0,Q);
        for(let s of both){
          const x=s*(bus?half-.149:.744);
          cyl(x,y,z0,rad,rad,bus?.254:.126,bus?coal:dark,32,0,Q);
          cyl(x+s*(bus?.142:.074),y,z0,rad*.611,rad*.611,.043,polished,24,0,Q);
          cyl(x+s*(bus?.168:.101),y,z0,rad*.293,rad*.293,.055,slate,18,0,Q);
          if(bus){
            torus(x+s*.119,y,z0,rad*.81,.049,dark,Q);
            torus(x+s*.174,y,z0,rad*.573,.019,bar,Q);
            for(let i=0;i<8;i++){
              const a=i*pi/4;
              cyl(x+s*.171,y+.196*Math.sin(a),z0+.196*Math.cos(a),.039,.039,.016,coal,8,0,Q);
              cyl(x+s*.193,y+.092*Math.sin(a),z0+.092*Math.cos(a),.018,.018,.027,silver,6,0,Q);
            }
            rb(s*(half-.383),.678,z0,.157,.551,1.067,.127,0x40554a);
            cyl(s*(half-.275),y,z0,.482,.482,.051,black,28,0,Q);
            for(let i=0;i<12;i++){
              const a=(i+.5)*pi/12;
              b(s*(half-.023),y+.511*Math.sin(a),z0+.511*Math.cos(a),.091,.061,.142,line,0,0,-a)
            }
          }else{
            cyl(s*1.012,y,z0,.13,.13,.222,slate,12,0,Q);
            b(s*.959,y+.116,z0,.191,.281,.469,coal)
          }
        }
      }
    }
  }
  const slate=0x525d60;
  bogies();
  function frontEnd(){
    // Two-piece windshield, thin ceramic surround and daylight running lights.
    const low=bus?.973:.696,hi=ceiling-(bus?.311:.304),h=hi-low;
    const cap=bus?.214:-.379;
    rb(0,(low+cap)/2,F+.163,width-.031,low-cap,.334,.109,bus?body:line);
    rb(0,(ceiling+.132+hi)/2,F+.187,width-.025,ceiling+.132-hi,.372,.109,dark);
    for(let s of both){
      rb(s*(half-.082),(low+hi)/2,F+.129,.147,h+.112,.221,.064,dark);
      rb(s*(half-.012),(low+hi)/2,F+.194,.042,h+.057,.097,.02,body)
    }
    b(0,(low+hi)/2,F+.044,width-.21,h,.02,windshield);
    b(0,low+.013,F+.09,width-.198,.095,.145,black);
    b(0,hi-.018,F+.095,width-.186,.077,.147,black);
    b(0,hi-.129,F+.102,width-.182,.184,.019,glass);
    if(bus){
      b(0,(low+hi)/2,F+.011,.059,h,.063,coal);
      rb(0,hi+.173,F-.013,1.923,.342,.069,.036,black);
      text(name,0,hi+.177,F-.055,1.804,.251,pi);
      text(name,0,hi+.164,R+.014,1.608,.223,0);
      text(name,-half-.015,2.473,-1.431,1.907,.184,-Q);
      text('市バス',.697,.826,F-.014,.528,.139,pi,'#154b3a','transparent');
      text('ノンステップバス',-.632,.818,F-.021,.717,.116,pi,'#124a3a','transparent');
    }else{
      // Off-centre cab door, twin lenses and stainless collision posts.
      const x=-.377;
      rb(x,.299,F-.018,.78,.897,.088,.029,line);
      for(let s of both){
        b(x+s*.37,1.123,F+.009,.062,2.325,.092,black);
        b(x+s*.324,1.118,F-.018,.046,2.332,.029,polished);
      }
      b(x,.712,F-.044,.746,.089,.035,polished);
      b(x,.038,F-.079,.746,.08,.099,polished);
      b(x,.423,F-.076,.219,.029,.042,bar);
      rb(.49,hi+.142,F-.011,1.278,.276,.049,.023,black);
      text(name,.49,hi+.144,F-.045,1.174,.192,pi,'#f3efe2');
      text(tozai?'50':'20',-.923,hi+.163,F-.029,.279,.151,pi,'#eee8d4','#171d21');
      text(tozai?'5103':'2131',.636,.109,F-.024,.578,.135,pi,'#f7f3e8',line);
      for(let s of both){
        b(s*(half-.138),.522,F-.034,.187,1.151,.098,accent);
        b(s*(half-.258),.531,F-.025,.064,1.177,.067,body)
      }
    }
    for(let s of both){
      let x=s*(half-(bus?.314:.25)),y=bus?.541:.354;
      rb(x,y,F-.034,bus?.473:.353,.256,.098,.053,coal);
      rb(x,y+.018,F-.088,bus?.359:.252,.126,.025,.014,lamp);
      rb(x,y-.081,F-.093,.216,.029,.024,.011,led);
      let w=s*.589;
      beam([w-.194,low+.033,F-.067],[w+.197,low+.544,F-.078],.018,coal,7);
      beam([w-.215,low+.351,F-.083],[w+.333,low+.671,F-.083],.023,dark,7);
    }
    // Dashboard seen both from inside and through the windscreen.
    if(!bus){
      // Front skirt, emergency door fittings and contour details.
      rb(0,-.337,F+.121,width-.134,.103,.347,.043,polished);
      rb(0,-.497,F+.116,1.881,.257,.401,.059,slate);
      b(0,-.437,F-.097,.465,.153,.176,dark);
      rb(0,-.442,F-.196,.237,.137,.118,.033,coal);
      for(let i=0;i<8;i++)b(.684,.298+i*.027,F-.032,.389,.015,.028,slate);
      b(.721,.568,F-.032,.148,.157,.08,cream);
      b(.721,.565,F-.081,.066,.096,.029,line);
      b(-.367,1.031,F-.057,.662,.045,.042,polished);
      for(let j of both){
        const x=j*(half-.097);
        if(tozai){
          b(x,1.39,F-.034,.147,1.526,.091,accent);
          b(x,.355,F-.059,.107,.699,.053,line)
        }else{
          for(let k=0;k<3;k++)b(x-.081*j,.816+.055*k,F-.102,.264,.023,.021,cream)
        }
        cyl(x,-.028,F-.093,.047,.047,.046,red,12,0,0,Q);
        rb(x,.957,F-.063,.101,.334,.061,.027,polished)
      }
    }
    rb(.626,floor+.683,F+.508,.976,.198,.349,.049,slate);
    b(.586,floor+.827,F+.577,.617,.133,.172,navy,0,0,-.311);
    for(let i=0;i<5;i++)b(.409+i*.067,floor+.865,F+.688,.031,.037,.043,i%2?led:red);
    b(.725,floor+.842,F+.686,.192,.107,.013,0x587e75);
    b(0,floor+.599,F+.363,width-.417,.089,.267,dark)
  }
  frontEnd();
  function handrail(x,a,z,y,n){
    beam([x,y,a],[x,y,z],.024,polished);
    for(let i=0;i<n;i++){
      const v=a+(i+.45)*(z-a)/n;
      b(x,y-.115,v,.024,.214,.042,0xd9ceb7);
      b(x,y-.044,v,.046,.061,.052,bronze);
      torus(x,y-.262,v,.071,.014,cream,Q,0,14);
    }
    for(let i=0;i<3;i++){
      let v=a+.061+(z-a-.116)*i*.5;
      beam([x,y-.003,v],[x,ceiling-.034,v],.019,polished)
    }
  }
  const bronze=0x6b6457;
  const cushionSpacing=.492;
  if(bus){
    // Light green Kyoto city bus body and dark emerald lower bands.
    for(let s of both){
      for(let [a,d] of [[F+.052,-3.42],[-2.414,2.322],[3.358,R-.053]]){
        side(s,(a+d)/2,.343,-.047,d-a,.293,.091,body);
        side(s,(a+d)/2,.244,.004,d-a,.057,.022,line);
        for(let u=a+.514;u<d;u+=.927)side(s,u,.372,.007,.014,.224,.012,0x49624f);
      }
      for(let z of [-2.926,2.839]){
        side(s,z,.981,-.035,1.061,.059,.088,line);
        side(s,z,.539,-.681,1.321,.327,.041,dark)
      }
      side(s,3.833,.693,.021,1.277,.164,.011,line);
      side(s,3.394,.693,.029,.055,.166,.014,body);
      side(s,4.259,.693,.029,.055,.166,.014,body);
      // External rearview mirrors.
      beam([s*(half-.117),2.309,F+.174],[s*(half+.183),2.266,F-.357],.033,coal);
      beam([s*(half+.183),2.266,F-.357],[s*(half+.208),1.932,F-.361],.029,coal);
      rb(s*(half+.209),1.947,F-.365,.194,.334,.103,.044,dark,s*.344);
      rb(s*(half+.209),1.947,F-.309,.163,.304,.017,.008,polished,s*.344)
    }
    b(0,.331,F-.008,width-.123,.194,.147,line);
    b(0,.686,F-.015,width-.21,.058,.112,line);
    for(let j=0;j<4;j++)b(0,.51+j*.047,F-.028,1.09,.028,.044,slate);
    text('京都 200\nか 29-13',0,.399,F-.087,.379,.214,pi,'#f6edce','#214936');
    for(let s of both){
      for(let v of [-1.932,1.692,4.604]){
        side(s,v,.582,.009,.102,.047,.023,led);
        side(s,v,.396,.003,.27,.064,.022,slate)
      }
      for(let j of [-1,1])side(s,j*2.461,2.619,-.039,4.817,.053,.092,line);
      side(s,3.833,1.057,.016,1.611,.207,.043,body);
      text('京都市交通局',s*(half+.044),1.06,3.837,1.443,.154,s*Q,'#164c39','transparent');
    }
    for(let z of [-2.926,2.839])for(let s of both){
      rb(s*(half-.099),.61,z+.532,.151,.691,.042,.014,dark);
      side(s,z-.332,.902,.013,.057,.038,.016,bar)
    }
    // Split air-conditioning pod, rear glass, service doors, stop lamps.
    rb(0,ceiling+.193,.253,1.993,.292,4.628,.108,silver);
    for(let z of [-.907,.824,1.739]){
      cyl(0,ceiling+.336,z,.398,.399,.037,slate,21);
      for(let i=0;i<4;i++)b(0,ceiling+.366,z,.729,.021,.044,silver,i*pi/4)
    }
    for(let s of both)rb(.739*s,ceiling+.147,-3.441,.32,.103,1.786,.037,body);
    rb(0,.819,R-.135,width-.04,1.182,.249,.111,body);
    rb(0,2.461,R-.123,width-.049,.445,.238,.086,dark);
    for(let s of both){
      rb((half-.106)*s,1.826,R-.17,.187,1.127,.293,.057,dark);
      rb(.963*s,.811,R-.003,.186,.647,.06,.028,coal);
      b(.963*s,.904,R+.039,.123,.215,.031,red);b(.963*s,.683,R+.039,.123,.136,.031,led)
    }
    b(0,1.829,R-.11,width-.271,.849,.022,glass);
    for(let i=0;i<8;i++)b(0,.665+i*.059,R-.003,1.268,.023,.052,slate);
    b(0,.397,R+.009,width-.241,.103,.083,line);
    text('京都 200\nか 29-13',.564,.513,R+.032,.382,.191,0,'#f6edce','#214936');
    text('京都市交通局',half+.014,1.073,.027,1.207,.191,Q,'#14483a','transparent');
    // Ticket machine, change slot, contactless pad and partition behind driver.
    rb(-.075,.83,F+1.061,.416,.929,.488,.055,0x607979);
    rb(-.075,1.309,F+1.061,.456,.127,.509,.038,dark);
    b(-.075,1.382,F+1.088,.239,.034,.119,black);
    b(-.075,1.373,F+.941,.149,.022,.092,0x84b134);
    text('運賃',-.075,1.149,F+1.308,.361,.142,0,'#edeadc','#2e4551');
    rb(-1.044,1.212,-.433,.227,.337,.229,.044,navy);
    b(-1.044,1.22,-.307,.173,.241,.019,blue);
    text('IC',-1.043,1.235,-.292,.145,.143,0,'#f5f9ff','#166779');
    b(.664,.923,F+1.713,1.088,1.14,.077,cream);
    b(.664,1.891,F+1.713,1.088,.82,.036,glass);
    b(.664,1.433,F+1.784,1.163,.06,.049,orange);
    b(0,2.343,F+1.649,1.042,.311,.093,coal);
    text(name,0,2.349,F+1.707,.941,.195,0);
    torus(.638,1.145,F+.785,.203,.022,coal,0,-1.077);
    beam([.638,.914,F+.506],[.638,1.145,F+.785],.061,slate);
    for(let i=-1;i<=1;i++)beam([.638,1.145,F+.785],[.638+i*.182,1.147+(i?.027:-.071),F+.788+(i?.079:-.177)],.022,dark);
    for(let s of both){
      b(.563*s,ceiling-.076,0,.17,.061,length-1.057,lamp);
      handrail(.486*s,-3.218,2.158,ceiling-.216,9);
      seat(.857*s,-2.862,pi,seatMat,false,.443);
      for(let j=0;j<3;j++)seat(s*.886,-1.817+j*.612,-s*Q,priority,true);
      for(let j=0;j<4;j++){
        let v=1.468+j*.899;
        for(let t=0;t<2;t++)seat(s*(.502+t*.482),v,pi,seatMat,false,j===1||j===2?.448:.154)
      }
      for(let v of [-2.445,-.323,1.156,3.911]){
        beam([s*.514,floor,v],[s*.514,ceiling-.017,v],.021,orange);
        rb(s*.514,1.468,v,.071,.127,.101,.018,orange);b(s*.514,1.47,v+.058,.048,.068,.024,red)
      }
    }
    for(let j=0;j<2;j++)seat(.941,.154+j*.545,-Q,priority,true);
    b(0,.437,3.062,2.316,.139,3.742,slateMat());
    for(let s of both)b(.707*s,.713,2.867,1.019,.483,1.701,slateMat());
    hero=[-.502,floor+.154,1.468,0];
    passengers.push([.886,floor,-1.205,-Q],[-.886,floor,-1.817,Q],[.984,floor+.448,3.266,0]);
    camera=[.079,1.952,2.41,-.19];
  }


  else {
    // Subway commuter layout. The 50 series has three doors per side,
    // while the larger Karasuma car has four and a wider aisle.
    rb(0,-.164,0,width-.097,.253,length-.165,.104,slate);
    for(let s of both){
      side(s,0,-.092,-.074,length-.259,.19,.102,body);
      side(s,0,ceiling+.082,-.082,length-.261,.137,.131,polished);
      side(s,0,ceiling-.105,-.418,length-.753,.065,.167,lamp);
      side(s,0,ceiling-.139,-.487,length-.706,.017,.026,bar);
      // Luggage rack with transparent support shelf.
      for(let j=0;j<stops.length-1;j++){
        const a=stops[j]+.921,d=stops[j+1]-.921,m=(a+d)/2;
        side(s,m,1.766,-.317,d-a+.081,.021,.341,glass);
        side(s,m,1.766,-.48,d-a+.117,.046,.049,polished);
        for(let t of [a,m,d]){
          beam([s*(half-.136),1.979,t],[s*(half-.477),1.749,t],.021,bar)
        }
        // 6 contiguous seats with individual fabric cushions and matching head rests.
        const n=6,step=Math.min(cushionSpacing,(d-a+.183)/n);
        const pr=(s>0&&j===stops.length-2)||(s<0&&j===0);
        rb(s*(half-.317),.213,m,.407,.389,n*step+.023,.056,silver);
        for(let k=0;k<n;k++){
          const z=m+(k-(n-1)*.5)*step;
          const x=s*(half-.393);
          rb(x,.409,z,.491,.112,step-.007,.045,pr?priority:seatMat);
          rb(s*(half-.191),.687,z,.148,.522,step-.004,.046,pr?priority:seatMat,0,-s*.078);
          b(s*(half-.113),1.037,z,.042,.063,step-.011,pr?blue:line);
          if(k%2===1&&k<5)beam([s*(half-.68),.433,z+step*.5],[s*(half-.68),ceiling-.086,z+step*.5],.016,polished);
        }
        handrail(s*(half-.772),a-.537,d+.537,ceiling-.231,10);
        for(let dir of both){
          let z=m+dir*(n*step/2+.056);
          rb(s*(half-.429),.61,z,.619,.968,.079,.034,cream);
          rb(s*(half-.668),1.201,z,.052,.792,.054,.019,orange);
          beam([s*(half-.663),1.517,z],[s*(half-.472),1.763,z],.023,polished)
        }
        if(pr)text('優先席',s*(half-.153),1.451,m,.794,.246,-s*Q,'#ffffff','#29617d');
        if(!tozai)side(s,m,1.98,-.181,d-a,.094,.067,wood)
      }
      for(let j=0;j<3;j++){
        const z=(j-1)*2.313;
        rb(s*.721,-.473,z,.519,.433,1.992,.036,slate);
        for(let k=0;k<7;k++)b(s*.993,-.472,z+(k-3)*.209,.022,.231,.067,coal)
      }
    }
    // Floor strips, doorway codes, and route diagrams.
    for(let s of both){
      b(s*(half-.816),floor+.005,0,.039,.008,length-.933,0x746b5f);
      b(s*(half-.851),floor+.006,0,.014,.011,length-.933,accent);
      for(let z of stops){
        b(s*(half-.393),floor+.008,z,.37,.013,1.336,0xd7a241);
        for(let k=-3;k<=3;k++)b(s*(half-.425),floor+.016,z+.185*k,.231,.008,.019,cream)
      }
      for(let i=0;i<stops.length-1;i++){
        const z=(stops[i]+stops[i+1])*.5;
        side(s,z,1.99,-.203,1.599,.169,.032,cream);
        side(s,z,1.993,-.227,1.426,.023,.017,line);
        for(let k=-5;k<=5;k++){
          cyl(s*(half-.245),1.993,z+.132*k,.034,.034,.019,k===-3?led:line,8,0,Q);
          if(k%2===1)side(s,z+.13*k,2.044,-.239,.078,.013,.014,coal)
        }
      }
    }
    // Cab partition and the end vestibule are separate structures.
    const div=F+1.932;
    b(0,.47,div,width-.159,.90,.131,cream);b(0,1.571,div,width-.268,1.287,.044,glass);
    for(let x of [-half+.185,-.361,.382,half-.185])b(x,1.462,div,.117,1.228,.149,bar);
    b(0,2.042,div,width-.179,.322,.147,cream);
    b(0,1.938,div+.119,1.213,.284,.112,coal);
    text(name,0,1.937,div+.187,1.064,.18,0,'#fff3c2','#172c32');
    b(-.749,1.287,div+.087,.081,.412,.083,polished);
    b(0,.54,div+.084,.804,.698,.057,polished);
    b(0,.551,div+.121,.723,.628,.039,0xbeb9aa);
    b(0,.819,div+.147,.216,.037,.033,bar);
    for(let s of both){
      b(s*.803,.477,div+.081,.619,.708,.046,0xbfb9a8);
      b(s*.803,.523,div+.114,.514,.457,.031,cream);
      b(s*.803,.687,div+.141,.469,.097,.026,line);
      for(let k=0;k<4;k++)b(s*.803,.36+k*.063,div+.136,.379,.016,.014,bar)
    }
    text('乗務員室',0,.609,div+.156,.592,.147,0,'#293337','transparent');
    rb(0,1.116,R-.146,width-.038,2.407,.297,.089,body);
    b(0,1.064,R-.313,.951,2.076,.112,coal);b(0,1.071,R-.383,.832,1.924,.077,polished);
    b(0,1.377,R-.434,.663,.906,.051,slate);b(0,.578,R-.423,.687,.452,.028,body);
    for(let s of both){
      b(s*.722,1.373,R-.319,.394,.892,.128,dark);b(s*.722,1.369,R-.393,.33,.774,.035,slate);
      b(s*.708,1.018,R-.093,.37,1.646,.212,line);
      b(s*.731,.397,R+.021,.189,.132,.097,red);
      b(s*.738,.414,F+.947,.074,.777,.172,dark)
    }
    for(let i=0;i<4;i++){
      const v=(i-1.5)*(length-3.293)*.247;
      b(0,ceiling-.089,v,.507,.064,1.041,bar);
      for(let j=0;j<7;j++)b(0,ceiling-.128,v+(j-3)*.118,.41,.017,.051,slate)
    }
    for(let i of both){
      rb(0,ceiling+.213,i*length*.211,1.693,.219,4.531,.079,silver);
      for(let j=0;j<9;j++)b(0,ceiling+.326,i*length*.211+(j-4)*.407,1.362,.038,.157,slate);
    }
    const x=half-.391,m=(stops[0]+stops[1])*.5;
    hero=[-x,floor,m+.241,Q];
    passengers.push([x,floor,m-.728,-Q],[x,floor,m+.741,-Q],[-x,floor,m+4.407,Q]);
    camera=[.084,1.523,m+2.281,-.351]
  }
  for(let obj of roundCache.values())obj.dispose();
  doors(0);
  return {seat:hero,driver,passengers,inside:camera,length,width,doors};
}


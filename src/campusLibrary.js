// First-floor rooms use the east-facing frame of Kyoto University Main Library.
// See CREDITS.txt for the 2026 plan and library tour reference.
import * as T from 'three';

import {roomEmitters} from './luminaires.js'
export function libraryRooms(c,L,tools) {
  const lamps=roomEmitters(c,'KyotoLib',L,[-25.32,.349,-52.086],[25.32,5.1,.395],2.962)
  for(let x=-23.618;x<=24;x+=4.369)if(Math.abs(x)>4.011)lamps?.window(x,2.633,-1.049,3.067,.732)
  for(let z=-4.378;z>=-39.281;z-=4.105)for(let x of [-24.319,24.318])lamps?.window(x,2.761,z,3.97,.857,Math.PI/2)
  for(let i=0;i<4;i++)lamps?.window(2.387+6.546*i,2.51,-50.959,4.297,.927)

  const {b,bl,cy,beam,rect,sub,text}=L,{occlude,owned,french,glass,brass,pine,honey,oak,ash,granite,slate,marble,trim,lights,bronze,cream,ink,book}=tools;
  const pi=Math.PI,Q=pi/2,both=[-1,1];
  let seed=1946;
  const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const softWhite=0xe2e1d8,steel=0x696d71,deep=0x213451,vermilion=0xaf4334;
  const yellowWood=c.mat('wood','#ba8d59'),redBrick=c.mat('brick','#905035');
  const glassWall=new T.MeshPhongMaterial({color:0x95b6bd,shininess:68,transparent:true,opacity:.195,depthWrite:false});owned.push(glassWall);
  function wall(x,z,w,d,m=trim){
    b(x,2.635,z,w,4.027,d,m);bl(x,z,w,d);
    b(x,.805,z,w+.042,.176,d+.042,slate);
  }
  function sign(s,x,y,z,w,h=.38,angle=0,col=deep){
    b(x,y,z,w,.04+h,.058,col,angle);
    text(s,x+.037*Math.sin(angle),y,z+.037*Math.cos(angle),w-.092,h-.022,cream,'transparent','sans',angle)
  }
  function glassPartition(f,len){
    f.b(0,2.62,0,len,3.826,.046,glassWall);
    for(let y of [.8,1.684,3.501,4.431])f.b(0,y,0,len,.059,.078,y===1.684?softWhite:steel);
    const n=Math.ceil(len/1.504);
    for(let i=0;i<=n;i++)f.b(len*(i/n-.5),2.623,0,.055,3.778,.071,steel);
    f.bl(0,0,len,.086)
  }
  // Per-book geometry and spine labels are batched together. Both faces of
  // the freestanding stacks have books, with staggered bindings and endcaps.
  const positions=[],colors=[],uv=[],tri=[];
  const bookMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});owned.push(bookMat);
  const palette=[0x903932,0x495e52,0xd9c596,0x285069,0x794139,0x595844,0x793038,0x544862,0xe4d3b2,0x66574d,0xbc9450,0xd8d2be,0x202d41];
  function quad(points,tint){
    let j=positions.length/3;
    const k=new T.Color(tint);
    for(let p of points){positions.push(...p);colors.push(k.r,k.g,k.b);uv.push(0,0)}
    tri.push(j,j+1,j+2,j,j+2,j+3)
  }
  function stacks(x,z,w,title,rows=5){
    b(x,.841,z,w,.216,.578,steel);bl(x,z,w+.04,.591);
    b(x,.929+rows*.191,z,w,rows*.377,.421,0x343338);
    b(x,.991+rows*.389,z,w+.045,.083,.648,yellowWood);
    for(let d of both){
      b(x+d*w*.5,.928+rows*.191,z,.066,rows*.395+.125,.639,yellowWood);
      if(title)sign(title,x+d*(w*.5+.046),.65+rows*.393,z,.553,.218,d*Q);
    }
    for(let r=0;r<rows;r++){
      const y=.947+r*.391;
      b(x,y,z,w,.041,.609,0x383e41);
      for(let s of both){
        let u=-w/2+.048;
        while(u<w/2-.109){
          const size=Math.min(w/2-.06-u,.035+rnd()*.065), h=.214+rnd()*.132;
          const left=x+u,right=left+size-.006,front=z+s*(.258+rnd()*.054),back=z+s*.158;
          const p=(u,y,v)=>[u,y,v],bottom=y+.021,top=bottom+h;
          let tone=palette[Math.floor(rnd()*palette.length)];
          let face=[p(left,bottom,front),p(right,bottom,front),p(right,top,front),p(left,top,front)];
          if(s<0)face.reverse();quad(face,tone);
          quad([p(left,top,front),p(left,top,back),p(right,top,back),p(right,top,front)],0xd3bf95);
          for(let side of [left,right])quad([p(side,bottom,front),p(side,top,front),p(side,top,back),p(side,bottom,back)],tone);
          if(size>.069&&h>.287){
            const v=front+s*.002,imprint=palette.indexOf(tone)%2?0xd6bf89:0xb4bead;
            quad([p(left+.006,top-.049,v),p(right-.006,top-.049,v),p(right-.006,top-.042,v),p(left+.006,top-.042,v)],imprint)
          }
          if(rnd()<.699){
            let h1=bottom+.045;
            const v=front+s*.003;
            let tag=[p(left,h1,v),p(right,h1,v),p(right,h1+.042,v),p(left,h1+.042,v)];
            if(s<0)tag.reverse();quad(tag,0xede0c5)
          }
          u+=size;
        }
      }
    }
    occlude(L,x,.751,z,w*1.19,1.129,true)
  }
  function chair(x,z,a,col=0x873d4a){
    let f=sub(x,z,a);
    for(let s of both){
      f.b(.204*s,.964,.011,.041,.477,.417,steel);f.b(.204*s,1.302,-.191,.04,.365,.051,steel);
    }
    f.b(0,1.183,0,.491,.08,.469,col);f.b(0,1.435,-.242,.478,.293,.081,col,0,0,-.123);
    f.bl(0,0,.474,.457);occlude(f,0,.757,0,.839,.948)
  }
  function table(x,z,w,d,mat=yellowWood){
    b(x,1.439,z,w,.079,d,mat);bl(x,z,w,d);
    for(let s of both)b(x+s*(w*.5-.138),1.056,z,.084,.694,d-.174,steel);
    b(x,1.353,z,w-.218,.124,d-.108,ash);
    occlude(L,x,.753,z,w*1.251,d*1.29,true)
  }
  function pc(x,y,z,turn=0){
    let f=sub(x,z,turn);
    f.b(0,y+.019,0,.283,.032,.172,steel);f.b(0,y+.126,0,.057,.22,.069,steel);
    f.b(0,y+.334,0,.558,.359,.062,0x252731);
    f.b(0,y+.341,.036,.509,.294,.019,0xacc6cf);
    f.b(0,y+.441,.049,.506,.047,.015,0x275682);
    for(let i=0;i<3;i++)f.b(-.025,y+.256+i*.051,.052,.326,.014,.012,cream);
    f.b(0,y+.025,.204,.417,.03,.121,steel)
  }
  function copier(x,z,name){
    b(x,1.204,z,.857,.953,.606,softWhite);b(x,1.832,z-.072,.86,.461,.482,softWhite);
    b(x,1.784,z+.203,.561,.302,.059,steel);b(x,1.784,z+.241,.515,.251,.017,0x7299a4);
    b(x,1.481,z+.32,.748,.098,.054,bronze);b(x,1.364,z+.439,.785,.064,.376,softWhite);
    bl(x,z,.891,.834);sign(name,x,2.154,z,.937,.213,0,0x54824e)
  }
  // A continuous floor and independent walls make all three public wings
  // accessible from the same doorway. Staff-only areas are enclosed.
  rect(12.73,-46.498,25.72,11.94,'#b19365');
  b(0,.359,-20.55,51.11,.722,41.09,'paving');
  b(12.769,.359,-46.701,25.579,.722,11.265,'paving');
  b(0,4.62,-20.55,50.822,.251,41.091,trim);
  b(12.776,4.62,-46.702,25.542,.254,11.28,trim);
  for(let s of both){
    wall(s*25.318,-20.523,.414,41.101,redBrick);
    wall(s*18.696,-.237,13.472,.466,redBrick);
    for(let j=0;j<6;j++){
      const z=-3.282-j*6.323;
      b(25.054*s,2.602,z,.189,2.039,5.641,french);
      for(let k of [-1,0,1])b(24.942*s,2.605,z+k*1.393,.216,2.104,.048,steel);
      b(24.875*s,1.543,z,.415,.121,5.737,marble);
      for(let k of [-1,1])b(24.804*s,2.997,z+k*2.695,.16,1.325,.227,cream)
    }
  }
  wall(-12.71,-40.831,25.791,.485,redBrick);
  wall(12.792,-52.163,25.532,.419,redBrick);
  wall(25.291,-46.4,.47,11.404,redBrick);wall(.133,-46.45,.337,11.588,redBrick);
  for(let k=0;k<6;k++){
    let x=2.438+4.149*k;
    b(x,2.768,-51.929,3.719,2.239,.113,french);
    b(x,2.768,-51.811,.068,2.207,.089,cream)
  }
  // White self-service gates, a striped mat and the circulation desk.
  b(0,.735,-5.396,5.375,.024,3.498,0x743a3c);
  for(let i=0;i<26;i++)b(0,.748,-3.791-i*.127,5.357,.008,.019,0x503a3e);
  for(let j of [-1.772,1.772]){
    b(j,1.213,-5.486,.246,.982,1.058,softWhite);bl(j,-5.486,.249,1.087);
    b(j,1.639,-5.467,.269,.157,1.091,0xeae8db);
    b(j,1.728,-5.162,.137,.026,.227,0x394966);b(j,1.733,-5.068,.127,.011,.034,0x76c38e);
    b(j,1.271,-5.21,.11,.276,.501,steel);
    b(j-Math.sign(j)*.202,1.486,-5.42,.283,.124,.059,deep);
  }
  wall(-3.996,-2.797,2.473,.107,trim);
  sign('学習室 24   ←',-3.912,2.659,-2.718,2.097,.418);
  // Left-front quiet study room. Glass walls leave the side entrance visible.
  glassPartition(sub(-5.176,-1.173,Q),1.72);glassPartition(sub(-5.176,-7.753,Q),6.346);
  glassPartition(sub(-15.197,-18.046),19.817);
  b(-15.223,.732,-9.151,19.449,.024,17.289,c.mat('plaster','#777874'));
  for(let j=0;j<4;j++){
    const x=-8.672-j*4.436;
    table(x,-9.315,1.712,12.377);
    b(x,1.726,-9.315,.035,.56,12.131,cream);
    for(let k=0;k<5;k++)for(let d of both){
      const z=-4.629-k*2.289;
      chair(x+d*1.283,z,-d*Q);
      if((j+k)%2===0)book(L,x+d*.382,1.487,z+(.4*rnd()),j+k)
    }
    b(x,1.124,-3.198,1.743,.774,.131,yellowWood)
  }
  sign('学習室 24',-14.297,3.677,-17.966,3.275,.457);
  L.spot('study24','自习室 24',-6.67,2.294,-2.561,'从图书馆门厅向左进入长时间开放的自习室。这里的座位以隔板相分，适合安静地读完一章。','自习',2.93);
  b(-4.025,1.203,-13.085,2.482,.957,5.311,oak);bl(-4.025,-13.085,2.48,5.306);
  b(-4.025,1.719,-13.085,2.597,.11,5.409,yellowWood);
  b(-3.278,1.193,-10.868,3.968,.939,.984,oak);bl(-3.278,-10.868,3.98,.998);
  b(-3.278,1.701,-10.868,4.025,.109,1.059,yellowWood);
  sign('カウンター     INFORMATION',-3.253,1.29,-10.346,3.649,.351);
  pc(-2.321,1.762,-10.925);pc(-3.877,1.776,-13.201,Q);
  for(let k=0;k<6;k++)book(L,-4.466,1.777+k*.058,-11.06,k);
  occlude(L,-3.338,.756,-11.316,5.217,3.043,true);
  wall(-7.866,-13.55,4.794,7.683,redBrick);
  for(let j=0;j<9;j++)b(-5.391,1.722,-10.49-j*.788,.215,.826,.61,oak);
  sign('スタッフ専用',-5.347,2.767,-13.47,2.667,.434,Q);
  copier(-1.781,-15.334,'自動返却機');copier(2.672,-24.154,'自動貸出機');
  L.spot('library','附属图书馆 · 借阅台',-1.21,2.13,-9.288,'你借到了一本京都近代建筑图录。入口左侧是自习室，向右可查阅期刊与参考书。后方的学习中心设有讨论桌。','借书',3.91);
  // Stacks and student services in the right-hand wing.
  wall(10.463,-16.31,7.818,4.831,softWhite);
  b(10.417,2.011,-13.855,1.883,2.596,.102,steel);
  for(let d of both)b(10.43+d*.432,2.037,-13.766,.843,2.479,.125,barColor());
  function barColor(){return 0xaba59a}
  sign('館内設備',10.453,3.575,-13.786,2.113,.379);
  // The public stairs end at a closed landing in the playable first floor.
  function stairCore(x,z){
    wall(x,z-2.797,3.373,.339,marble);
    for(let s of both){
      wall(x+s*1.594,z,.174,5.608,trim);
      beam([x+s*1.327,1.617,z+2.522],[x+s*1.327,4.266,z-2.227],.038,steel);
    }
    for(let i=0;i<15;i++){
      let h=.148*(i+1),p=z+2.486-i*.315;
      b(x,.72+h/2,p,3.051,h,.322,ash);b(x,.729+h,p+.009,3.072,.031,.338,softWhite)
    }
    b(x,3.62,z-2.328,3.071,1.913,.179,marble);
    bl(x,z,3.187,5.285);
    sign('2F    開架書架',x,3.662,z+2.762,2.902,.409);
    sign('見学は 1F のみ',x,1.383,z+2.758,2.071,.288,0,vermilion);
    for(let s of both)cy(x+s*1.312,1.193,z+2.791,.032,.046,.961,steel,8);
    beam([x-1.312,1.358,z+2.792],[x+1.312,1.358,z+2.792],.032,vermilion)
  }
  stairCore(4.356,-10.751);stairCore(11.205,-26.57);
  for(let i of [-1,1]){
    const x=3.074;
    b(x,1.538,-17.597+i*.791,.987,1.647,1.285,oak);bl(x,-17.597+i*.791,.988,1.266);
    pc(x-.532,1.527,-17.597+i*.791,-Q)
  }
  sign('蔵書検索  KULINE',2.469,2.723,-17.607,2.685,.342,-Q);
  for(let i=0;i<4;i++)for(let t=0;t<2;t++){
    const x=9.967+t*6.547,z=-3.31-i*2.623;
    stacks(x,z,4.149,t?'参考図書':'日本',4)
  }
  for(let i=0;i<4;i++)stacks(17.43,-14.158-i*2.493,4.124,i<2?'語学辞書':'京都',5);
  // New journals displayed face-on rather than spine-out.
  let x=17.535,z=-25.53;
  b(x,1.836,z,4.892,2.196,.539,yellowWood);bl(x,z,4.892,.632);
  for(let k=0;k<3;k++){
    const y=1.022+k*.613;
    b(x,y,z+.314,4.808,.069,.218,oak);
    for(let j=0;j<9;j++){
      if((j+2*k)%4===2)continue;
      const p=x-2.116+j*.522;
      b(p,y+.239,z+.313,.32,.422,.02,palette[(j+k)%palette.length],0,0,-.102);
      b(p,y+.364,z+.334,.253,.067,.014,cream);b(p,y+.201,z+.353,.228,.162,.014,steel);
    }
  }
  sign('新 着 雑 誌',x,3.229,z+.273,3.314,.456);
  for(let j=0;j<7;j++){
    const z=-3.647-j*3.851;
    table(23.189,z,1.222,2.763);
    for(let s of both)chair(22.199,z+s*.651,Q,0x486778);
    book(L,23.1,1.491,z,4+j)
  }
  L.spot('serials','期刊与京都资料',17.332,2.161,-23.986,'沿北侧阅览席向里走，书架上陈列着新到期刊。旁边是京都地方文献和语言辞典。','翻阅',2.482);
  // Staff rooms and group-study area, with the fan-shaped timber supports
  // visible in the university's introduction to its 1F learning commons.
  wall(-15.767,-29.664,18.701,21.793,redBrick);
  glassPartition(sub(-2.976,-38.922),6.265);
  sign('貴重図書閲覧室',-3.364,3.73,-38.671,4.944,.413);
  table(-3.541,-34.087,3.622,1.071);
  for(let i=-1;i<=1;i++)book(L,-3.531+i*.87,1.492,-34.06,i+1);
  b(12.287,.734,-39.718,24.156,.027,20.496,c.mat('plaster','#62708b'));
  glassPartition(sub(15.856,-29.531),17.621);
  for(let d of both)b(3.746+d*2.802,4.103,-29.287,.029,.768,.033,steel);
  sign('ラーニング・コモンズ    LEARNING COMMONS',3.746,3.57,-29.287,6.684,.475);
  const lamella=c.mat('wood','#c79a6b');
  for(let x of [4.341,12.599,20.763])for(let z of [-34.989,-44.811]){
    bl(x,z,.691,.689);
    cy(x,1.593,z,.337,.269,1.721,lamella,12);
    for(let i=0;i<8;i++){
      const a=i*pi/4,g=sub(x,z,a);
      const path=[[0,1.943],[.334,2.821],[.794,3.497],[1.402,3.935],[2.089,4.187],[2.695,4.339]];
      for(let k=1;k<path.length;k++){
        const [p,y]=path[k-1],[q,h]=path[k];
        g.b((p+q)/2,(y+h)/2,0,Math.hypot(q-p,h-y)+.078,.28,.091,lamella,0,Math.atan2(h-y,q-p))
      }
    }
    occlude(L,x,.759,z,1.781,1.871)
  }
  for(let x of [4.876,12.445,19.864])for(let z of [-31.942,-39.579,-48.356]){
    table(x,z,3.921,1.441,softWhite);
    for(let d of both)for(let i=-1;i<=1;i++)chair(x+i*1.241,z+d*1.098,d===1?pi:0,0xc0c5c0);
    if(x<10)pc(x+1.148,1.483,z);
    book(L,x-.902,1.481,z,1);
  }
  for(let i=0;i<3;i++){
    let z=-37.14-i*2.317;
    b(23.412,1.981,z,2.031,2.583,2.018,steel);bl(23.412,z,2.035,2.015);
    b(22.372,1.914,z,.043,2.217,1.739,french);
    sign('個室ブース',22.331,3.387,z,1.57,.234,-Q);
  }
  L.spot('commons','学习共享空间',4.017,2.142,-30.289,'抬头看看浅色木构件怎样从柱脚向四周展开。这里允许小组讨论，其余阅览席请保持安静。','研讨',3.342);
  for(let z=-2.433;z>-51;z-=4.62)for(let x of [-20,-13,-5.649,1.501,8.88,16.21,22.898]){
    if(x<0&&z<-18.2)continue;
    lamps?.bar(x,4.083,z,2.613,1.692,[.974,.976,.983],0,8.89)
    b(x,4.436,z,2.734,.113,.29,steel);b(x,4.371,z,2.619,.038,.244,lights)
  }
  for(let z=-3.434;z>-36;z-=8.855)for(let x of [-5.393,6.162,20.335]){
    if(z<-27.51)continue;
    b(x,2.602,z,.345,3.814,.351,marble);bl(x,z,.342,.353)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(tri);geo.computeVertexNormals();
  c.mesh(geo,bookMat,...L.v(0,0,0),L.a);
}


// Walk west from the linking gallery to the bust of Oda, then along
// the two opposing façades of Letters. Build around the entrances.
import {rng} from './space.js'
const {PI,sin,cos,hypot,round,max,min}=Math,Q=PI*.5,A=.066
export function lawYard(c,t){
 const {frame,paving,kit,tree,road,bench,lawn,ash,bronze,litter,occlude,bikes,parking,polygon,lights}=t
 const {grove}=t.yard
 const r=rng(619992)
 function bed(x,z,w,d,a=.069,v=.118){
   const f=frame(x,z,a),l=-w/2,u=w/2,L=-d/2,U=d/2,h=min(.54,.198*d)
   const p=[[l,L+h],[l+h,L],[u-h,L],[u,L+h],[u,U-h],[u-h,U],[l+h,U],[l,U-h]].map(q=>f.p(...q))
   lawn(p,v)
   occlude(f,0,.053,.05,w+.768,d+.64,true)
   return f
 }
 function bush(f,x,z,u,v,h=.767,k=0x486730){c.bush(...f.v(x,.114,z),u,h,v,k)}
 function plant(x,z,h,kind){
   if(c.solid(x,z,.621))return
   tree(x,z,h,kind,.096)
   if(kind==='maple'||kind==='ginkgo')litter.push([x,z,h,kind==='maple'?kind:'ginkgo'])
 }
 // The bronze head and its supporting stone remain clear from the road.
 const oda=bed(-64.223,-201.616,17.745,4.572,-Q+A)
 plant(...oda.p(4.55,.27),7.238,'maple')
 plant(...oda.p(6.801,-.337),9.021,'garden')
 plant(...oda.p(-5.914,-.381),7.84,'sakura')
 for(let s of [-1,1]){
    for(let i=0;i<6;i++)bush(oda,s*(1.55+1.214*i),-.814+.53*r(),1.421,1.726,.648+r()*.36,i%2?0x537137:0x395f32)
    for(let i=0;i<3;i++)bush(oda,s*(4.238+i*1.442),1.091,1.461,1.71,.568+r()*.21,0x486329)
 }
 oda.b(0,.129,2.571,3.414,.144,.794,paving.flags)
 oda.b(0,.114,3.279,3.647,.089,.652,paving.flags)
 oda.b(0,.079,4.101,4.127,.064,1.363,paving.flags)
 // Cherry trees and slim guards facing the iron porch. The underground
 // cabinets stay accessible on the service side of the raised strip.
 const edge=bed(-71.674,-222.375,12.644,1.694,-Q+A)
 for(let i of [-1,1])plant(...edge.p(i*4.025,.091),i>0?8:7.381,i>0?'sakura':'kaede')
 for(let j=0;j<9;j++)bush(edge,-5.177+j*1.259,.006,1.417,1.33,.447+r()*.368)
 const ku=bed(-69.011,-183.725,12.692,2.487,-Q+A)
 plant(...ku.p(.973,.235),8.811,'garden')
 plant(...ku.p(-4.514,.098),7.831,'maple')
 for(let j=0;j<11;j++)bush(ku,5.681-j*1.134,.381,1.393,1.595,.46+r()*.737,j%3?0x52662a:0x42572e)
 const ed=bed(-92.485,-186.613,22.768,3.82,Q+.071)
 for(let x of [-8.513,-1.127,7.574])plant(...ed.p(x,.203),8.94+r()*1.69,x<0?'garden':'ginkgo')
 for(let j=0;j<12;j++)bush(ed,-9.93+j*1.735,-.782,1.536,1.839,.743+r()*.48)
 kit.light(frame(-86.107,-180.742,PI+A),0,4.784)
 bench(-87.303,-187.624,Q+A)
 bench(-87.64,-191.916,Q+A)
 bikes.line(frame(-85.131,-175.844,-Q+A),10,.645,.734,false)
 kit.serviceBox(frame(-94.861,-195.941,Q+A),1.779,1.54)
 // Between the upper floors of the North building and the lecture hall.
 road([[-59.187,-171.572],[-50.417,-169.552],[-19.746,-171.614],[-9.458,-172.811],[-9.946,-193.888],[-10.493,-199.811]],3.213,'paving',.051)
 const ent=frame(-35.081,-209.943,Q+A)
 ent.b(0,.062,.026,6.974,.088,4.583,paving.flags)
 kit.light(ent.sub(-3.85,1.67),0,4.168)
 const quad=bed(-24.78,-204.084,14.268,6.371,A)
 plant(...quad.p(-3.954,.742),8.076,'ginkgo')
 plant(...quad.p(1.643,-.949),8.437,'keyaki')
 plant(...quad.p(4.447,.585),6.638,'garden')
 for(let j=0;j<8;j++)bush(quad,-5.691+j*1.626,-2.151,1.796,1.991,.647+.342*r())
 for(let s of [-1,1])bench(...quad.p(3.126*s,3.891),A)
 kit.noCar(frame(-31.521,-210.489,Q+A))
 bikes.line(frame(-19.114,-211.93,PI+A),15,.761,.667,true)
 bikes.line(frame(-26.012,-194.873,A),10,.827,.711)
 kit.serviceBox(frame(-2.338,-205.387,-Q+A))
 kit.extinguisher(frame(-13.001,-213.489,Q+A))
 grove(frame(-4.047,-190.747,A),5.948,3.653,1,8.783,'garden')
 grove(frame(-3.625,-178.709,A),7.419,3.184,1,8.822,'keyaki')
 // Low shrubs, a small courtyard and sunlit benches beside the underpass.
 for(let [x,z,w,d] of [[-55.161,-173.322,9.896,2.981],[-43.11,-171.395,5.849,2.458],[-25.215,-175.266,7.552,2.984],[10.992,-174.786,5.741,2.249],[46.917,-176.479,10.193,3.659]]){
    const p=bed(x,z,w,d,A)
    let k=x<10?'ginkgo':'garden'
    plant(...p.p(w*.159,-.074),k==='ginkgo'?9.842:6.272,k)
    let n=round(w/1.796)
    for(let j=0;j<n;j++)bush(p,(.5+j-n/2)*(w-.431)/n,.233,min(d,2.321),1.789,.713+r()*.234,0x586b33)
 }
 kit.light(frame(-40.026,-170.681,A),0,4.226)
 kit.light(frame(42.436,-174.493,A),0,4.67)
 kit.noCar(frame(19.539,-172.442,-Q+A))
 const link=frame(29.868,-170.069,Q+A)
 link.b(0,.049,0,5.968,.037,20.395,paving.court)
 for(let s of [-1,1]){
    link.b(s*2.685,.128,0,.361,.116,19.327,0x888376)
    for(let z of [-8.418,8.469])link.b(s*2.683,.194,z,.294,.033,.671,0x615b53)
    for(let i=0;i<6;i++)link.b(s*2.747,4.135,(i-2.5)*3.414,.431,.182,.257,0x9c9b95)
 }
 // The courtyard behind the east wing narrows sharply at the lecture block.
 const bedE=bed(40.579,-208.515,14.419,7.652,A)
 plant(...bedE.p(2.876,-.267),8.946,'maple')
 plant(...bedE.p(-2.967,-1.317),8.671,'keyaki')
 for(let i=-3;i<=3;i++)bush(bedE,i*1.768,2.602,2.26,1.711,.826)
 bikes.line(frame(39.827,-199.328,A),17,.652,.697,true)
 parking.lot(32.988,-218.112,A,5,[1,3],2.461,1)
 for(let x of [11.482,18.168])kit.serviceBox(frame(x,-198.011,PI+A),1.42,1.674)
 return [
   ['法经北馆 · 织田万像',-74.516,-207.741,1.978,.21],
   ['法经东馆 · 连廊',1.628,-168.212,1.274,.351],
   ['教育学部本馆',-89.688,-163.637,-1.151,.287],
 ]
}

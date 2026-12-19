import assert from 'node:assert/strict'
import {startWeek,morning,passTime,note,framing,takeaway,week,apply} from '../src/electiveWeek.js'
const s=startWeek({major:1,origin:1,fund:0,look:0,nature:2})
assert.equal(s.time,505)
assert.equal(s.stats.academic,37)
assert.equal(morning(s),false)
s.step=6
note(s,'开学');passTime(s,85,{money:-110,fitness:3})
assert.equal(s.money,1990)
assert.equal(s.time,590)
assert.equal(s.stats.fitness,38)
apply(s,{fame:1000,hunger:-120})
assert.equal(s.stats.fame,100)
assert.equal(s.hunger,0)
assert.equal(framing(.61,.22,true,40,'clock'),3)
assert.equal(framing(.23,.12,false,3,'plate'),0)
assert.equal(framing(1.13,.19,true,9,'plate'),0)
assert.equal(framing(.11,.21,true,8,'plate'),2)
assert.equal(framing(.19,.24,true,1,'vending'),1)
s.flags.helped=true
assert.match(takeaway(s),/带/)
for(let d=1;d<=7;d++){
 assert.equal(morning(s),true)
 assert.equal(s.d,d)
 assert.equal(s.rain,[3,6].includes(d))
 assert.equal(s.step,d<7?6:7)
 assert.equal(s.time,450)
}
assert.equal(morning(s),false)
assert.equal(week(7),'下周一')
console.log('Week, first-day guard, framing, costs and return visit OK')

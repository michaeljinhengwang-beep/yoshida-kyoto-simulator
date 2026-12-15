import {renais} from './renais.js'
import {seibu} from './seibu.js'
import {healthRoom} from './hoken.js'
import {lawYard} from './lawYard.js'
import {exhibition} from './exhibition.js'
import {archives} from './archives.js'
import {shien} from './shien.js'
import {labStreets} from './labStreets.js'
import {ninth} from './ninth.js'
import {centennial} from './centennial.js'
import {fittings} from './fixtures.js'
import {parkingCars} from './keicar.js'
import {engineeringYard} from './engineeringYard.js'
import {forecourt} from './forecourt.js'
import {cityCycles} from './cycles.js'
import {ichijo} from './ichijo.js'

// All three use the metric survey frame, +X east, +Z south.
export function grounds(c,t){
 t.kit=fittings(c,t)
 t.parking=parkingCars(c,t)
 t.bikes=cityCycles(c,t)
 let v=ichijo(c,t)
 const books=forecourt(c,t)
 t.yard=engineeringYard(c,t)
 ninth(c,t)
 labStreets(c,t)
 const student=shien(c,t)
 const west=archives(c,t)
 const exhibit=exhibition(c,t)
 const lawCourt=lawYard(c,t)
 const health=healthRoom(c,t)
 const hall=centennial(c,t)
 const stage=seibu(c,t)
 const coop=renais(c,t)
 t.fabric.finish()
 t.bikes.finish()
 return {level:hall.level,views:[v,books],shien:student,steps:west.steps,history:[...west.views,stage,...coop.views,exhibit.extra,...lawCourt,health.view],health,exhibit,coop:coop.level}
}

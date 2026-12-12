import * as stars from './festival-celje.mjs';
import * as river from './festival-brisbane.mjs';
import * as vineyard from './festival-maribor.mjs';
import {relayCities} from './relay.mjs';
import {skyLights,lookouts} from './festival-coast.mjs';
import {moonlitLeap,grove} from './festival-wakanda.mjs';
import {mythLights,beacons} from './festival-myth.mjs';

// The live festival and its 72-second score retain their original running
// order. Additional relay destinations have independent night previews.
const acts=[river,vineyard,stars];
export const showCities=['brisbane','maribor','celje'];
export function relayPreview(city,time,motion){
 const id=relayCities[city];
 const stop=id==='wakanda'?grove:lookouts[id]||beacons[id];
 if(stop)return {kind:'landmark',stop,index:0,city,
   t:motion?time/6:.5,time,preview:true};
 return sceneAt(city*24+[18,0,18][city]+time,motion,true);
}
export function buildFestival(scene,course){
 const act=acts[showCities.indexOf(course.id)];
 if(act)return act.festival(scene,course);
 if(course.id==='wakanda')return moonlitLeap(scene);
 return beacons[course.id]?mythLights(scene,course):skyLights(scene,course);
}
export function sceneAt(seconds,motion,preview=false){
 const city=Math.floor(seconds/24),local=seconds-city*24;
 const index=Math.floor(local/6),stop=acts[city].shots[index];
 return {kind:'landmark',stop,index,city,t:motion?(local%6)/6:.5,time:local,preview};
}

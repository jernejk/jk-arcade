import * as stars from './festival-celje.mjs';
import * as river from './festival-brisbane.mjs';
import * as vineyard from './festival-maribor.mjs';
import {relayCities} from './relay.mjs';

const acts=[river,vineyard,stars];
export function buildFestival(scene,course){
 return acts[relayCities.indexOf(course.id)].festival(scene,course);
}
export function sceneAt(seconds,motion,preview=false){
 const city=Math.floor(seconds/24),local=seconds-city*24;
 const index=Math.floor(local/6),stop=acts[city].shots[index];
 return {kind:'landmark',stop,index,city,t:motion?(local%6)/6:.5,time:local,preview};
}

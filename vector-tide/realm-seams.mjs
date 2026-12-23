// The new world, 2.60–2.865. It has no seams that heal: it is a lock, and it shuts.
import {plates,plateSpans} from './inevitable-plates.mjs';

export function seams(kit){
 // The first bank is still in the blackout. Dim the glass and its halo together,
 // leaving the lamps beyond the assembly on their own later beat.
 let power=1;
 const lock=plates({...kit,glow:{put(x,y,z,r,colour,strength){
  kit.glow.put(x,y,z,r,colour,strength*power);
 }}});
 const lamp=lock.root.children.find(o=>o.name==='Lamps under the slabs'&&o.material.isMeshBasicMaterial);
 lamp.material=lamp.material.clone();
 return {...lock,update(t,p){
  power=p<plateSpans[0][1]?.045:1;
  lamp.material.color.setScalar(power);
  lock.update(t,p);
 }};
}

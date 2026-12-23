// The last lap runs through pieces of six cities, torn out of six branches of time
// and set down beside each other. All of them hang on this one hook.
import {forms} from './moon-forms.mjs';
import {tidewall} from './realm-tidewall.mjs';
import {loomgate} from './realm-loomgate.mjs';
import {kettleRow} from './realm-kettle.mjs';
import {hivecourt} from './realm-hive.mjs';
import {stitchers} from './realm-stitchers.mjs';
import {paperlight} from './realm-paper.mjs';
import {undertow} from './realm-under.mjs';
import {seams} from './realm-seams.mjs';
import {throne} from './realm-throne.mjs';
import {horizon} from './realm-horizon.mjs';
import {sightings} from './otherwise-sightings.mjs';
import {glows} from './realm-air.mjs';
import {cities,troupe} from './realm-folk.mjs';

// From the cut behind the tree of time: what appears together with a new shot has
// always been there.
export const realmSpan=[1.951,3];
export function realms(shared,context){
 const layer=shared.node(context.group,0,0,0,'Pieces of six cities');
 layer.userData.dynamic=true;layer.visible=false;
 // Whoever holds up a lamp puts its light into the one set of glows.
 const kit={k:forms({...context,group:layer}),layer,course:context.course,camera:context.camera,glow:glows(layer,150,'Lamps in many hands')};
 // Behind the third city their people mix: one crowd for each city, from the roof of
 // the last express to the last lamp in front of the throne.
 const last=kit.k.node(layer,0,0,0,'Neighbours');last.userData.dynamic=true;
 const folk=Object.fromEntries(cities.map((city,i)=>[city,troupe(last,city,{name:'Neighbours from '+city,seed:71+i,cast:false})]));
 const hive=hivecourt(kit,folk),land=seams(kit,folk);
 const places=[tidewall(kit),loomgate(kit),kettleRow(kit),hive,stitchers(kit,folk,hive),paperlight(kit,folk),undertow(kit,folk),land,throne(kit,folk,land),sightings(kit,folk),horizon(kit)];
 for(const city of cities)folk[city].build();
 return (t,p,haze)=>{
  layer.visible=p>=realmSpan[0]&&p<realmSpan[1];
  if(!layer.visible)return;
  kit.glow.begin();
  for(const place of places)place.update(t,p,haze);
  last.visible=p>=2.319;
  if(last.visible)for(const city of cities)folk[city].update(t,p);
  kit.glow.done(t);
 };
}

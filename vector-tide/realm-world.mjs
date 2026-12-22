// The last lap runs through pieces of six cities, torn out of six branches of time
// and set down beside each other. All of them hang on this one hook.
import {forms} from './moon-forms.mjs';
import {tidewall} from './realm-tidewall.mjs';
import {loomgate} from './realm-loomgate.mjs';
import {kettleRow} from './realm-kettle.mjs';
import {seams} from './realm-seams.mjs';
import {sightings} from './otherwise-sightings.mjs';
import {cities,troupe} from './realm-folk.mjs';

export const realmSpan=[1.978,3];
export function realms(shared,context){
 const layer=shared.node(context.group,0,0,0,'Pieces of six cities');
 layer.userData.dynamic=true;layer.visible=false;
 const kit={k:forms({...context,group:layer}),layer,course:context.course};
 // Once the pieces come together, so do their people: one crowd for each city,
 // from the first balloon to the last lamp in front of the throne.
 const last=kit.k.node(layer,0,0,0,'Neighbours');last.userData.dynamic=true;
 const folk=Object.fromEntries(cities.map((city,i)=>[city,troupe(last,city,{name:'Neighbours from '+city,seed:71+i,cast:false})]));
 const places=[tidewall(kit),loomgate(kit),kettleRow(kit),seams(kit,folk),sightings(kit)];
 for(const city of cities)folk[city].build();
 return (t,p,haze)=>{
  layer.visible=p>=realmSpan[0]&&p<realmSpan[1];
  if(!layer.visible)return;
  for(const place of places)place.update(t,p,haze);
  last.visible=p>=2.59;
  if(last.visible)for(const city of cities)folk[city].update(t,p);
 };
}

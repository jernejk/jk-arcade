// A cut behind the tree takes us from the old signal box to the last shift.
import {forms} from './moon-forms.mjs';
import {paperlight} from './realm-paper.mjs';
import {undertow} from './realm-under.mjs';
import {seams} from './realm-seams.mjs';
import {throne} from './realm-throne.mjs';
import {sightings} from './otherwise-sightings.mjs';
import {sky} from './converge-sky.mjs';
import {ground} from './converge-ground.mjs';
import {glows} from './realm-air.mjs';
import {cities,troupe} from './realm-folk.mjs';

export const realmSpan=[1.951,3];
export function realms(shared,context){
 // The original office updates just before this layer. Leave its entrance in the
 // tree shot, then close it at the cut, including its separate train and board.
 const entrance=context.group.getObjectByName('Office of Otherwise');
 // Keep the scene handle used by the tour's inspection tools.
 const layer=shared.node(context.group,0,0,0,'Pieces of six cities');
 layer.userData.dynamic=true;layer.visible=false;
 // Whoever holds up a lamp puts its light into the one set of glows.
 const kit={k:forms({...context,group:layer}),layer,course:context.course,camera:context.camera,glow:glows(layer,150,'Lamps in many hands')};
 const last=kit.k.node(layer,0,0,0,'Neighbours');last.userData.dynamic=true;
 const folk=Object.fromEntries(cities.map((city,i)=>[city,troupe(last,city,{name:'Neighbours from '+city,seed:71+i,cast:false})]));
 const land=seams(kit,folk);
 const places=[sightings(kit),sky(kit),ground(kit),paperlight(kit,folk),undertow(kit,folk),land,throne(kit,folk,land)];
 const neighbours=Object.values(folk).filter(one=>one.list.length);
 for(const one of neighbours)one.build();
 return (t,p,haze)=>{
  layer.visible=p>=realmSpan[0]&&p<realmSpan[1];
  if(!layer.visible)return;
  if(entrance)entrance.visible=false;
  kit.glow.begin();
  for(let i=0;i<places.length;i++)places[i].update(t,p,haze);
  last.visible=p>=2.42;
  if(last.visible)for(let i=0;i<neighbours.length;i++)neighbours[i].update(t,p);
  kit.glow.done(t);
 };
}

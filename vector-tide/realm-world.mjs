// The last lap runs through pieces of six cities, torn out of six branches of time
// and set down beside each other. All of them hang on this one hook.
import {forms} from './moon-forms.mjs';
import {tidewall} from './realm-tidewall.mjs';
import {loomgate} from './realm-loomgate.mjs';
import {kettleRow} from './realm-kettle.mjs';
import {sightings} from './otherwise-sightings.mjs';

export const realmSpan=[1.978,3];
export function realms(shared,context){
 const layer=shared.node(context.group,0,0,0,'Pieces of six cities');
 layer.userData.dynamic=true;layer.visible=false;
 const kit={k:forms({...context,group:layer}),layer,course:context.course};
 const places=[tidewall(kit),loomgate(kit),kettleRow(kit),sightings(kit)];
 return (t,p,haze)=>{
  layer.visible=p>=realmSpan[0]&&p<realmSpan[1];
  if(layer.visible)for(const place of places)place.update(t,p,haze);
 };
}

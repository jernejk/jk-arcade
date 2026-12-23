// Every place beside the road of Highway to Doom, lap by lap. world-doom.mjs builds
// them once and asks for them on every frame. A place that the rider cannot see is
// hidden and costs nothing.
import {theAvenue} from './place-avenue.mjs';
import {theRiver} from './place-river.mjs';
import {theHills} from './place-hills.mjs';
import {theAirfield} from './place-airfield.mjs';
import {quietCity} from './place-quiet.mjs';
import {theNightShift} from './place-hope.mjs';
import {clockmakersRow} from './place-clocks.mjs';
import {nightFerries} from './place-isles.mjs';
import {theMuster,theReturn} from './place-muster.mjs';

const all=(context,...places)=>{const list=places.map(build=>build(context));return (t,p)=>{for(const place of list)place(t,p)}};
export const firstLapPlaces=context=>all(context,theAvenue,theRiver,theHills,theAirfield,quietCity,theNightShift);
export const secondLapPlaces=context=>all(context,clockmakersRow,nightFerries,theReturn,theMuster);

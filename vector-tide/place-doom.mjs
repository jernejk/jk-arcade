// Every place beside the road of Highway to Doom, lap by lap. world-doom.mjs builds
// them once and asks for them on every frame. A place that the rider cannot see is
// hidden and costs nothing.
import {theAvenue} from './place-avenue.mjs';
import {theRiver} from './place-river.mjs';
import {theHills} from './place-hills.mjs';
import {theLookout} from './place-fall.mjs';
import {theAirfield} from './place-airfield.mjs';
import {quietCity} from './place-quiet.mjs';
import {loosePages} from './place-whirls.mjs';
import {slipNine} from './place-hope.mjs';
import {clockmakersRow} from './place-clocks.mjs';
import {nightFerries} from './place-isles.mjs';
import {theMuster,theReturn} from './place-muster.mjs';
import {theCanary} from './place-wings.mjs';
import {company} from './place-kit.mjs';

function lap(name,context,...places){
 const everybody=company(context.group,name),list=places.map(build=>build({...context,company:everybody}));
 everybody.close();
 return (t,p)=>{everybody.open(t,p);for(const place of list)place(t,p);everybody.shut()};
}
export const firstLapPlaces=context=>lap('First lap',context,theAvenue,theRiver,theHills,theLookout,theAirfield,theCanary,quietCity,loosePages,slipNine);
export const secondLapPlaces=context=>lap('Second lap',context,clockmakersRow,nightFerries,theReturn,theMuster);

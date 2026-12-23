import { Vector3 } from './three.mjs';
import { wrap } from './tracks.mjs';

// Use distance on the driving line for the edit. Pausing, resizing and
// changing the graphics budget never move a cut or restart a camera move.
export const tourSpeed = 34;
export const views = ['Director', 'Pilot', 'Landmarks', 'Chase', 'High chase', 'Nose'];
const takes = ['wing', 'lead', 'crane', 'rail', 'sweep', 'tail'];
const ease = t => t*t*(3-2*t);

export function itinerary(course, stops) {
  const length = course.length;
  const route = stops.map(stop => ({
    ...stop, s: wrap((course.reverse ? -1 : 1)*stop.at, 1)*length
  })).sort((a,b) => a.s-b.s);
  for (const [i, stop] of route.entries()) {
    const prev = route[wrap(i-1,route.length)];
    const next = route[(i+1)%route.length];
    // Begin the establishing shot just before passing the site.
    stop.lead = Math.min(72, wrap(stop.s-prev.s,length)*.27);
    const gap = wrap(next.s-stop.s,length);
    stop.span = Math.min(155, stop.lead+gap*.24);
    // Where something has to be watched to its end, the lens stays until the next stop.
    if (stop.stay) stop.span = Math.max(stop.span, stop.lead+gap-Math.min(72,gap*.27));
    stop.start = stop.s-stop.lead;
  }
  return route;
}

export function shotAt(route, length, s, mode = 0, motion = true) {
  let i=0, distance=Infinity;
  for (const [j, stop] of route.entries()) {
    const d=wrap(s-stop.start,length);
    if (d<distance) { distance=d; i=j; }
  }
  const stop=route[i], next=route[(i+1)%route.length];
  const span=wrap(next.start-stop.start,length);
  const result={stop,index:i,progress:distance/span};
  if (mode>=3 || (!motion && mode!==2)) {
    return {...result, kind:['chase','high','nose'][mode-3] || 'chase'};
  }
  if (mode===2 || (mode===0 && distance<stop.span)) {
    // With less motion the camera holds one moment of the look: the middle, unless the
    // stop names a better one, in which everything it talks about can be seen.
    return {...result,kind:'landmark',t:motion?distance/(mode===2?span:stop.span):stop.still??.5};
  }
  const intro = mode===0 ? stop.span : 0;
  const count = Math.max(1, Math.round((span-intro)/(tourSpeed*5.5)));
  const phase = (distance-intro)/(span-intro)*count;
  const lap = Math.round((s-distance-stop.start)/length);
  const take = wrap(i+Math.floor(phase)+lap, takes.length);
  return {...result,kind:takes[take],t:phase%1};
}

export function landmarkCamera(camera,stop,t) {
  const narrow=Math.max(0,Math.min(1,(1-camera.aspect)*3));
  // A tall frame sees far more above and below, and less to the sides. A stop
  // may end its move and aim separately for it.
  const fit=(wide,tall=wide)=>wide.map((n,i)=>n+(tall[i]-n)*narrow);
  camera.position.fromArray(stop.eye).lerp(new Vector3().fromArray(fit(stop.end,stop.portraitEnd)),ease(t));
  camera.up.set(0,1,0);
  const aim=fit(stop.look,stop.portraitLook);
  // It may also follow what it looks at.
  if(stop.lookEnd)fit(stop.lookEnd,stop.portraitLookEnd).forEach((n,i)=>{aim[i]+=(n-aim[i])*ease(t)});
  camera.lookAt(...aim);
  camera.fov=stop.fov+((stop.portraitFov??stop.fov)-stop.fov)*narrow;
}

// These rigs travel with the pilot in the banked road frame. Their entire
// sweep fits inside the same overhead and shoulder margins as the vehicles.
export function pilotCamera(camera, course, pilot, shot) {
  const {kind,t,index}=shot;
  if(kind==='horizon')return (course.travelCamera??horizonCamera)(camera,course,pilot,shot.reveals);
  const u=ease(t), sign=index%2 ? -1 : 1;
  const f=course.at(pilot.s,pilot.x);
  const portrait=camera.aspect<1;
  let side,along,height,look=0,angle;
  switch(kind) {
    case 'lead': // Retreat in front of the cockpit, revealing the pilot.
      side=sign*(4.6-7*u); along=9-2.3*u; height=3.1-1.25*u; angle=42;
      break;
    case 'crane': {
      side=sign*(2+3.6*u); along=-10+5*u; look=2; angle=53;
      // Dip below the timing gantry, including on reverse laps.
      const line=Math.abs(wrap(pilot.s+course.length/2,course.length)-course.length/2);
      height=5.7+u*(1.5+3*ease(Math.min(1,Math.max(0,(line-20)/52))));
      break;
    }
    case 'rail': // A level broadside with parallax from the rail.
      side=sign*8.6; along=3-6*u; height=2.2+1.6*u; angle=54;
      break;
    case 'sweep':
      side=sign*7.4*Math.sin(.35+u*1.95); along=-8*Math.cos(.35+u*1.95); height=3.8; angle=54;
      break;
    case 'tail':
      side=sign*(3.2-4.2*u); along=-7.4-3*u; height=2.5+2*u; look=3; angle=58;
      break;
    default:
      side=sign*(6.1-3.3*u); along=-6.2-3*u; height=2.7+1.3*u; look=1; angle=54;
  }
  const shoulder=Math.min(10.6,f.width/2-1.4);
  const x=Math.max(-shoulder,Math.min(shoulder,pilot.x+side));
  camera.position.copy(f.p).addScaledVector(f.forward,along)
    .addScaledVector(f.right,x-pilot.x).addScaledVector(f.up,height);
  camera.up.set(0,1,0).lerp(f.up,.78).normalize();
  camera.lookAt(f.p.addScaledVector(f.forward,look).addScaledVector(f.up,1.5));
  // Allow a broadside's full wing-to-wing silhouette in portrait.
  camera.fov=portrait?Math.min(94,angle+Math.max(0,1-camera.aspect)*66):angle;
}

// Crescent Court's traveling transition: a level forward composition. Use
// real sampled road points (including on reverse laps) so the dolly stays on
// the track through bends. The ship is a small foreground reference, not the aim.
export function horizonCue(course,s,reveals){
  let best=null;
  for(const cue of reveals||[]){
    const at=(course.reverse?-cue.at:cue.at)*course.length;
    const delta=wrap(s-at+course.length/2,course.length)-course.length/2;
    if(delta<=-cue.enter||delta>=cue.exit)continue;
    // Peak while the landmark is still ahead, then let the road take over.
    const inWeight=ease(Math.min(1,(delta+cue.enter)/(cue.enter*.47)));
    const outWeight=1-ease(Math.max(0,(delta+cue.enter*.47)/(cue.exit+cue.enter*.47)));
    const weight=inWeight*outWeight;
    if(!best||weight>best.weight)best={cue,weight};
  }
  return best;
}

function horizonCamera(camera,course,pilot,reveals){
  const portrait=camera.aspect<1;
  const rig=horizonCue(course,pilot.s,reveals);
  const travelSign=course.reverse?-1:1;
  // Dollying toward the far rail gives the eye room to follow the point of interest.
  const drift=rig?-travelSign*Math.sign(rig.cue.side||1)*rig.cue.drift*rig.weight:0;
  const trailing=course.at(pilot.s-(portrait?19:16),pilot.x*.25+drift);
  const ahead=course.at(pilot.s+44);
  camera.position.copy(trailing.p).addScaledVector(trailing.up,5.4+(rig?.weight??0)*(1.3+(rig?.cue.lift??0)));
  const target=ahead.p.clone().add(new Vector3(0,6,0));
  if(rig){
    const {cue,weight}=rig;
    const scenery=(course.base||course).point(cue.at,cue.side).p.add(new Vector3(0,cue.height,0));
    target.lerp(scenery,weight*cue.blend);
  }
  const distance=Math.hypot(target.x-camera.position.x,target.z-camera.position.z);
  const rise=target.y-camera.position.y;
  const pitchMax=.19+(rig?.weight??0)*.29;
  target.y=camera.position.y+Math.max(-.045*distance,Math.min(pitchMax*distance,rise));
  camera.up.set(0,1,0);
  camera.lookAt(target);
  if(rig)camera.rotateZ(Math.sign(drift)*.026*rig.weight);
  camera.fov=(portrait?72:59)+(rig?.weight??0)*(portrait?5:4);
}

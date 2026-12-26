import {endgameScene} from './doom-endgame.mjs';
import {lap3Scene} from './doom-lap3.mjs';
import {batch,road} from './world.mjs';
import {lap2Scene} from './doom-lap2.mjs';
import {Color,Vector3,PointLight} from './three.mjs';
import {Section,TAU,sides} from './city-geometry.mjs';
import {forms,point,v} from './moon-forms.mjs';
import {doomMarks as m,fall,ramp} from './route-doom.mjs';
import {thanos,suspendedSlab} from './doom-characters.mjs';
import {manhattan} from './doom-manhattan.mjs';
import {ascent} from './doom-ascent.mjs';
import {valley} from './doom-valley.mjs';
import {effects} from './doom-effects.mjs';
import {cavern} from './doom-cavern.mjs';
import {vanExit} from './doom-van.mjs';
import {returnHome} from './doom-return.mjs';
import {weather} from './doom-weather.mjs';
import {wayside} from './doom-wayside.mjs';
import {otherwise} from './otherwise-office.mjs';
import {realms} from './realm-world.mjs';
import {firstLapPlaces,secondLapPlaces} from './place-doom.mjs';

const smooth=x=>ramp(x,0,1);

// A moving key and a single sky, graded from the same script. In the
// aftermath the road lights die as well as the warmth in the atmosphere.
const grades=[
 [0,0x151638,0xca727e,0xffc279,0x56517c,0xffddbc,0xcbd7ff,1],
 [.09,0x111331,0x745db1,0xa0eaff,0x374368,0xe8e2ff,0xaabfff,1],
 [.18,0x261d49,0xff9a73,0xffdc90,0xb07672,0xffdfbf,0xffdae9,1],
 [.25,0x1e173b,0xf09581,0xffd881,0x85616f,0xffdec4,0xffcfdb,1],
 [.285,0x160e26,0x9c3655,0xff6935,0x54334e,0xffad86,0xe1c6f2,.85],
 // It stays red until the town is down. Then there is only its dust.
 [.331,0x160e26,0x9c3655,0xff6935,0x54334e,0xffad86,0xe1c6f2,.85],
 [.339,0x23283a,0x8d8791,0xd9c9b8,0x6f6c78,0xf0dcc8,0xc9cfde,.82],
 [.36,0x284471,0xffc7a1,0xffebbb,0x8e90a6,0xffedce,0xe1f2ff,1.09],
 [.433,0x244368,0xfcb480,0xffedbb,0x827e9f,0xffe5bb,0xf4eaff,1.08],
 [.49,0x18284d,0xffae64,0xffe1a4,0x496483,0xffdf99,0xacfff8,1.12],
 [.56,0x151336,0xc090b8,0xfabc74,0x536287,0xffcb88,0xd7ecff,1],
 [.598,0x16132e,0xba6477,0xffb364,0x684461,0xffe3bf,0xe4d5ff,1],
 [m.snap,0x160d2b,0xad4e57,0xfe9054,0x613a5d,0xffe3bf,0xddd4ff,1],
 [.6275,0xffecbc,0xffe5be,0xffebcd,0xffdfae,0xffedd1,0xffefdb,1.68],
 [.636,0x0c1025,0x546884,0x61789e,0x2d3d55,0xdde1ff,0xb7ccf1,.65],
 [.672,0x151028,0x885573,0xc0959a,0x413c58,0xffdbda,0xf8dcfc,1.08],
 [.69,0x141029,0x84506e,0x9e778f,0x403951,0xffdbda,0xf8dcfc,1.08],
 [.696,0x130f26,0x6c425f,0x98738a,0x322537,0xffd8d0,0xf1efff,.9],
 [.706,0x0e0a1e,0x120f1a,0x372840,0x291826,0xffad83,0xb1a5ed,.56],
 [.719,0x04030b,0x100f18,0x241622,0x201426,0xfc9661,0x8276aa,.38],
 [.736,0x020107,0x020108,0x08070e,0x05040c,0x914b3f,0x686da3,.14],
 [.742,0x020107,0x020108,0x08070e,0x04040a,0x754957,0x686da3,.11],
 [.753,0x0a071a,0x100c25,0x8d739b,0x151126,0xffc58b,0x9181ba,.74],
 [.762,0x0d1334,0x825482,0xffc480,0x735679,0xffd7a7,0xb0c8ff,.99],
 [.776,0x0b1533,0x505790,0xffc590,0x424265,0xffd6b5,0xadbbf7,.84],
 [.871,0x091123,0x3c5583,0x6787b4,0x27324d,0x9bb6f3,0xadc6e5,.67],
 [.905,0x1c1b44,0xfa8172,0xffcb8b,0x925967,0xffd595,0xe6dcff,1],
 [.975,0x21598a,0xffbf82,0xffe2a7,0xd68778,0xffe0aa,0xf1efff,1.18],
 [1,0x214a7a,0xffac7c,0xfff0bf,0xb47477,0xffebd0,0xf1efff,1.16]
].map(makeGrade);
function makeGrade([at,...values]){
 return {at,strength:values.pop(),colors:values.map(c=>new Color(c))};
}

// These are *absolute* distances. Wrapping the script with the road used
// to fire the first Snap flash at 1.6275 and the mine blackout at 1.736.
// Hold the firelit key between the relay and the suit's arrival, then
// let it cool while the wreath drifts. The next lap owns its own sky.
const secondSky=[grades.at(-1),...[
 [1.067,0x091226,0x344566,0x9fd7fb,0x293954,0xffc99a,0xcee1fe,.98],
 [1.184,0x1a213d,0x605578,0xffcd87,0x494461,0xffe0bd,0xbddef7,1.03],
 [1.277,0x170e29,0xaa3c5c,0xff6935,0x54334e,0xffad86,0xe1c6f2,.94],
 [1.328,0x20102c,0xa34555,0xff8142,0x573849,0xffbf94,0xe8c9ef,.98],
 [1.418,0x241733,0x955053,0xff944a,0x654655,0xffdfc0,0xffe3ef,1.10],
 [1.581,0x151935,0x544a73,0xe8996f,0x394460,0xcddfff,0xd1edff,1.02],
 [1.696,0x301936,0xa64f50,0xffad6c,0x5e415f,0xffd4b6,0xfadaeb,1.10],
 [1.839,0x20142c,0x804450,0xef975e,0x56344a,0xffdac8,0xd7e5fc,1.07],
 [1.878,0x13162c,0x596078,0xc59876,0x354056,0xe3c3ae,0xc3d4f5,.82],
 [1.917,0x141c33,0x63708a,0xffbf86,0x43516c,0xffe3c5,0xbfeaff,.93],
 [2,0x101e2a,0x4f877c,0x9fe7b5,0x314555,0xa5d8b5,0xd4ecf2,1.16]
].map(makeGrade)];

function atmosphere({sky,scene,course,group},glim){
 if(!sky||!scene)return ()=>{};
 const sun=scene.children.find(light=>light.isDirectionalLight);
 const fill=scene.children.find(light=>light.isHemisphereLight);
 const tones=[sky.topColor.value,sky.midColor.value,sky.sunColor.value,sky.haze.value,sun.color,fill.color];
 const deck=scene.getObjectByName('Race deck').material;
 const road=[...scene.getObjectByName('Race deck').parent.children,...scene.getObjectByName('Road markers').children];
 const edges=road.map(part=>part.material).filter(material=>material!==deck);
 const key=new Vector3(),axis=v(0,1);
 // One practical light moves between action anchors. Reuse it so that
 // entering the shot never forces another shader variant to compile.
 const light=new PointLight(0xb5edff,0,85,1.62);
 scene.add(light);
 const portal=course.point(m.portal,0,62).p;
 const glove=group.getObjectByName('Snap contact');
 const beam=group.getObjectByName('Shield flare');
 const empty=group.getObjectByName('Empty steps');
 const clock=group.getObjectByName('Quantum clock');
 return (p,motion,absolute=p)=>{
  const heist=absolute>=1&&absolute<2;
  const palette=heist?secondSky:grades;
  const time=heist?absolute:!motion&&p>m.snap&&p<.636?.636:p;
  const i=palette.findIndex(g=>g.at>=time)||1,a=palette[i-1],b=palette[i];
  const mix=ramp(time,a.at,b.at),power=a.strength+(b.strength-a.strength)*mix;
  tones.forEach((tone,j)=>tone.copy(a.colors[j]).lerp(b.colors[j],mix));
  // The old guide, practicals and mine dimmer finish with their lap.
  if(heist)p=1;
  const fade=ramp(p,.626,.632)*(1-ramp(p,.89,.926));
  sky.dark.value=heist?.9*ramp(absolute,1,1.042):1-ramp(p,.332,.3455)+ramp(p,.45,.515)-ramp(p,.899,.939);
  const f=course.point(heist?absolute:p);
  key.copy(f.forward).negate().applyAxisAngle(axis,-.65);key.y=.96;
  sun.position.copy(key);sun.intensity=2.23*power;fill.intensity=1.94*power;
  scene.fog.color.copy(sky.haze.value);
  const mine=ramp(p,.695,.712)*(1-ramp(p,.749,.763));
  const black=ramp(p,.718,.737)*(1-ramp(p,.742,.755));
  scene.fog.density=.00185+.00074*fade+.0086*mine+.005*black;
  for(const material of edges)material.color.setScalar((1-.83*mine)*(1-.956*black));
  light.intensity=0;
  if(p>.05&&p<.12){
   light.position.copy(portal);
   light.color.set(0x5acaef);light.intensity=840*ramp(p,.05,.068)*(1-ramp(p,.088,.12));
  }else if(p>.386&&p<.401){
   beam.getWorldPosition(light.position);
   light.position.y+=3;light.color.set(0x89faff);
   light.intensity=290*ramp(p,.386,.388)*(1-ramp(p,.394,.401));
  }else if(p>.605&&p<.636){
   glove.getWorldPosition(light.position);
   light.color.set(0xffb557);
   light.intensity=motion?(12*ramp(p,.605,.62)+125*ramp(p,.626,.627))*(1-ramp(p,.627,.635)):0;
  }else if(p>.641&&p<.699){
   // The lamps of the old pine, for as long as they hang there.
   light.position.copy(glim.at);light.color.set(0xffb566);light.intensity=78*glim.power;
  }else if(p>.699&&p<.758){
   const face=course.point(Math.min(.763,p+.006),0,8);
   light.position.copy(face.p);
   light.intensity=88*(1-ramp(p,.709,.736))+156*ramp(p,.745,.752);
   light.color.set(p>.741?0xffbe8e:0xff9362);
  }else if(p>.758&&p<.81){
   empty.getWorldPosition(light.position);light.position.y+=12;
   light.color.set(0xc4dfff);
   light.intensity=85*ramp(p,.758,.775)*(1-ramp(p,.789,.81));
  }else if(p>.89&&p<.937){
   clock.getWorldPosition(light.position);
   light.color.set(0x86f8ff);
   light.intensity=55*ramp(p,.892,.903)*(1-ramp(p,.926,.937));
  }
  deck.color.setRGB(1-.64*fade,1-.58*fade,1-.48*fade).multiplyScalar(1-.79*black);
 };
}

// A beam under the actual banked deck meets two capstones. The piers go
// straight down from those capstones, even on the heavily banked approach.
function piers(k,{course,group}){
 // The ends of these members are inside the crosshead, inside the
 // column or below the water. Only their four long faces can be seen.
 function member(s,c,a,b,w,d){
  const axis=b.clone().sub(a).normalize();
  const u=v(0,0,1).cross(axis).normalize().multiplyScalar(w*.5);
  const z=u.clone().cross(axis).normalize().multiplyScalar(d*.5);
  const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
   p.clone().addScaledVector(u,i).addScaledVector(z,j).toArray());
  s.hull(c,ring(a),ring(b),false);
 }
 for(let s=28;s<course.length;s+=68){
  const t=s/course.length,f=course.at(s),w=f.width/2;
  const span=k.site(t,0,0,true);
  span.name='Viaduct';
  k.block(span,0x243450,0,-3.1,0,2*w+1.2,1.99,5.5);
  const stone=new Section();
  for(const side of sides){
   const p=point(f,side*(w-4),-3.1);
   member(stone,0x334463,v(p.x,-12,p.z),p,4.24,4.5);
   for(const dx of [4,w]){
    const head=point(f,side*dx,-3.28);
    member(stone,0x586180,v(p.x,p.y-9,p.z),head,1.58,3.28);
   }
  }
  k.faces(group,stone);
 }
}

// Luminous shock front, born at the pinch itself. Freeze its origin at
// contact so it doesn't follow the departing finger after the release.
function shock(k,context,anchor,gesture){
 const ring=k.node(context.group,0,0,0,'Snap wave');
 ring.userData.dynamic=true;
 gesture(m.snap,m,smooth);
 anchor.getObjectByName('Snap contact').getWorldPosition(ring.position);
 anchor.getObjectByName('Thanos · Infinity Gauntlet').getWorldQuaternion(ring.quaternion);
 const arcs=new Section();
 for(let i=0;i<48;i++){
  const at=(i,r)=>[Math.cos(TAU*i/48)*r,Math.sin(TAU*i/48)*r,0];
  arcs.face('#fff5cb',at(i,1),at(i+1,1),at(i+1,.971),at(i,.971));
  if(i%3)arcs.face('#ffb774',at(i,.91),at(i+1,.91),at(i+1,.895),at(i,.895));
 }
 k.faces(ring,arcs);
 const surface=ring.children[0];
 const light=surface.material=surface.material.clone();
 light.transparent=true;light.depthWrite=false;light.forceSinglePass=true;
 return (p,motion)=>{
  const u=(p-m.snap)/.0048;
  ring.visible=motion&&u>=0&&u<1;
  const radius=.15+47*Math.max(0,Math.min(1,u))**1.2;
  ring.scale.set(radius,16*Math.tanh(radius/16),1);
  light.opacity=1-smooth((u-.4)/.6);
 };
}

export function highwayToDoom(context,spoilers=false){
 // Keep the prior flight's art in its own spatial batch. At Loki's seam
 // remove it from the render tree: Lap 3 owns the skyline and sightlines.
 const rootKit=forms(context),oldLayer=rootKit.node(context.group,0,0,0,'Prior timeline scenery'),
  earlier={...context,group:oldLayer},k=forms(earlier);
 const city=manhattan(k,earlier,m),lift=ascent(k,earlier,m);
 const memorial=oldLayer.getObjectByName('Tony’s warning');
 // Preserve the one deliberate callback by moving the unchanged mountain
 // out of the background set when the heist takes its own route.
 memorial.removeFromParent();
 const originalDeck=context.scene?.getObjectByName('Race deck')?.parent;
 const originalMarkers=context.scene?.getObjectByName('Road markers');
 const branchRoad=originalDeck?rootKit.node(context.scene,0,0,0,'Time heist road'):null;
 if(branchRoad){road(branchRoad,context.course.lap2Road);branchRoad.visible=false;}
 const hills=valley(k,earlier,m),returning=returnHome(k,earlier,m),places=firstLapPlaces(earlier);
 // First-lap rock and van remain real geometry, but no other pass
 // replays the mine. Batch them together before marking the layer dynamic.
 const mineLayer=k.node(oldLayer,0,0,0,'First-lap cavern'),
  mineContext={...earlier,group:mineLayer},mineKit=forms(mineContext);
 const mine=cavern(mineKit,mineContext,m),exit=vanExit(mineKit,mineContext,m);
 if(context.scene)batch(mineLayer);
 mineLayer.userData.dynamic=true;
 const gesture=thanos(k,hills.anchor);
 const slab=k.site(m.slab,0,19,true);
 const dissolve=suspendedSlab(k,slab,m);
 const air=effects(k,earlier),grade=atmosphere(earlier,hills.glim),pulse=shock(k,earlier,hills.anchor,gesture);
 context.group.add(memorial);
 const branchLayer=rootKit.node(context.group,0,0,0,'Heist timeline scenery'),
  heist={...context,group:branchLayer},branchKit=forms(heist);
 const branchTones=[0x101e2a,0x4f877c,0x9fe7b5,0x314555].map(c=>new Color(c));
 const dimSun=new Color(0x8b7f7b).multiplyScalar(1.02);
 const gateLight=new Color(0xf0cba8),dustLight=new Color(0x8b7f7b),sea=context.sky?.seaColor?.value,seaHome=sea?.clone();
 const skies=context.sky&&['topColor','midColor','sunColor','haze'].map(id=>context.sky[id].value);
 const lapse=lap2Scene(branchKit,{...heist,memorial}),battle=endgameScene(branchKit,heist),doom=lap3Scene(rootKit,{...context,memorial,spoilers}),laterPlaces=secondLapPlaces(heist);
 // The battlefield has a ground of its own. It buries the terraces that used to
 // stand in for one, so they need not be built, drawn or carried.
 branchLayer.getObjectByName('Detour banks and terraces')?.children.slice(1,15).forEach(terrace=>terrace.removeFromParent());
 piers(k,earlier);
 const front=context.scene?weather(context):null,verge=context.scene?wayside(context):null;
 const office=otherwise(rootKit,context),lands=realms(rootKit,context);
 // The road turns through all of this ground in one lap. Squares twice as large as elsewhere
 // take fewer draws. Even larger ones would put more hills behind the valley than its picture
 // has room for.
 if(context.scene)batch(oldLayer,740);
 oldLayer.userData.dynamic=true;
 // The mountains hide the city of the chapters after the mine for as long as the road runs
 // through the valley, and the cavern until the road turns towards it.
 const beyond=['Receding Manhattan skyline · 2',...[1,2,3].map(i=>'Sinking workshop skyline · '+i)].map(name=>oldLayer.getObjectByName(name));
 return (t,dt,trigger)=>{
  const absolute=Math.max(0,(trigger?.s??0)/context.course.length),p=absolute%1;
  const isHeist=absolute>=1&&absolute<2;
  branchLayer.visible=absolute>=1&&absolute<2.044;
  oldLayer.visible=absolute<1;
  memorial.visible=Math.abs(p-m.warning)<.063&&absolute<1.404;
  if(branchRoad){branchRoad.visible=isHeist;originalDeck.visible=!isHeist;originalMarkers.visible=!isHeist;}
  if(isHeist&&memorial.visible)lift(t,p);

  mineLayer.visible=absolute<1&&p>.44;
  if(oldLayer.visible){
   city(t,p);lift(t,p);hills.update(t,p);
   if(mineLayer.visible){mine(t,p);exit(t,p);}
   returning(t,absolute<1?p:0);places(t,p);
   gesture(absolute<1?p:0,m,smooth,t);dissolve(absolute<1?p:0,smooth,t);pulse(absolute<1?p:0,t!==0);
   if(p>.41&&p<.72)for(const far of beyond)far.visible=false;
  }
  grade(absolute>=2?1:p,t!==0,absolute);
  air(t,absolute>1?1:p,trigger?.ride);lapse(t,absolute);battle(t,absolute);
  if(branchLayer.visible)laterPlaces(t,absolute);
  // Cross the first seam inside the machine's own light. Fog alone left the
  // old peaks and the new yard cut out against a clear sky, so sky, haze and
  // water meet in one tone while the two sets change places. The sun keeps
  // its mark and the near rails stay clear, so the road never lets go.
  const veil=ramp(absolute,.990,.9985)*(1-ramp(absolute,1.0015,1.016));
  // Nothing else grades the sea. Set it from its own colour every frame, so
  // a pause or a chapter jump inside the light can never leave it tinted.
  if(sea)sea.copy(seaHome).lerp(gateLight,veil);
  if(skies&&absolute>.99&&absolute<1.018){
   for(const color of skies)color.lerp(gateLight,veil);
   context.scene.fog.color.copy(skies[3]);
   context.scene.fog.density+=.013*ramp(absolute,.992,1)*(1-ramp(absolute,1,1.018))+.024*veil;
  }
  // The dust of the town that came down rolls over the lens. Behind it the road is there again, years later.
  // It thins out fast at first, so that the two who wait there come out of it as shadows, and slowly at the end.
  const dust=absolute<1&&p<.3625?ramp(p,.3388,.3452)*(1-Math.min(1,Math.max(0,p-fall.back)/(.3625-fall.back)))**2.2:0;
  if(skies&&dust){
   // The disc of the sun is brighter than its colour, and has to go under with the rest.
   for(const [i,color] of skies.entries())color.lerp(i===2?dimSun:dustLight,i===2?Math.min(1,1.5*dust):dust);
   sea?.lerp(dustLight,dust);
   context.scene.fog.color.copy(skies[3]);
   context.scene.fog.density+=.02*dust+.075*dust**4;
  }
  if(skies&&absolute>=1.962&&absolute<2){
   const mix=ramp(absolute,1.962,2);
   skies.forEach((color,i)=>color.lerp(branchTones[i],mix));
   context.sky.dark.value+=(.93-context.sky.dark.value)*mix;
   context.scene.fog.color.copy(skies[3]);
   context.scene.fog.density+=(.00159-context.scene.fog.density)*mix;
  }
  doom(t,absolute);
  front?.(t,absolute);verge?.(t,absolute);
  office(t,absolute);lands(t,absolute,context.scene?.fog?.color);
 };
}

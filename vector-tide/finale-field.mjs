// 1.62 to 1.67 · Hold the field.
//
// Three heavy bodies against one. He comes in at a run, with all of himself behind one
// fist. Two hands catch it, and both of them go back through the earth until it holds.
// He is thrown off, he comes again, and his gauntlet stops a fist. Then somebody gets
// both hands under him, and he loses the ground. While he lies there, the largest of them
// takes something out of the sky.
//
// Everything is a key on the clock of the ride. What touches is solved, not drawn: the
// hands are on the fist, the fist is on the gauntlet, for as long as they push.
import {Euler,Quaternion,Vector3} from './three.mjs';
import {at} from './finale-blows.mjs';
import {footing,reach,shiver,soft,strides,swell,track,within} from './finale-rig.mjs';

const {sin,cos,max,min,sqrt,PI}=Math;
const {ram,shove,clash,lift,free,fall,punch}=at;

// --- the lens ---------------------------------------------------------------------------

// It stands back while they run at each other, comes in for the fist on the gauntlet, and
// opens again when he leaves the ground, down to him and up to the punch.
const lens={
 x:track([47,36.4],[ram,38.6],[49.6,37.4],[clash,41],[lift,41.4],[fall,42.6],[55,40.6]),
 y:track([47,12.8],[ram,11],[49.6,10.8],[clash,9.8],[lift,9.7],[fall,11],[55,11.6]),
 z:track([47,64],[ram,58.5],[49.6,56],[clash,50.5],[lift,51],[fall,56.5],[55,57]),
 lx:track([47,43.5],[ram,42],[49.6,39.6],[50.7,41.2],[clash,42.8],[lift,43.6],[fall,49.6],[55,48.4]),
 ly:track([47,10.4],[ram,9.6],[49.6,9.4],[clash,10.2],[lift,10.6],[52.5,11.6],[fall,10.4],[punch,11.6],[55,11]),
 fov:track([47,35],[ram,32.5],[49.6,31],[clash,27],[lift,28],[fall,35],[55,34]),
 tall:track([47,76],[ram,68],[49.6,66],[clash,58],[lift,62],[fall,72],[55,71]),
 // An upright picture is narrow: it goes with whoever is struck.
 tx:track([47,45],[ram,41.4],[49.6,39.4],[50.7,41.6],[clash,42.4],[lift,43.4],[fall,50.4],[55,49.4])
};
export function fieldShot(S){
 const look=[lens.lx(S),lens.ly(S),0];
 return {eye:[lens.x(S),lens.y(S),lens.z(S)],look,portraitLook:[lens.tx(S),look[1]-.6,0],fov:lens.fov(S),portraitFov:lens.tall(S)};
}

// --- the one they hold back -----------------------------------------------------------------

// The middle of his body is 8 m over his soles. In somebody's hands it goes up faster and
// faster, then it flies, and then it comes down.
const middle=8.02,rest=1.98,T1=free-lift,T2=fall-free,pull=25;
const X={
 x:track([44.6,72],[46.3,61.4,'even'],[ram,49.9,'even'],[ram+.1,49.7],[49.1,45.5,'spent'],[shove,45.3],[50.4,49.6,'spent'],[51,48.9],[clash,48.9],[clash+.1,49],[lift,50.2]),
 z:track([44.6,-9],[ram,-2.8],[49.1,-2.2],[50.4,-1.8],[clash,-1.2]),
 yaw:track([46.6,-1.05],[47.7,-.62],[ram,-1.46,'blow'],[49.1,-1.36],[shove,-1.2],[50.1,-.78,'spent'],[51,-.92],[clash,-.86],[clash+.1,-.86],[lift,-1],[free,-1.12],[fall,-1.16]),
 lean:track([46,.16],[47.6,.02],[ram,.36,'blow'],[ram+.1,.36],[49.1,.44],[shove,.34],[50.05,-.2,'spent'],[50.8,.06],[clash,.1],[clash+.12,-.02,'spent'],[lift,-.02]),
 sink:track([47.4,.3],[ram,1.1],[49.1,1.7],[shove,1.2],[50.2,.9],[51,.6],[clash,.8],[lift,0]),
 // How far he has gone over, from upright to flat on his back and up on one shoulder.
 over:track([lift,.02],[free,.36,'blow'],[fall-.03,1.5,'even'],[fall+.12,1.63,'spent'],[fall+.5,1.55],[54.1,1.55],[55.6,1.36]),
 // The fist, from the shoulder.
 hit:track([46.4,-.2],[47.5,.72],[ram,-1.45,'blow'],[49.2,-1.5],[shove,-1.4],[50.1,-2.1,'spent'],[51,-.2],[clash,.42],[lift,-.2],[free,-1.5],[52.6,-2.6],[fall,-1.5],[fall+.16,-.2,'spent'],[54,-.16],[55.4,-.5]),
 hitTurn:track([47.5,.2],[ram,-.1],[shove,0],[50.1,.5,'spent'],[51.2,.1],[free,.2],[55,0]),
 hitOut:track([47.5,.3],[ram,.02],[shove,.05],[50.1,.5,'spent'],[clash,.2],[free,.5],[fall,1.05],[fall+.2,1.32,'spent']),
 // The gauntlet: shoulder, elbow, and how the hand is turned on the forearm.
 guard:track([46.4,-.25],[ram,.3],[49.4,-.5],[shove,-1.3],[50.15,-1.05],[50.5,-1.2],[clash,-1.15],[free,-1.5],[52.6,-2.5],[fall,-1.9],[fall+.2,-1.5,'spent'],[54.2,-1.42],[55.4,-1.1]),
 fold:track([46.4,-.7],[ram,-1.5],[49.4,-1.7],[shove,-1.9],[50.15,-1.6],[clash,-1.65],[free,-1.2],[52.6,-.4],[fall,-.2],[fall+.2,-.3],[54.2,-.42],[55.4,-1.1]),
 aside:track([46.4,-.2],[50.1,-.1],[52.6,-.5],[fall,-.45],[55,-.1]),
 // His feet: how far one stands before the other, and what they do in the air.
 stance:track([47,.14],[ram-.1,.5],[49.1,.5],[shove,.4],[50.3,.46],[51,.3],[clash,.42],[lift,.24]),
 left:track([lift,-.24],[free,.12],[52.7,-.72],[fall,-.62],[fall+.26,-.03,'blow'],[54.2,-.03],[55.4,-.3]),
 right:track([lift,.2],[free,.34],[52.7,-.36],[fall,-.34],[fall+.2,.03,'blow'])
};
// Out of his hands and over: where the middle of the body is.
const carried={x:0,y:0,vx:0,vy:0};
carried.vy=(rest-middle+pull*T2*T2/2)/(T2+T1/2);carried.vx=(58.2-X.x(lift))/(T2+T1/2);
carried.x=X.x(lift)+carried.vx*T1/2;carried.y=middle+carried.vy*T1/2;
function centre(S,out){
 if(S<free){const w=(S-lift)/T1;return out.set(X.x(lift)+carried.vx*T1*w*w/2,middle+carried.vy*T1*w*w/2,X.z(lift))}
 const s=min(S,fall)-free;
 return out.set(carried.x+carried.vx*s,carried.y+carried.vy*s-pull*s*s/2,X.z(lift)-.6*s);
}

// --- the one who holds ------------------------------------------------------------------------

const H={
 x:track([44.4,27.6],[47.1,35.4,'even'],[47.8,36.9],[ram,36.9],[ram+.08,36.7],[49.1,32.6,'spent'],[shove-.1,32.6],[50.05,33.3,'spent'],[50.9,32.4],[clash,34.6,'blow'],[clash+.1,34.7],[lift-.06,36.9],[free,36.7],[52.4,36],[53.4,36.4],[54.6,37.6]),
 z:track([44.4,2.6],[47.8,1.4],[49.1,.7],[clash,.6],[lift,-.6],[free,-.6],[54.6,1]),
 // For the throw he comes in under him with the shoulder that is next to the lens.
 yaw:track([47,1.2],[47.8,1.02],[ram,.98],[49.2,.96],[shove,1.1],[50.05,.94,'spent'],[50.95,1.78],[clash,.8,'blow'],[clash+.1,.8],[lift-.04,1.78],[free,1.66],[52.7,1.3],[53.8,1.02],[55,.84]),
 lean:track([46.6,.22],[47.8,.16],[ram,.2],[ram+.14,-.02,'spent'],[48.8,.44],[49.3,.5],[shove-.06,.46],[50,.2,'spent'],[50.9,-.1],[clash,.34,'blow'],[clash+.1,.34],[lift-.04,.66],[free,.52],[52.45,-.1,'spent'],[53.4,.04],[54.5,-.04]),
 roll:track([50,0],[50.9,.06],[clash,-.08,'blow'],[lift,-.02],[53,0]),
 sink:track([47.2,.4],[47.8,1],[ram,1.1],[ram+.16,2.3,'spent'],[49.2,2.7],[shove,2.3],[50.1,1.2],[50.9,1.5],[clash,1.7],[lift-.04,2.9],[free,.7],[52.5,.3],[53.4,.6],[54.6,.35]),
 stance:track([46.9,.14],[47.7,.46],[ram,.5],[49.2,.68],[50.1,.42],[50.9,.34],[clash,.6,'blow'],[lift,.5],[52.4,.46],[54,.3]),
 // The arm near the lens and the far one, which strikes: up from the shoulder, round the
 // body, out to the side, and the elbow.
 near:[track([44.4,.1],[46.8,-.5],[47.7,-1.2],[ram,-1.3],[shove,-1.35],[50.1,-1.7,'spent'],[50.9,-1.25],[clash,.25,'blow'],[51.42,0],[lift,-1.5],[free,-1.9],[52.4,-2.5],[53.5,-.9],[54.4,-1.02]),
  track([47,.1],[ram,.3],[50.9,.35],[clash,-.3],[lift,.1],[53.5,-.3],[54.4,-.42]),
  track([47,-.3],[ram,-.3],[50.9,-.15],[clash,-.45],[lift,-.2],[52.4,-.35],[53.8,-.6]),
  track([44.4,-.6],[47,-1.1],[ram,-.6],[50.1,-.3,'spent'],[50.9,-1.4],[clash,-1.7],[lift,-.7],[free,-.35],[53.5,-1],[54.4,-1.35])],
 far:[track([44.4,-.3],[46.8,-.7],[47.7,-1.25],[ram,-1.35],[shove,-1.35],[50.1,-1.5,'spent'],[50.9,.75],[clash,-1.9,'blow'],[clash+.1,-1.9],[lift,-2.3],[free,-2.5],[52.4,-2.8],[53.5,-.7],[54.4,-.9]),
  track([47,-.1],[ram,-.3],[50.9,.1],[clash,-.08],[lift,-.05],[53.5,.3],[54.4,.42]),
  track([47,.3],[ram,.3],[50.9,.4],[clash,.05],[lift,.1],[52.4,.35],[53.8,.6]),
  track([44.4,-.7],[47,-1.2],[ram,-.6],[50.1,-.3,'spent'],[50.9,-1.95],[clash,-.22,'blow'],[lift,-.3],[free,-.3],[53.5,-1],[54.4,-1.3])],
 nod:track([46.6,-.1],[ram,.06],[ram+.12,.26,'spent'],[49.2,.1],[50.9,.02],[clash,.12],[lift,.16],[52.3,-.42],[53.1,.1],[punch-.1,.02],[53.9,-.46],[54.7,-.34]),
 look:track([47,-.1],[ram,.05],[50.9,-.62],[clash,.12],[lift,.1],[53.2,.16],[punch-.1,.1],[53.9,.2],[54.8,-.3])
};
// Where the fist goes with the gauntlet on it, while the rest of him goes in below.
const press={x:track([clash,46.5],[51.5,45.4],[lift,44.6],[free,45.3]),y:track([clash,10.3],[lift,10.3],[free,12.4]),z:track([clash,2.5],[51.48,-1.5],[lift,-4.8],[free,-5])};

// --- their feet ---------------------------------------------------------------------------------

// Who is pushed goes back through the earth on both soles. Who pushes takes steps, and every
// blow has a foot under it: the front one comes down with the fist (see `strides`). 0 is the left
// foot, 1 the right one.
const holding={
 loose:[[ram+.02,49.1,'pushed'],[49.1,shove,'still'],[shove,50.12,'pushed'],[50.12,99,'still']],
 steps:[[1,46.98,47.32,47.8],[0,47.4,47.78,47.8],[1,50.62,50.94,clash],[0,50.96,clash-.02,clash],[0,51.4,51.62],[0,52.06,52.38],[0,53.4,53.78],[1,53.82,54.24]]
};
const coming={
 loose:[[ram-.02,shove+.02,'still'],[shove+.02,50.22,'pushed'],[50.22,lift,'still'],[lift,99,'air']],
 steps:[[1,47.48,47.84,ram],[0,47.86,ram-.02,ram],[1,ram+.1,48.62,49.1],[0,48.66,48.96,49.1],[0,50.44,50.76],[1,50.78,51.1]]
};

// --- the one who covers -----------------------------------------------------------------------

// Shots at the ship over them until it breaks off, then two at whoever comes again.
const shots=[...Array.from({length:6},(_,i)=>[47.46+.42*i,0]),[50.2,1],[50.62,1]],travel=.3;
export const covered=[50.5,50.92];

// Where a hand gets hold of him: on the hip that is next to the lens.
export const belt=[1.12,3.2,.86];

const boots=(figure,sole=side=>[side*.33,-3.1,.29,.43,.63])=>figure.userData.limbs.map(({leg,side})=>({leg,side,sole:sole(side)}));
export function holdTheField(k,stage,{hulk,rhodey,giant,titan,distant,clash:star,muzzle,tracer,dive,knuckle,palm}){
 const {figure:foe,shoulders,arm:counter,grip:block,legs,fist}=titan,[near,far]=hulk.userData.limbs,[support,cannon]=[rhodey.userData.limbs[0],rhodey.userData.limbs[1]];
 const greenBoots=boots(hulk),greyBoots=boots(rhodey),redBoots=boots(giant),v=()=>new Vector3();
 for(const node of [foe,...shoulders,rhodey,support.arm,cannon.arm,giant])node.rotation.order='YXZ';
 const e=new Euler(),flip=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),PI),hands=[near,far].map(({grip,side})=>k.node(grip,0,-.2,0,'Hulk hand '+side));
 const c=v(),off=v(),spot=v(),aim=v(),from=v(),ship=v(),waits=v(),stands=v(),side=v(),down=[new Vector3(-.7,-1,-.25),new Vector3(.7,-1,-.25)],drop=new Vector3(-.75,-1,.1);

 // Nobody slides about on the field who is not pushed. Until their steps have been worked out
 // the legs do what the keys say.
 let feet=[];
 // Where everybody is at a second, before hands and fists have found each other.
 function him(S,breath){
  const yaw=X.yaw(S);
  if(S<lift){
   const sink=X.sink(S),wide=X.stance(S);
   foe.position.set(X.x(S),-sink,X.z(S));
   foe.rotation.set(X.lean(S)+.01*breath,yaw,.05*shiver(S,ram,2.6)+.05*shiver(S,clash,3));
   legs[0].leg.rotation.set(-wide,0,-.07-.1*wide);legs[1].leg.rotation.set(.9*wide,0,.07+.1*wide);
   footing(foe,legs,{sink});
  }else{
   const over=X.over(S)+.05*shiver(S,fall,3.2,4),down=soft((S-fall+.1)/.1);
   centre(S,c).y+=.55*Math.abs(shiver(S,fall+.02,2.2,6));
   foe.rotation.set(-over,yaw,-.17*soft((S-free)/1));
   foe.position.copy(c).sub(off.set(0,middle,0).applyQuaternion(foe.quaternion));
   legs[0].leg.position.y=legs[1].leg.position.y=3.09;
   legs[0].leg.rotation.set(X.left(S),0,-.08-.14*down);legs[1].leg.rotation.set(X.right(S),0,.08+.16*down);
  }
  feet[1]?.(S);
  shoulders[1].rotation.set(X.hit(S)-.02*breath,X.hitTurn(S),X.hitOut(S));
  shoulders[0].rotation.set(X.guard(S)+.02*breath,.1,X.aside(S));
  counter.rotation.set(X.fold(S),.1,.1);
  // The hand goes on where the forearm ends, stones outwards.
  block.quaternion.copy(flip);
 }
 function green(S,breath){
  const sink=H.sink(S),wide=H.stance(S),tremble=.012*sin(S*34)*swell(S,48.9,49.2,shove-.1,shove);
  hulk.position.set(H.x(S),-sink,H.z(S));
  hulk.quaternion.setFromEuler(e.set(H.lean(S)+.016*breath+tremble,H.yaw(S),H.roll(S)+.04*shiver(S,ram,2.8),'YXZ'));
  near.leg.rotation.set(-wide,0,-.09);far.leg.rotation.set(.94*wide,0,.09);
  footing(hulk,greenBoots,{sink});
  // On the way there each arm swings with the leg on the other side.
  const swing=.4*(feet[0]?.(S)??0)*(1-soft((S-47.3)/.4));
  for(const [limb,[up,round,out,bend],k] of [[near,H.near,1],[far,H.far,-1]]){
   limb.arm.quaternion.setFromEuler(e.set(up(S)+k*swing-.03*breath,round(S),out(S),'YXZ'));limb.fore.rotation.set(bend(S),0,0);
  }
  hulk.userData.neck.rotation.set(H.nod(S)-.5*H.lean(S)+.02*breath,H.look(S),0);
 }
 // How far he has gone down behind his gun, if it points at the ship, and how it kicks.
 const covers=S=>swell(S,46.8,47.3,52.4,53.2),toTheShip=S=>1-soft((S-49.75)/.4),kicks=S=>shots.reduce((k,[T])=>k+swell(S,T-.01,T+.03,T+.05,T+.3),0);
 function grey(S,breath){
  const busy=covers(S),wide=.3*busy;
  rhodey.position.set(23.3-.5*soft((S-ram)/.9)*(1-soft((S-50)/1)),-.5*busy,-5.6);
  rhodey.rotation.set(-.05*busy-.05*kicks(S)+.01*breath,.66+.34*(1-toTheShip(S))+.1*soft((S-52.6)/.8),0);
  support.leg.rotation.set(-wide,0,-.08);cannon.leg.rotation.set(wide,0,.08);
  footing(rhodey,greyBoots,{sink:.5*busy});
  feet[2]?.(S);
 }
 feet=strides([{figure:hulk,legs:greenBoots,...holding},{figure:foe,legs,...coming},{figure:rhodey,legs:greyBoots}],S=>{green(S,0);him(S,0);grey(S,0)},44.4,57);
 // Both hands wait where the fist will be, and the gauntlet waits where the other one will be.
 him(ram,0);within(stage,fist,waits);green(clash,0);within(stage,knuckle,stands);

 function rhodeyCovers(S,breath){
  within(stage,dive,ship);
  const busy=covers(S),toShip=toTheShip(S),kick=kicks(S);
  grey(S,breath);
  support.arm.rotation.set(-.35-.75*busy,.5*busy,-.24);support.fore.rotation.set(-.6-.7*busy,0,0);
  cannon.arm.rotation.set(-.3,0,.2);cannon.fore.rotation.set(-.5,0,0);cannon.grip.rotation.x=PI/2;
  aim.copy(ship).lerp(within(stage,palm,spot),1-toShip);
  reach(stage,rhodey,cannon,cannon.grip,aim,down[1],busy);
  cannon.arm.rotateX(-.16*kick);
  rhodey.userData.neck.rotation.set(-.35*busy*toShip+.05-.5*swell(S,punch-.1,punch+.2,56,57),.16*toShip-.1,0);
  const shot=shots.find(([T])=>S>=T&&S<T+travel);
  muzzle.visible=tracer.visible=!!shot;
  if(!shot)return;
  const u=(S-shot[0])/travel;
  within(stage,cannon.grip,from);if(shot[1])within(stage,palm,spot);else spot.copy(ship);
  aim.copy(spot).sub(from);
  muzzle.scale.setScalar(1.5-1.3*u);
  tracer.position.lerpVectors(from,spot,.78*u);tracer.scale.set(1.5,1.5,.22*aim.length());
  tracer.quaternion.setFromUnitVectors(side.set(0,0,1),aim.normalize());
 }
 function giantBraces(S,p,breath){
  // What falls beside him shakes him too, but the fist that lands is still.
  const loose=1-swell(S,punch-.24,punch-.03,punch+.18,punch+.6);breath*=loose;
  const grow=soft((S-45.1)/4.8),rear=soft((S-48.8)/2.2),shock=shiver(S,ram+.1,2,4)+shiver(S,fall,2,3)*loose;
  giant.scale.setScalar(2.53+.83*grow);
  giant.position.set(61,0,-14.7);
  giant.rotation.set(.1+.05*rear+.02*shock,-.43-.24*rear,.06+.02*shock);
  for(const {arm,fore,leg,side} of giant.userData.limbs){
   arm.rotation.set(-.19-.54*rear+.02*breath,.14*side,-side*(.32+.39*rear));fore.rotation.set(-.43-.62*rear,0,0);
   leg.rotation.set(side*.12*rear,0,side*.1);
  }
  distant.strike(p);
  footing(giant,redBoots,{});
  // Down to those two, up to what comes, and down again to what he has done.
  giant.userData.neck.rotation.set(.34*swell(S,46.5,47.6,52.6,53.1)+.2*soft((S-54.2)/.7)-.12*swell(S,52.6,53.1,53.9,54.4),-.1-.3*swell(S,46.5,47.6,52.6,53.1)-.42*swell(S,52.6,53.2,54,54.6),0);
 }

 let worn=false;
 const run=(S,t,p,practical)=>{
  worn=true;
  const breath=sin(t*1.7),tense=1-.7*swell(S,ram-.4,ram,53.6,54.4);
  him(S,breath*tense);green(S,breath*tense);
  // The catch. Both hands stay on the fist until it is thrown aside.
  const caught=swell(S,ram-.32,ram-.06,shove+.04,shove+.3);
  if(caught){
   const yaw=H.yaw(S);
   if(S<ram)c.copy(waits);else within(stage,fist,c);
   side.set(cos(yaw),0,-sin(yaw));
   for(const [i,limb] of [near,far].entries())reach(stage,hulk,limb,hands[i],off.copy(c).addScaledVector(side,(i?1:-1)*1.55).add(spot.set(-.85*sin(yaw),-.15,-.85*cos(yaw))),down[i],caught);
  }
  // Under him and up. One hand takes him by the belt, the fist stays on the gauntlet.
  const heave=swell(S,lift-.26,lift-.02,free+.02,free+.2);
  if(heave)reach(stage,hulk,near,hands[0],stage.worldToLocal(foe.localToWorld(spot.set(...belt))),down[0],heave);
  const pressed=swell(S,clash+.05,clash+.18,free+.02,free+.2);
  if(pressed)reach(stage,hulk,far,knuckle,c.set(press.x(S),press.y(S),press.z(S)),down[1],pressed);
  // The gauntlet on the fist, exactly, for as long as they push.
  const stopped=swell(S,clash-.42,clash-.04,free,free+.24);
  if(stopped)reach(stage,foe,{arm:shoulders[0],fore:counter},palm,S<clash-.001?stands:within(stage,knuckle,spot),drop,stopped);

  rhodeyCovers(S,breath);giantBraces(S,p,breath);

  const burst=S<clash-.03?0:max(0,1-(S-clash)/.66);
  star.visible=burst>0;
  if(star.visible){
   within(stage,knuckle,star.position).z+=1.5;
   star.scale.setScalar((.35+1.05*burst*burst)*min(1,(S-clash+.03)/.05));star.rotation.z=.35*(1-burst);
   if(practical){
    star.localToWorld(practical.position.set(0,0,2));
    practical.color.set(0xffc67b);practical.intensity=150*burst*burst;
   }
  }
 };
 // Somebody is needed in another scene, with straight arms.
 run.rest=()=>{
  if(!worn)return;
  worn=false;
  for(const {arm,fore,leg} of hulk.userData.limbs){arm.rotation.set(0,0,0);fore.rotation.set(0,0,0);leg.rotation.set(0,0,0)}
  hulk.rotation.set(0,0,0);hulk.userData.neck.rotation.set(0,0,0);
 };
 return run;
}

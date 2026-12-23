// 1.33 to 1.38 · The line holds.
//
// Two of them wait under the slope and watch somebody come down out of the sky. He
// lands, the earth breaks up round him, and they go round each other. The axe meets
// his forearm, and whoever swung it goes back through the earth on both feet. The
// next blow is caught on the shield, and its ring runs out through the dust, the
// grass and the first rank behind them.
//
// Everything here is a key on the clock of the ride. `t` only lets them breathe.
import {Vector3} from './three.mjs';
import {at} from './finale-blows.mjs';
import {clamp,footing,meet,shiver,soft,strides,swell,track,wield,within} from './finale-rig.mjs';
import {gone} from './war-field.mjs';

const {sin,cos,max}=Math;
const sole=side=>[side*.33,-3.1,.29,.43,.63];

// The lens goes round them from the left, low at first. It looks up for the leap and
// comes down with him, and it is a little closer whenever somebody is struck. It goes back
// a little way with the one who is thrown, and then on with the one who runs.
const seen={
 x:track([2.5,39],[4.6,43],[6.5,40.5],[8.6,38.8],[9.1,38.8],[9.8,37],[10.7,40.6],[12.8,39.6]),
 y:track([2.5,11.6],[4.3,16.5],[5.2,17],[6.6,8.4],[8,9],[12.8,9.6]),
 z:track([2.5,0],[4.6,-5],[6.6,0],[12.8,1.4]),
 far:track([2.5,46],[6.5,47],[9,43.5],[10,44.5],[10.8,42.5],[12.8,46]),
 // What an upright picture needs to have all three of them in it.
 aside:track([7,-1.3],[8.4,-2.2],[8.8,-1.4],[9.35,-1.8],[10.1,2.4],[10.5,1.8],[11.5,-4.4],[12.8,-2.7]),
 wide:track([6.6,71],[8.4,78],[12.8,77])
};
export function lineShot(S){
 const turn=-.44+.72*gone(clamp((S-2.4)/10.6),.16,.08),far=seen.far(S),look=[seen.x(S),seen.y(S),seen.z(S)];
 return {eye:[35+far*sin(turn),6.6+3.6*soft((S-5)/7),1+far*cos(turn)],look,portraitLook:[look[0]+seen.aside(S),look[1]-.6,look[2]],fov:34,portraitFov:seen.wide(S)};
}

export function holdTheLine(stage,{titan,captain,thor,shield,hill}){
 const {figure,shoulders,arm:forearm,legs}=titan,boots=f=>f.userData.limbs.map(({leg,side})=>({leg,side,sole:sole(side)}));
 const capBoots=boots(captain),thorBoots=boots(thor),[capArm,capFree]=captain.userData.limbs,[thorFree,thorAxe]=thor.userData.limbs;
 for(const node of [...shoulders,capArm.arm,capFree.arm,thorFree.arm,thorAxe.arm,figure,captain,thor,captain.userData.neck,thor.userData.neck])node.rotation.order='YXZ';
 const {leap,landing,parry,shield:block}=at,point=new Vector3(),along=new Vector3(),edge=new Vector3(),onBracer=new Vector3(),onShield=new Vector3();

 // Where they stand follows from how far they reach: the edge of the axe is on the bracer
 // when the two are 17 m apart, the fist on the shield at 12.
 // --- the one who comes down ------------------------------------------------------
 const X={
  x:track([leap,95],[landing,49.5,'even'],[7.2,49.5],[8.4,48.8],[9.5,48.8],[10.36,49.7],[block,48.4,'blow'],[block+.18,47.1,'spent'],[11.4,47.2],[12.5,48.8]),
  z:track([leap,-70],[landing,-1,'even'],[7.2,-1],[8.4,1.2],[10.36,1.2],[block,.9,'blow'],[11.4,.9],[12.5,1.6]),
  yaw:track([leap,-.62],[7,-.62],[8.28,-.86],[8.9,-1.12],[9.14,-1.12],[9.36,-.82,'spent'],[9.9,-1.1],[10.5,-1.62],[block,-1.24,'blow'],[11,-1.24],[12.2,-1.1]),
  lean:track([leap,.1],[leap+.5,-.34],[landing-.25,-.12],[landing+.12,.44,'spent'],[7,.4],[7.9,0],[8.75,-.02],[parry,.05,'blow'],[parry+.12,.05],[9.36,.17,'spent'],[9.9,0],[10.46,-.2],[block,.3,'blow'],[block+.18,.4,'spent'],[11.5,.02],[12.3,-.06]),
  sink:track([landing,0],[landing+.13,4.3,'spent'],[7,3.9],[7.95,.5],[8.8,.4],[parry,.9],[9.5,.4],[10.4,.3],[block,1.3,'blow'],[11,1.3],[11.9,.4]),
  // The arm that guards, and the one that strikes.
  guard:track([leap,-1.9],[landing-.3,-2.5],[landing+.08,-.5,'blow'],[7.6,-.35],[8.5,-.55],[parry-.08,-1.3],[parry+.14,-1.3],[9.34,-1.62,'spent'],[10,-.4],[block,-.1],[11.4,-.3],[12.3,-.7]),
  bend:track([leap,-.5],[landing+.08,-.4],[7.6,-.45],[8.5,-.7],[parry-.08,-1.2],[parry+.14,-1.14],[9.34,-.35,'spent'],[10,-.6],[12.3,-.95]),
  strike:track([leap,-1.6],[landing-.3,-2.3],[landing+.08,-.35,'blow'],[7.6,-.2],[9.6,-.3],[10.46,-3.05],[block,-1.42,'blow'],[block+.13,-1.42],[11.5,-.35],[12.3,-.45]),
  across:track([10,0],[10.46,-.35],[block,-.72,'blow'],[block+.13,-.72],[11.6,0]),
  stance:track([leap,.1],[leap+.4,.75],[landing-.2,.4],[landing+.1,.66],[7.2,.6],[7.8,.12],[8.8,.16],[parry,.34],[9.6,.16],[10.4,.2],[block,.46],[11,.44],[12,.18])
 };
 // --- the one with the shield ------------------------------------------------------
 // Behind whoever comes back through the earth, and off as soon as the axe has landed.
 const C={
  x:track([2.5,27],[landing,27],[landing+.5,25.2,'spent'],[8.5,22.8],[8.96,22.8],[10.5,36],[block+.05,36.2],[11.3,33.4,'spent'],[12.5,33.8]),
  z:track([2.5,2],[landing+.5,1.8],[8.96,1.6],[9.6,-1.4],[10.5,.7],[block+.05,.6],[11.3,-.1,'spent']),
  yaw:track([2.5,.92],[5.6,1.16],[landing,1.1],[7.4,1],[8.6,1.04],[9.3,1.4],[10.5,1.2],[12.4,1.02]),
  lean:track([landing-.4,.02],[landing+.1,.2],[7.2,.1],[8.8,.06],[9.4,.27],[10.3,.16],[block,.14],[block+.1,-.1,'spent'],[11.2,.24],[12.3,.1]),
  sink:track([landing-.3,0],[landing+.16,1.5,'spent'],[7.6,.3],[9,.3],[10.4,.9],[block+.12,2.1,'spent'],[11.4,1.7],[12.4,.8]),
  lift:track([2.5,-.42],[5,-.5],[landing-.1,-1.42],[7,-1.38],[7.9,-.95],[9.3,-1],[10.45,-1.72],[block+.1,-1.55,'spent'],[11.4,-1.35],[12.4,-1.1]),
  fold:track([2.5,-.5],[landing-.1,-.9],[7.9,-.74],[10.45,-.66],[block+.1,-1.05,'spent'],[11.4,-.78]),
  open:track([2.5,-.32],[landing-.1,-.2],[7.9,-.42],[9.4,-.2],[10.5,-.12],[12.4,-.3]),
  face:track([2.5,-.1],[landing-.1,.1],[7.9,-.42],[10.4,-.3],[12.4,-.46]),
  up:track([2.5,0],[landing-.1,-.4],[7.6,-.04],[10.3,-.42],[11.4,-.18],[12.4,-.05]),
  stance:track([2.5,.14],[landing,.36],[7.6,.2],[9.1,.1],[10.4,.42],[block+.2,.62],[11.6,.56],[12.4,.4]),
  look:track([2.5,.5],[landing,.5],[8.8,.5],[9.4,.2],[10.6,.1]),nod:track([2.5,-.2],[5.2,-.5],[landing,-.12],[7.4,-.2],[8.6,-.12],[10.5,-.3],[12.4,-.16])
 };
 // --- the one with the axe ----------------------------------------------------------
 const T={
  x:track([2.5,35.4],[landing,35],[landing+.5,33.2,'spent'],[7.2,33.1],[8.4,30.2],[8.62,30],[parry,32,'rush'],[parry+.14,32],[9.9,26.2,'spent'],[11.5,26.4],[12.6,28]),
  z:track([2.5,5.2],[7.2,5.4],[8.4,6.7],[8.62,6.8],[parry,3.7,'rush'],[parry+.14,3.7],[9.9,8.8,'spent'],[11.5,8.6],[12.6,7.8]),
  yaw:track([2.5,.62],[5.6,.95],[landing,.9],[7.4,.86],[8.4,1],[8.84,1.4],[parry,1.72],[9.9,1.86],[11.2,1.5],[12.6,1.12]),
  lean:track([landing-.4,0],[landing+.1,.16],[7.3,.04],[8.66,-.14],[parry,.3,'blow'],[parry+.14,.28],[9.4,-.18,'spent'],[9.95,.42],[10.5,.44],[11.7,.04]),
  sink:track([landing-.3,0],[landing+.16,1.3,'spent'],[7.5,.2],[8.66,.7],[parry,1.1],[9.4,.8],[9.98,3,'spent'],[10.6,2.9],[11.8,.4]),
  raise:track([2.5,-.38],[landing-.2,-.7],[7.6,-.8],[8.66,-3],[parry,-2,'blow'],[parry+.14,-2.02],[9.5,-2.15,'spent'],[10,-.75],[10.6,-.7],[12.3,-2.86]),
  bend:track([2.5,-.4],[7.6,-.6],[8.66,-1.05],[parry,-.6,'blow'],[9.9,-.6],[10.6,-.55],[12.3,-.5]),
  // Where the handle points: up, and ahead.
  high:track([2.5,.2],[7.4,.5],[8.66,.55],[parry,.86,'blow'],[9.5,.95],[10,.95],[10.6,1],[12.3,1]),
  ahead:track([2.5,1],[7.4,.85],[8.66,-.85],[parry,.5,'blow'],[parry+.14,.5],[9.5,.1],[10,-.35],[10.6,-.3],[12.3,-.05]),
  free:track([2.5,-.24],[landing,-.8],[7.6,-.4],[8.66,-1.3],[parry,-.2],[9.4,-1.4,'spent'],[10,-.95],[10.6,-.9],[11.8,-.5]),
  spread:track([8.4,.2],[9.4,.95,'spent'],[10,.3],[11.8,.24]),
  stance:track([2.5,.12],[landing,.3],[7.6,.14],[8.66,.3],[parry,.52],[9.5,.58],[10,.72],[10.7,.7],[11.9,.3]),
  look:track([2.5,.5],[landing,.45],[8.5,.45],[9,.1]),nod:track([2.5,-.2],[5.2,-.52],[landing,-.12],[8.6,-.1],[10,-.34],[11.6,-.1])
 };

 // Everybody at second S, with their legs where they would like to have them.
 function pose(S,t){
  const calm=1-swell(S,landing-.2,landing,8,8.6)*.4,breath=sin(t*1.75)*calm,slow=sin(t*.9+1)*calm;
  // Down out of the sky on one long curve, and then on his own feet.
  const u=(S-leap)/(landing-leap),air=S<landing,h=air?hill*(1-max(0,u))+104*max(0,u)*(1-max(0,u)):0,sink=X.sink(S);
  figure.position.set(X.x(S),h-sink,X.z(S));
  figure.rotation.set(X.lean(S)+.01*breath,X.yaw(S),.03*shiver(S,parry,3)+.04*shiver(S,block,2.4));
  const wide=X.stance(S);
  legs[0].leg.rotation.set(-wide,0,-.07-.1*wide);legs[1].leg.rotation.set(.86*wide,0,.07+.1*wide);
  if(air){legs[0].leg.position.y=legs[1].leg.position.y=3.09;legs[0].leg.rotation.x-=.5*swell(S,leap+.3,leap+.8,landing-.6,landing-.1)}
  else footing(figure,legs,{sink});
  shoulders[0].rotation.set(X.guard(S)+.03*slow,.2,-.12);
  forearm.rotation.set(X.bend(S),.1,.1);
  shoulders[1].rotation.set(X.strike(S)-.03*slow,X.across(S),.14);

  captain.position.set(C.x(S),-C.sink(S),C.z(S));
  captain.rotation.set(C.lean(S)+.012*breath,C.yaw(S),.03*shiver(S,block,2.6));
  const brace=C.stance(S);
  capArm.leg.rotation.set(-brace,0,-.06);capFree.leg.rotation.set(.92*brace,0,.06);
  footing(captain,capBoots,{sink:C.sink(S)});
  capArm.arm.rotation.set(C.lift(S)+.02*breath,.1,C.open(S));capArm.fore.rotation.x=C.fold(S);
  capFree.arm.rotation.set(-.3-.35*swell(S,10.4,block,11.4,12),0,.26);capFree.fore.rotation.x=-.55-.5*swell(S,8.96,9.2,10.3,10.5);
  captain.userData.neck.rotation.set(C.nod(S)-.6*C.lean(S),C.look(S)+.06*slow,0);
  // The hand is behind the disc, not in it. A blow makes the whole of it ring.
  within(captain,capArm.grip,shield.position);
  const ring=.07*shiver(S,block,2.8,3.2);
  shield.rotation.set(C.up(S)+ring,C.face(S)+ring,0);
  shield.position.add(along.set(0,0,.62).applyQuaternion(shield.quaternion));

  thor.position.set(T.x(S),-T.sink(S),T.z(S));
  thor.rotation.set(T.lean(S)+.012*breath,T.yaw(S),0);
  const lunge=T.stance(S);
  thorAxe.leg.rotation.set(-lunge,0,.06);thorFree.leg.rotation.set(.9*lunge,0,-.06);
  thorAxe.arm.rotation.set(T.raise(S)+.02*breath,0,.1);thorAxe.fore.rotation.x=T.bend(S);
  thorFree.arm.rotation.set(T.free(S),0,-T.spread(S)-.16);thorFree.fore.rotation.x=-.42;
  wield(thorAxe.grip,[thorAxe.arm,thorAxe.fore],along.set(-.08,T.high(S),T.ahead(S)),edge.set(0,-T.ahead(S)*.6-.1,.9*T.high(S)+.25));
  thor.userData.neck.rotation.set(T.nod(S)-.6*T.lean(S),T.look(S)-.05*slow,0);
  footing(thor,thorBoots,{sink:T.sink(S)});

  thor.position.addScaledVector(onBracer,swell(S,parry-.36,parry,parry+.14,parry+.6));
  figure.position.addScaledVector(onShield,swell(S,block-.34,block,block+.13,block+.7));
 }
 // Both blows land exactly. How far whoever strikes is out of place for it is found once, and
 // they come that much closer on the way: nobody is pulled about while the arm still swings.
 const aim=(S,mover,edge,target,out)=>{pose(S,0);const {x,z}=mover.position;meet(stage,mover,edge,within(stage,target,point));out.set(mover.position.x-x,0,mover.position.z-z)};
 aim(parry,thor,thor.userData.edge,titan.bracer,onBracer);aim(block,figure,titan.fist,shield,onShield);
 // The feet come last. Two of them are pushed through the earth, one falls out of the sky.
 // Whoever strikes puts a foot down with it.
 const [ofTitan,ofCaptain,ofThor]=strides([
  {figure,legs,loose:[[-99,landing,'air'],[landing,7.15,'still']],steps:[[0,10.5,block-.02,block]]},
  {figure:captain,legs:capBoots,loose:[[block+.05,11.3,'pushed']]},
  {figure:thor,legs:thorBoots,loose:[[parry+.14,9.9,'pushed']],steps:[[0,8.62,8.84,8.94],[1,8.76,parry-.02,parry]]}
 ],S=>pose(S,0),2.5,13);
 return (S,t)=>{
  pose(S,t);
  // An arm that has nothing else to do swings with the leg on the other side.
  const stroll=ofTitan(S)*swell(S,7.2,7.6,8.4,8.8);shoulders[0].rotation.x+=.3*stroll;shoulders[1].rotation.x-=.3*stroll;
  capFree.arm.rotation.x-=.8*ofCaptain(S)*swell(S,8.96,9.2,10.3,10.5);
  thorFree.arm.rotation.x+=.35*ofThor(S)*swell(S,7.2,7.6,8.3,8.6);
 };
}

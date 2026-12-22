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
import {clamp,footing,gait,meet,shiver,soft,swell,track,wield,within} from './finale-rig.mjs';
import {gone} from './war-field.mjs';

const {sin,cos,max}=Math;
const sole=side=>[side*.33,-3.1,.29,.43,.63];

// The lens goes round them from the left, low at first. It looks up for the leap and
// comes down with him, and it is a little closer whenever somebody is struck.
const seen={
 x:track([2.5,39],[4.6,43],[6.5,40.5],[8.6,38.2],[10.8,37.6],[12.8,38]),
 y:track([2.5,11.6],[4.3,16.5],[5.2,17],[6.6,8.4],[8,9],[12.8,9.6]),
 z:track([2.5,0],[4.6,-5],[6.6,0],[12.8,1.4]),
 far:track([2.5,46],[6.5,47],[9,43.5],[10,44.5],[10.8,42.5],[12.8,46])
};
export function lineShot(S){
 const turn=-.44+.72*gone(clamp((S-2.4)/10.6),.16,.08),far=seen.far(S),look=[seen.x(S),seen.y(S),seen.z(S)];
 return {eye:[35+far*sin(turn),6.6+3.6*soft((S-5)/7),1+far*cos(turn)],look,portraitLook:[look[0]-1.3,look[1]-.6,look[2]],fov:34,portraitFov:71};
}

export function holdTheLine(stage,{titan,captain,thor,shield,hill}){
 const {figure,shoulders,arm:forearm,legs}=titan,boots=f=>f.userData.limbs.map(({leg,side})=>({leg,side,sole:sole(side)}));
 const capBoots=boots(captain),thorBoots=boots(thor),[capArm,capFree]=captain.userData.limbs,[thorFree,thorAxe]=thor.userData.limbs;
 for(const node of [...shoulders,capArm.arm,capFree.arm,thorFree.arm,thorAxe.arm,figure,captain,thor,captain.userData.neck,thor.userData.neck])node.rotation.order='YXZ';
 const {leap,landing,parry,shield:block}=at,point=new Vector3(),along=new Vector3(),edge=new Vector3();

 // --- the one who comes down ------------------------------------------------------
 const X={
  x:track([leap,95],[landing,49.5,'even'],[7.2,49.5],[8.28,44.6],[9.5,44.6],[10.44,43.4],[11.4,43.4],[12.3,45.4]),
  z:track([leap,-70],[landing,-1,'even'],[7.2,-1],[8.28,1.4],[9.5,1.4],[10.44,2.8],[11.4,2.8],[12.3,3.2]),
  yaw:track([leap,-.62],[7,-.62],[8.28,-.86],[8.9,-1.12],[9.14,-1.12],[9.36,-.82,'spent'],[9.9,-1.1],[10.5,-1.62],[block,-1.24,'blow'],[11,-1.24],[12.2,-1.1]),
  lean:track([leap,.1],[leap+.5,-.34],[landing-.25,-.12],[landing+.12,.44,'spent'],[7,.4],[7.9,0],[8.75,-.02],[parry,.05,'blow'],[parry+.12,.05],[9.36,.17,'spent'],[9.9,0],[10.46,-.2],[block,.3,'blow'],[block+.13,.3],[11.5,.02],[12.3,-.06]),
  sink:track([landing,0],[landing+.13,4.3,'spent'],[7,3.9],[7.95,.5],[8.8,.4],[parry,.9],[9.5,.4],[10.4,.3],[block,1.3,'blow'],[11,1.3],[11.9,.4]),
  // The arm that guards, and the one that strikes.
  guard:track([leap,-1.9],[landing-.3,-2.5],[landing+.08,-.5,'blow'],[7.6,-.35],[8.5,-.55],[parry-.08,-1.5],[parry+.14,-1.5],[9.34,-1.62,'spent'],[10,-.4],[block,-.1],[11.4,-.3],[12.3,-.7]),
  bend:track([leap,-.5],[landing+.08,-.4],[7.6,-.45],[8.5,-.7],[parry-.08,-1.5],[parry+.14,-1.42],[9.34,-.35,'spent'],[10,-.6],[12.3,-.95]),
  strike:track([leap,-1.6],[landing-.3,-2.3],[landing+.08,-.35,'blow'],[7.6,-.2],[9.6,-.3],[10.46,-3.05],[block,-1.22,'blow'],[block+.13,-1.22],[11.5,-.35],[12.3,-.45]),
  across:track([10,0],[10.46,-.35],[block,-.72,'blow'],[block+.13,-.72],[11.6,0]),
  stance:track([leap,.1],[leap+.4,.75],[landing-.2,.4],[landing+.1,.66],[7.2,.6],[7.8,.12],[8.8,.16],[parry,.34],[9.6,.16],[10.4,.2],[block,.46],[11,.44],[12,.18])
 };
 const walked=track([6.9,.5],[8.28,2.5],[9.5,2.5],[10.44,4.5],[11.4,4.5],[12.3,6.5]);
 // --- the one with the shield ------------------------------------------------------
 const C={
  x:track([2.5,27],[landing,27],[landing+.5,26.2,'spent'],[9.1,26.4],[10.44,35],[block+.05,35.2],[11.3,32.6,'spent'],[12.4,32.9]),
  z:track([2.5,2],[9.1,1.8],[10.44,.7],[block+.05,.6],[11.3,-.1,'spent']),
  yaw:track([2.5,.92],[5.6,1.16],[landing,1.1],[7.4,.78],[8.6,.72],[9.3,1.36],[10.5,1.2],[12.4,1.02]),
  lean:track([landing-.4,.02],[landing+.1,.2],[7.2,.1],[8.8,.06],[9.5,.27],[10.3,.16],[block,.14],[block+.1,-.1,'spent'],[11.2,.24],[12.3,.1]),
  sink:track([landing-.3,0],[landing+.16,1.5,'spent'],[7.6,.3],[9,.3],[10.4,.9],[block+.12,2.1,'spent'],[11.4,1.7],[12.4,.8]),
  lift:track([2.5,-.42],[5,-.5],[landing-.1,-1.42],[7,-1.38],[7.9,-.95],[9.3,-1],[10.45,-1.72],[block+.1,-1.55,'spent'],[11.4,-1.35],[12.4,-1.1]),
  fold:track([2.5,-.5],[landing-.1,-.9],[7.9,-.74],[10.45,-.66],[block+.1,-1.05,'spent'],[11.4,-.78]),
  open:track([2.5,-.32],[landing-.1,-.2],[7.9,-.42],[9.4,-.2],[10.5,-.12],[12.4,-.3]),
  face:track([2.5,-.1],[landing-.1,.1],[7.9,-.42],[10.4,-.3],[12.4,-.46]),
  up:track([2.5,0],[landing-.1,-.4],[7.6,-.04],[10.3,-.42],[11.4,-.18],[12.4,-.05]),
  stance:track([2.5,.14],[landing,.36],[7.6,.2],[9.1,.1],[10.4,.42],[block+.2,.62],[11.6,.56],[12.4,.4]),
  look:track([2.5,.5],[landing,.5],[7,.1]),nod:track([2.5,-.2],[5.2,-.5],[landing,-.12],[7.4,-.2],[8.6,-.12],[10.5,-.3],[12.4,-.16])
 };
 // --- the one with the axe ----------------------------------------------------------
 const T={
  x:track([2.5,35.4],[landing,35],[landing+.5,33.2,'spent'],[8.2,33],[8.66,32.6],[parry,38.4,'blow'],[parry+.14,38.4],[9.9,27.8,'spent'],[11.5,28],[12.6,29.2]),
  z:track([2.5,5.2],[8.2,5.4],[8.66,5.8],[parry,3,'blow'],[parry+.14,3],[9.9,7.2,'spent'],[11.5,7]),
  yaw:track([2.5,.62],[5.6,.95],[landing,.9],[7.4,.42],[8.4,.44],[8.84,1.3],[parry,1.72],[9.9,1.86],[11.2,1.5],[12.6,1.12]),
  lean:track([landing-.4,0],[landing+.1,.16],[7.3,.04],[8.66,-.14],[parry,.3,'blow'],[parry+.14,.28],[9.4,-.18,'spent'],[9.95,.42],[10.5,.44],[11.7,.04]),
  sink:track([landing-.3,0],[landing+.16,1.3,'spent'],[7.5,.2],[8.66,.7],[parry,1.1],[9.4,.8],[9.98,3,'spent'],[10.6,2.9],[11.8,.4]),
  raise:track([2.5,-.38],[landing-.2,-.7],[7.6,-.8],[8.66,-3],[parry,-1.62,'blow'],[parry+.14,-1.66],[9.5,-1.95,'spent'],[10,-.75],[10.6,-.7],[12.3,-2.86]),
  bend:track([2.5,-.4],[7.6,-.6],[8.66,-1.05],[parry,-.2,'blow'],[9.9,-.6],[10.6,-.55],[12.3,-.5]),
  // Where the handle points: up, and ahead.
  high:track([2.5,.2],[7.4,.5],[8.66,.55],[parry,.42,'blow'],[9.5,.95],[10,.95],[10.6,1],[12.3,1]),
  ahead:track([2.5,1],[7.4,.85],[8.66,-.85],[parry,.92,'blow'],[9.5,.1],[10,-.35],[10.6,-.3],[12.3,-.05]),
  free:track([2.5,-.24],[landing,-.8],[7.6,-.4],[8.66,-1.3],[parry,-.2],[9.4,-1.4,'spent'],[10,-.95],[10.6,-.9],[11.8,-.5]),
  spread:track([8.4,.2],[9.4,.95,'spent'],[10,.3],[11.8,.24]),
  stance:track([2.5,.12],[landing,.3],[7.6,.14],[8.66,.3],[parry,.52],[9.5,.58],[10,.72],[10.7,.7],[11.9,.3]),
  look:track([2.5,.5],[landing,.45],[7.4,0]),nod:track([2.5,-.2],[5.2,-.52],[landing,-.12],[8.6,-.1],[10,-.34],[11.6,-.1])
 };
 const ran=track([9.1,.5],[10.44,4.5]);

 return (S,t)=>{
  const calm=1-swell(S,landing-.2,landing,8,8.6)*.4,breath=sin(t*1.75)*calm,slow=sin(t*.9+1)*calm;
  // Down out of the sky on one long curve, and then on his own feet.
  const u=(S-leap)/(landing-leap),air=S<landing,h=air?hill*(1-max(0,u))+104*max(0,u)*(1-max(0,u)):0,sink=X.sink(S);
  figure.position.set(X.x(S),h-sink,X.z(S));
  figure.rotation.set(X.lean(S)+.01*breath,X.yaw(S),.03*shiver(S,parry,3)+.04*shiver(S,block,2.4));
  const step=gait(walked(S),.3,1.6),wide=X.stance(S);
  legs[0].leg.rotation.set(-wide+step.swing,0,-.07-.1*wide);legs[1].leg.rotation.set(.86*wide-step.swing,0,.07+.1*wide);
  if(air){legs[0].leg.position.y=legs[1].leg.position.y=3.09;legs[0].leg.rotation.x-=.5*swell(S,leap+.3,leap+.8,landing-.6,landing-.1)}
  else footing(figure,legs,{sink,left:step.left,right:step.right});
  shoulders[0].rotation.set(X.guard(S)+.03*slow,.2,-.12);
  forearm.rotation.set(X.bend(S),.1,.1);
  shoulders[1].rotation.set(X.strike(S)-.03*slow,X.across(S),.14);

  captain.position.set(C.x(S),-C.sink(S),C.z(S));
  captain.rotation.set(C.lean(S)+.012*breath,C.yaw(S),.03*shiver(S,block,2.6));
  const run=gait(ran(S),.55,1.2),go=swell(S,9.1,9.35,10.25,10.44),brace=C.stance(S);
  capArm.leg.rotation.set(-brace+run.swing*go,0,-.06);capFree.leg.rotation.set(.92*brace-run.swing*go,0,.06);
  footing(captain,capBoots,{sink:C.sink(S),left:run.left*go,right:run.right*go});
  capArm.arm.rotation.set(C.lift(S)+.02*breath,.1,C.open(S));capArm.fore.rotation.x=C.fold(S);
  capFree.arm.rotation.set(-.3-.7*go*run.swing-.35*swell(S,10.4,block,11.4,12),0,.26);capFree.fore.rotation.x=-.55-.5*go;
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

  // Both blows land exactly: whoever strikes stands where it has to be.
  const hit=soft((S-parry+.16)/.16)*(1-soft((S-parry-.14)/.2));
  if(hit)meet(stage,thor,thor.userData.edge,within(stage,titan.bracer,point),hit);
  const caught=soft((S-block+.2)/.2)*(1-soft((S-block-.13)/.3));
  if(caught)meet(stage,figure,titan.fist,within(stage,shield,point),caught);
 };
}

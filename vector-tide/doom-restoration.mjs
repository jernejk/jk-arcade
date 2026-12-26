import {Color,Vector3} from './three.mjs';
import {Section,TAU,coats} from './city-geometry.mjs';
import {ramp} from './route-doom.mjs';
import {bind} from './place-bind.mjs';
import {restoredLight} from './doom-power.mjs';

// The carrier is gone. Stay beside the detour and let the shadow pass
// over the same spot where we just saw the world come back to life.
const site=[1.244,62,25],strike=1.234;
export function restorationShot(course,p){
 if(p<1.22||p>=1.269)return null;
 const f=course.point(...site);
 const yaw=Math.atan2(-f.forward.x,-f.forward.z),c=Math.cos(yaw),s=Math.sin(yaw);
 const point=(x,y,z)=>[f.p.x+x*c+z*s,f.p.y+y,f.p.z+z*c-x*s];
 // Let the tilt pick up before the crane has quite finished.
 const close=ramp(p,1.22,strike),crane=ramp(p,1.236,1.2515),fall=ramp(p,1.2495,1.268);
 const eye=point(-4+6*close+3*crane,11.3+1.2*close+6*crane,32-8*close+26*crane);
 // Widen after the flash and follow the right roof until the shadow takes over.
 const reveal=ramp(p,1.2355,1.2405),roof=reveal*(1-ramp(p,1.242,1.251));
 const x=2.8-2.4*crane,y=11.7+3.5*close+11*crane-10*fall,z=2-47*crane;
 return {t:ramp(p,1.22,1.269),eye,end:eye,
  look:point(x,y,z),portraitLook:point(x+5.5*roof,y-(4+10*crane)*roof,z),
  fov:40-7*close+9*crane,portraitFov:63-3*close+4*crane+15*reveal*(1-ramp(p,1.245,1.255))};
}

// Both snaps use the very same articulated hand and contact point.
export function snapFingers(hand,press,release,after=0){
 const tension=press*(1-release);
 for(const [i,joint] of hand.fingers.entries()){
  joint.rotation.x=-[.12,.72,.44,.67][i]*press-[.18,.72,.32,.2][i]*tension-.38*after;
  joint.rotation.z=(i-.9)*.105*(1-press)+.23*tension*(i===1?1:0);
 }
 hand.grip.rotation.set(-.47*tension,.665*tension,-1.13*tension+.17*release);
 hand.grip.position.set(-.66,.22,-.04);
 if(tension){
  const middle=hand.fingers[1],contact=hand.fingerPad.position.clone().applyEuler(middle.rotation).add(middle.position);
  const offset=hand.thumbPad.position.clone().applyEuler(hand.grip.rotation);
  // Only correct the final millimetres of travel at contact.
  hand.grip.position.lerp(contact.sub(offset),ramp(tension,.92,1));
 }
}

function compound(k,stage){
 // Painted labs (see coats() in city-geometry.mjs). The alloy deck stays plain:
 // a whole roof as steel mirrors the dawn sky at a flat angle and reads as snow.
 const alloy=0x657b8c,navy=0x1d3044,s=new Section(coats({lacquer:[navy,0x27344d]}));
 const rim=(w,y,z,d)=>[[-w,y,z-d],[w,y,z-d],[w,y,z+d],[-w,y,z+d]];
 s.hull(navy,rim(43,-92,-9,39),rim(39,-1,-9,34),false);
 s.hull(alloy,rim(39,-1,-9,34),rim(39,0,-9,34));
 // An inset landing ring and shadow keep the standing pose on the pad.
 const mark=(i,r)=>[r*Math.cos(i*TAU/22),.025,r*Math.sin(i*TAU/22)];
 for(let i=0;i<22;i++){
  s.face(0xb6c1c2,mark(i,4.7),mark(i,4.35),mark(i+1,4.35),mark(i+1,4.7));
  s.face([0x27344d,0x56667d,0x56667d],[0,.02,0],mark(i,4.3),mark(i+1,4.3));
 }
 // Low cantilevered labs flanking the open pad.
 for(const d of [-1,1]){
  const x=d*23;
  for(const y of [0,4,8]){
   s.block(navy,x,y+2,-22,24,4,20);
   s.block(alloy,x,y+4,-22,26,.64,22);
   for(let j=-2;j<=2;j++)s.face('#90ccdc',[x+4*j-1.8,y+.7,-11.9],[x+4*j+1.8,y+.7,-11.9],
    [x+4*j+1.8,y+3,-11.9],[x+4*j-1.8,y+3,-11.9]);
  }
  s.beam(alloy,[x-d*9,0,-10.6],[x+d*6,12,-10.6],1.2,1.2);
  s.beam(alloy,[x-d*9,0,-10.6],[x-d*12,12,-10.6],1.2,1.2);
  for(const h of [0,4,8])s.face('#ffc97a',[x-11,h+.7,-11.8],[x-10,h+.7,-11.8],
   [x-10,h+3,-11.8],[x-11,h+3,-11.8]);
  s.face('#88e0ee',[d*5,.02,-12],[d*5.6,.02,-12],[d*5.6,.02,20],[d*5,.02,20]);
 }
 k.faces(stage,s);
 const disc=new Section(),birds=new Section();
 const at=i=>[11*Math.cos(i*TAU/24),11*Math.sin(i*TAU/24),0];
 for(let i=0;i<24;i++)disc.face(['#ffffff','#fff3c5','#fff3c5'],[0,0,0],at(i),at(i+1));
 const sun=k.actor(stage,'Daylight returns',0,44,-135,disc);
 for(const [x,y,z] of [[0,0,0],[-4,-1,-2],[4,-2,-1],[-8,-3,1],[7,-5,1]]){
  for(const d of [-1,1])birds.face(navy,[x,y,z],[x+d*1.6,y+.7,z-.4],[x+d*.49,y+.56,z+.2]);
 }
 const flock=k.actor(stage,'Birds over the compound',0,0,0,birds);
 return {sun,flock};
}

function bombardment(k,stage){
 // A single jagged silhouette. The two leveled decks catch light from
 // the sun behind them. Pairs of gun ports cut through the dark belly.
 const s=new Section(),ports=[];
 for(const d of [-1,1]){
  const keel=[0,-9,9],spine=[0,9,-9],ridge=[d*16,1,4];
  const prow=[d*10,-6,7],tip=[d*57,11,-7],edge=[d*28,-2,3];
  s.face(0x26253b,keel,prow,ridge,[0,2,9]);
  s.face(0x322a42,spine,[0,2,9],ridge,[d*12,7,-4]);
  s.face(0x161729,prow,ridge,edge,[d*15,-4,4]);
  s.face(0x383247,ridge,[d*12,7,-4],[d*29,6,-3],edge);
  s.face(0x211e31,[d*29,6,-3],tip,edge);
  s.face(0x171c30,[d*22,5,-2],[d*51,15,-11],[d*35,4,-3]);
  s.face('#b38a62',spine,[d*12,7,-4],[d*29,6,-3],[d*12,6.5,-3]);
  for(let i=0;i<6;i++){
   const x=d*(2+i*3.8),y=-4.7+.64*i,z=9.2-i*.75;
   s.face('#ecc97a',[x,y,z],[x+d*2.7,y+.4,z-.46],[x+d*2.6,y+.85,z-.46],[x,y+.48,z]);
  }
  for(const x of [6,17,25]){
   const hole=[x*d,-8+x*.21,8-x*.18];
   ports.push(hole);
   s.face('#ef683d',[hole[0]-1.5,hole[1],hole[2]],[hole[0]+1.5,hole[1],hole[2]],[hole[0],hole[1]+1.4,hole[2]+1]);
  }
 }
 const ship=k.actor(stage,'A shadow across the compound',0,0,0,s);
 const shots=[0,4,1,3,5,2].map((j,i)=>{
  const shell=new Section(),fire=new Section();
  for(let n=0;n<5;n++){
   const root=m=>[.6*Math.cos(m*TAU/5),.6*Math.sin(m*TAU/5),0];
   shell.face(['#fff7ac','#fff5cc','#ff5124'],root(n),root(n+1),[0,0,-14]);
  }
  for(let n=0;n<11;n++){
   const a=n*2.4,r=5+n%3*2;
   fire.face(['#fff8c6','#ffd080','#ff462a'],[-3,0,0],[3,0,0],[r*Math.sin(a),8+n%4*5,r*Math.cos(a)]);
  }
  // A few bright particles peeling away from each point of impact.
  for(let n=0;n<13;n++){
   const x=(n%2?1:-1)*(2+n%4),y=n*1.45+5,z=2+n%3;
   fire.face('#fff2ad',[x,y,z],[x+.8,y+.25,z],[x*1.65,y+4,z-1]);
  }
  const x=[-15,18,-7,10,24,-22][i],z=[-11,-10,-5,1,7,11][i];
  const shellNode=k.actor(stage,'Descending salvo '+i,0,0,0,shell);
  const blast=k.actor(stage,'Compound strike '+i,x,0,z,fire);
  return {origin:new Vector3(...ports[j]),shellNode,blast};
 });
 return p=>{
  const arrive=ramp(p,1.242,1.253);
  ship.position.set(0,112-79*arrive,-89+29*arrive);
  ship.rotation.z=-.32*(1-arrive);
  ship.scale.y=1.3;
  ship.visible=p>=1.24;
  for(const [i,{origin,shellNode,blast}] of shots.entries()){
   const start=1.25+i*.0021,u=ramp(p,start,start+.005),v=ramp(p,start+.005,start+.012);
   shellNode.visible=u>0&&u<1;
   if(shellNode.visible){
    shellNode.position.copy(origin).multiply(ship.scale).applyQuaternion(ship.quaternion).add(ship.position);
    const path=blast.position.clone().sub(shellNode.position);
    shellNode.quaternion.setFromUnitVectors(new Vector3(0,0,1),path.clone().normalize());
    shellNode.position.addScaledVector(path,u);
    shellNode.scale.z=Math.min(1,u*4);
   }
   blast.visible=v>0&&v<1;
   blast.scale.setScalar(Math.sin(Math.PI*Math.sqrt(v)));
   blast.rotation.y=i*2.4+.7*v;
   blast.position.y=5*v;
  }
 };
}

// How he holds himself. Whatever sits on his shoulder asks for the same.
export function lean(p,out){
 const raise=ramp(p,1.22,1.23),rest=ramp(p,1.236,1.248),brace=ramp(p,1.25,1.261);
 return out.set(.08+.14*rest+.42*brace,-.14+.2*raise,.11-.15*raise);
}

// Reuse both rigs rather than keeping another Hulk and gauntlet resident.
// Return every borrowed part to its original parent and pose on a seek,
// including a backwards seek from Tony's later snap.
export function restoration(k,{sky,scene,hulk,plant,hand,stones,impulse,pulse,sockets}){
 const stage=k.site(...site);
 stage.userData.dynamic=true;stage.name='The compound';stage.visible=false;
 const {sun,flock}=compound(k,stage),attack=bombardment(k,stage);
 // The yard with everything that falls on it is one body, and so is the giant. He keeps his
 // wherever he goes.
 if(scene){bind(scene,stage);bind(scene,hulk)}
 const fist=hand.glove,facets=stones.children[0],limbs=hulk.userData.limbs;
 const right=limbs[1],key=scene?.children.find(o=>o.isDirectionalLight);
 const awake=sockets?restoredLight(stage,{fist,arm:right,body:hulk,sockets}):()=>{};
 const dawn=new Color(0xffeda9),blue=new Color(0x73c8ff),ash=new Color(0x321e39);
 let releaseCast;
 function borrow(){
  const objects=[hulk,fist,stones,impulse,hand.grip,...hand.fingers,...limbs.flatMap(j=>[j.arm,j.leg,j.fore])];
  const state=objects.map(o=>[o,o.parent,o.position.clone(),o.quaternion.clone(),o.scale.clone(),o.visible]);
  const color=facets.material.color.clone(),value=pulse.value;
  stage.add(hulk);right.grip.add(fist);fist.add(stones,impulse);
  hulk.position.set(0,0,0);
  stones.position.set(0,0,0);stones.quaternion.identity();stones.scale.setScalar(1);
  stones.visible=true;fist.scale.setScalar(1.06);
  return ()=>{
   for(const [o,g,pos,q,scale,visible] of state){
    if(o.parent!==g)g.add(o);
    o.position.copy(pos);o.quaternion.copy(q);o.scale.copy(scale);o.visible=visible;
   }
   facets.material.color.copy(color);pulse.value=value;
  };
 }
 return p=>{
  stage.visible=p>=1.22&&p<1.269;
  if(!stage.visible){
   if(releaseCast){releaseCast();releaseCast=null;}
   return;
  }
  releaseCast??=borrow();
  const raise=ramp(p,1.22,1.23),press=ramp(p,1.228,strike),release=ramp(p,strike,1.2365);
  const rest=ramp(p,1.236,1.248),arc=ramp(p,strike,1.241),flare=release*(1-arc);
  const light=ramp(p,strike,1.238),eclipse=ramp(p,1.247,1.253);
  const brace=ramp(p,1.25,1.261);
  lean(p,hulk.rotation);
  for(const {arm,leg,fore,side} of limbs){
   arm.rotation.set(side===1?-1.02-.56*raise+.96*rest:-.32-1.57*brace,-.14*side,side*(.35-.23*raise-.57*brace));
   fore.rotation.x=side===1?-.5-.99*raise+.77*rest:-.47-1.14*brace;
   leg.rotation.set(.1*side,.12*side,.12*side);
  }
  plant(hulk);
  fist.quaternion.copy(right.arm.quaternion).multiply(right.fore.quaternion).invert();
  fist.position.set(0,.82,.36).applyQuaternion(fist.quaternion);
  snapFingers(hand,press,release);
  awake(p);
  facets.material.color.setScalar(1+1.8*press*(1-arc));
  impulse.visible=p>=strike&&p<1.241;
  impulse.position.set(0,1.1,.8);impulse.scale.setScalar(.65+3*arc);
  pulse.value=1-arc;
  sun.scale.setScalar(.08+.92*light);sun.visible=light>0;
  flock.visible=p>1.237&&p<1.249;
  const lift=ramp(p,1.237,1.249);
  flock.position.set(-26+65*lift,9+32*lift,-43);
  flock.scale.y=.85+.37*Math.sin(lift*18);
  attack(p);
  if(!sky)return;
  const bright=light*(1-eclipse),shadow=eclipse*(1-ramp(p,1.263,1.269));
  sky.topColor.value.lerp(blue,bright).lerp(ash,.92*shadow);
  sky.midColor.value.lerp(dawn,bright).lerp(ash,shadow*.88);
  sky.haze.value.lerp(dawn,bright*.62).lerp(ash,shadow*.84);
  sky.dark.value*=1-bright;
  if(key){
   key.intensity*=1+.52*bright+1.65*flare-.54*shadow;
   key.color.lerp(dawn,bright);
  }
 };
}

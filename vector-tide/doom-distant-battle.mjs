import {Vector3} from './three.mjs';
import {Section as Plain,TAU,coats} from './city-geometry.mjs';
// Living hulls in plates of iron, their seams in bronze (see coats() in city-geometry.mjs).
const Section=Plain.dressed(coats({iron:[0x393b54,0x201f37,0x232239],steel:[0x505269,0xa1abb9,0x4d475f],bronze:[0x96715b]}));
import {ramp} from './route-doom.mjs';

// The far rank keeps Manhattan's eight shrinking ribs, swept fins and ivory
// tusks. One continuous skin replaces all the hidden caps between plates.
function distantHull(){
 const s=new Section(),shell=0x393b54,belly=0x201f37,brass=0x96715b;
 let last;
 for(let i=0;i<=8;i++){
  const w=10.4-.94*i,h=6-.47*i,y=3*Math.sin(.64*i),z=-7*i;
  const ring=Array.from({length:6},(_,j)=>{
   const a=j*TAU/6;
   return [w*Math.cos(a),y+h*Math.sin(a),z];
  });
  for(let j=0;j<6;j++){
   const a=j,b=(j+1)%6;
   if(last)s.face(j<3?i%2?shell:0x505269:belly,last[a],last[b],ring[b],ring[a]);
   else s.face(j<3?brass:belly,ring[a],ring[b],[0,0,5]);
   if(i===8)s.face(shell,ring[a],ring[b],[0,0,-68]);
  }
  last=ring;
  for(const d of [-1,1]){
   if(i>2)s.face(shell,[w*d,y,z],[1.9*w*d,y+1,z-11],[w*.5*d,y-1,z-6]);
   if(i%2===0){
    s.face(brass,[w*d,y,z],[w*d,y+.5,z-2],[w*.5*d,y+h*.87,z]);
    s.face('#6691b8',[w*d,y,z],[w*.9*d,y-1,z+2],[w*.5*d,y-h*.91,z]);
   }
  }
 }
 for(const d of [-1,1]){
  const pt=(x,y,z)=>[x*d,y,z];
  s.face(shell,pt(5,2,-7),pt(15,3,-10),pt(33,-1,-31),pt(6,1,-18));
  s.face(brass,pt(14,3,-10),pt(16,3,-10),pt(33,-1,-31));
  s.face(shell,pt(10,0,0),pt(5,-5,0),pt(7,-4,8));
  s.face(brass,pt(9,-3,6),pt(5,-5,6),pt(3,-6.8,15));
  s.face('#f4a769',pt(.7,1.2,5.2),pt(8,2,2),pt(4,.3,4.3));
 }
 return s;
}

function flight(k,course,bank){
 const formation=k.node(bank,0,0,0,'Leviathans over the relief columns'),shape=distantHull();
 const ships=[0,1].map(i=>k.actor(formation,'Distant Leviathan '+i,0,0,0,shape));
 const fly=p=>{
  // Two staggered passes above the breaches. Clear Steve's entire throw.
  const returnPass=p>1.45,u=returnPass?(p-1.495)/.052:(p-1.358)/.065;
  formation.visible=u>0&&u<1;
  if(!formation.visible)return;
  for(const [i,ship] of ships.entries()){
   const t=u-(returnPass?.05:.1)*i,side=(i?-1:1)*(returnPass?-1:1);
   const f=course.at(p*course.length+208-66*u+54*i);
   ship.position.copy(f.p).addScaledVector(f.right,side*(-176+345*t));
   ship.position.y+=(returnPass?82:74)+46*i+6*Math.sin(t*5);
   ship.rotation.set(-.08,Math.atan2(-f.forward.x,-f.forward.z)+side*1.23,side*.23*Math.sin(t*7),'YXZ');
   ship.scale.setScalar((i?.79:.96)*ramp(u,0,.16)*(1-ramp(u,.84,1)));
  }
 };
 return {fly,lead:ships[0]};
}

export function distantBattle(k,{course,bank,field,giant,portalShip}){
 const {fly,lead}=flight(k,course,bank);
 // Borrow the portal rig only between its appearances in Manhattan.
 // When staging Endgame alone the lead silhouette can make this pass.
 const whale=portalShip??lead,gate=whale.parent;
 const fins=whale.getObjectByName('Swept fins'),pass=k.node(field,0,0,0,'Leviathan over the rear line');
 const {arm,fore,grip}=giant.userData.limbs[0];
 const glove=new Section(),fist=k.node(grip,0,-.62,.11,'Ant-Man knuckles');
 const rim=(h,w)=>[[-w,h,-w],[w,h,-w],[w,h,w],[-w,h,w]];
 glove.hull(0x232239,rim(-.62,.37),rim(.04,.44));
 glove.hull(0xa1abb9,rim(-.08,.45),rim(.06,.45),false);
 for(const x of [-.24,0,.24]){
  glove.face(0x4d475f,[x-.1,-.26,.43],[x+.1,-.26,.43],[x+.1,-.58,.39],[x-.1,-.58,.39]);
 }
 k.faces(grip,glove);
 const shards=new Section();
 for(let i=0;i<11;i++){
  const a=TAU*i/11,r=2+i%4;
  const at=(angle,r,z)=>[r*Math.cos(angle),r*Math.sin(angle),z];
  shards.face(i%2?'#ffe89c':'#ff9563',at(a-.23,1,.18),at(a+.23,1,.23),at(a,r,i%3));
 }
 const flash=k.actor(field,'Leviathan impact',44.7,21,-18.4,shards);
 const tusk=new Vector3(-3,-6.8,15),target=new Vector3(44.7,21,-18.4);
 const aim=new Vector3(),tip=new Vector3();
 return {
  fly(p){
   fly(p);
   pass.visible=p>1.634&&p<1.69;
   if(pass.visible&&whale.parent!==pass)pass.add(whale);
   if(!pass.visible&&whale.parent===pass)gate.add(whale);
  },
  strike(p){
   const draw=ramp(p,1.652,1.658)*(1-ramp(p,1.658,1.664));
   const hit=ramp(p,1.658,1.664)*(1-ramp(p,1.669,1.683));
   const follow=ramp(p,1.665,1.669)*(1-ramp(p,1.669,1.679));
   // Keep both boots planted while Scott loads his shoulder, extends the
   // elbow, and finishes above the foreground pair as they separate.
   giant.rotation.z+=-.13*draw+.06*hit+.035*follow;
   giant.rotation.y+=-.23*draw+.22*hit;
   giant.rotation.x-=.05*hit;
   const sweep=Math.sin(Math.PI*ramp(p,1.658,1.664));
   arm.rotation.x+=.53*hit-.66*sweep;
   arm.rotation.y-=.04*hit;
   arm.rotation.z+=.49*draw-2.51*hit-.18*follow;
   fore.rotation.set(fore.rotation.x-.35*draw+.85*hit,0,-.29*hit);
   flash.visible=p>1.663&&p<1.668;
   if(!pass.visible)return;
   const before=Math.max(0,(1.664-p)/.03),after=Math.max(0,(p-1.665)/.025);
   whale.visible=true;
   whale.scale.setScalar(1);
   whale.position.set(0,0,0);
   whale.rotation.set(0,0,0);
   if(fins)fins.rotation.x=.12*Math.sin(before*9)-.45*ramp(after,0,.39);
   pass.scale.setScalar(.45*ramp(p,1.634,1.638)*(1-ramp(p,1.684,1.69)));
   const deflect=ramp(after,0,.32);
   pass.rotation.set(.14-.88*deflect,1.18-.83*after,.12-.96*deflect,'YXZ');
   // Pin the near tusk exactly to the knuckles during the impact hold.
   field.worldToLocal(fist.getWorldPosition(aim));
   const contact=ramp(p,1.6635,1.664)*(1-ramp(p,1.665,1.668));
   pass.position.lerpVectors(target,aim,contact);
   pass.position.x-=128*before+91*after;
   pass.position.y+=5*before+97*after;
   pass.position.z-=60*before+99*after;
   pass.position.sub(tip.copy(tusk).multiply(pass.scale).applyQuaternion(pass.quaternion));
   if(flash.visible){
    flash.position.copy(aim);
    flash.scale.setScalar(ramp(p,1.663,1.6645)*(1-ramp(p,1.6645,1.668)));
   }
  }
 };
}

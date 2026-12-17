import {Section,sides,TAU} from './city-geometry.mjs';
import {v,silver,iris,slate,ink,ice,gold,lilac,amber,rose} from './moon-forms.mjs';

const plum=0x6a4279,teal=0x246575,porcelain='#fff2d8';

// The sealed letter recurs at the nursery, on the wire and in the village.
// Each fold is an actual part of the envelope, including the wax seal.
function letter(s,x,y,z,w,side=1){
 const p=(u,h,d=0)=>[x+u*w,y+h*w,z+side*w*d];
 const a=p(-.5,.31),b=p(.5,.31),c=p(.5,-.31),d=p(-.5,-.31),tip=p(0,-.085,.075);
 s.face(porcelain,a,b,tip);
 s.face('#fbb587',a,tip,d);s.face('#edd2da',b,tip,c);s.face('#fff4d5',d,tip,c);
 s.face('#ea456d',p(-.13,-.045,.09),p(0,.085,.1),p(.13,-.045,.09),tip);
 s.face('#d33966',p(-.13,-.045,.09),tip,p(.13,-.045,.09),p(0,-.19,.085));
}

// A pair of long ears and a folded collar distinguish the couriers in a
// crowd. Some are carrying mail, one wears the upside-down copper pot.
function courier(kit,parent,x,z,yaw,coat,job){
 const {node,oval,gem,drum,faces,rod}=kit;
 const g=node(parent,x,0,z,'Moon post courier');
 g.rotation.y=yaw;
 drum(g,coat,0,0,0,1.65,3.1,1.48,7,.57);
 drum(g,gold,0,2.58,0,1.26,.31,1.15);
 oval(g,silver,0,3.94,0,1.65,1.38,1.32);
 for(const k of sides){
  const tilt=k<0&&job==='reader'?.68:-k*.21;
  oval(g,silver,k*.79,5.95,-.16,.54,1.88,.53).rotation.z=tilt;
  oval(g,rose,k*.79,5.95,.24,.32,1.49,.24).rotation.z=tilt;
  gem(g,ink,k*.56,4.02,1.13,.18,.32,.22);
  rod(g,coat,v(k*1.02,2.5,.16),v(k*1.21,1.81,1.67),.33);
  oval(g,silver,k*1.21,1.81,1.67,.43,.43,.46);
 }
 gem(g,plum,0,3.68,1.34,.2,.15,.16);
 if(job==='pot'){
  drum(g,0xba6448,0,4.99,0,1.86,1.27,1.63,8,.79);
  drum(g,amber,0,4.92,0,1.92,.24,1.69);
 }else if(job==='reader'){
  const note=new Section();
  letter(note,0,2,1.87,2.93);
  faces(g,note);
 }else{
  drum(g,plum,0,1.12,1.78,1.26,1.02,1.25,8,1.12);
  for(const k of [-1,0,1])gem(g,k?rose:gold,k*.72,2.27,1.78,.64,k?.79:1.1);
 }
}

// Small streets grow from the terrain. Their scalloped shutters and lit
// clerestories are folded into the tapered masonry, without floating decals.
function street(kit,t,x,plots,roof){
 const {site,faces}=kit;
 const row=site(t,x),s=new Section();
 const garden=t<.23,descent=t>.68;
 row.name='Lantern houses';
 for(const [index,[u,z,w,h]] of plots.entries()){
  const floor=-row.position.y-11;
  const p=(j,r,y)=>[u+r*Math.sin(j*TAU/8),y,z+r*Math.cos(j*TAU/8)];
  const body=index%2?0x62517f:0x786395;
  for(let j=0;j<8;j++){
   const a=p(j,w,floor),b=p(j+1,w,floor),c=p(j+1,w,h),d=p(j,w,h);
   const at=(k,y,r=w)=>{
    const left=p(j,r,y),right=p(j+1,r,y);
    return [left[0]+k*(right[0]-left[0]),y,left[2]+k*(right[2]-left[2])];
   };
   // A lantern-shaped window cut into each bay. The lower half remains
   // dark on selected floors, like rooms being put to bed.
   const high=h*.81,low=h*.22;
   const m=at(.5,high,w+.89),l=at(.17,h*.62,w+.51),r=at(.83,h*.62,w+.51);
   const base=at(.5,low-1,w+.41);
   const left=at(.17,low,w+.51),right=at(.83,low,w+.51);
   s.face(body,a,b,right,left);s.face(body,a,left,l,d);s.face(body,b,c,r,right);
   s.face(iris,d,l,m);s.face(iris,m,r,c);s.face(body,d,m,c);
   const tint=[gold,0x47385f,amber,descent?gold:lilac,0x372e58][(j+3*index)%5];
   s.face(tint,l,m,r);
   const mid=at(.5,low+1,w+.79),peak=at(.5,h*.62,w+.85);
   s.face(silver,l,peak,r);
   s.face((j+index)%3?ink:tint,l,peak,mid,left);
   s.face((j+index)%4?0x392956:rose,r,peak,mid,right);
   s.face(silver,left,mid,right,base);
   // Each neighbourhood has a different silhouette. The nursery has
   // upturned eaves, stations have banded chimneys, ice houses are domed.
   const radius=garden?w*1.15:descent?w*.94:w*.66;
   const y=h+w*(garden?.17:descent?.36:.34);
   const e=p(j,radius,y),f=p(j+1,radius,y);
   s.face(garden?0xd290a4:roof,d,c,f,e);
   const ring=descent?.6:garden?.4:.66,height=h+w*(descent?.73:garden?.58:.69);
   const a1=p(j,ring*w,height),b1=p(j+1,ring*w,height);
   s.face(descent?silver:roof,e,f,b1,a1);
   s.face(index%2?iris:silver,a1,b1,[u,height+w*(descent?.2:.54),z]);
  }
  s.drum(gold,u,h-.44,z,w*1.048,w*1.048,.61,8);
  s.drum(ink,u,h-.14*w,z,w*1.02,w*1.02,w*.09,8);
  s.drum(index%2?rose:ice,u,h+w*(descent?.76:garden?.93:1.03),z,w*.23,0,w*(descent?.38:.58),6);
  if(!garden&&!descent)s.drum(amber,u,h+w*.45,z,w*.68,w*.68,w*.087,8);
 }
 faces(row,s);
}

function nursery(kit){
 const {terrace,drum,rod,lantern,block}=kit;
 const garden=terrace(.172,33,1,13,22);
 garden.name='Seed exchange';
 for(const side of sides){
  for(const z of [-11,0,11]){
   const x=side*7;
   drum(garden,slate,x,0,z,.81,11);
   rod(garden,silver,v(x,10.3,z),v(0,15,z),.48);
   if(side<0)lantern(garden,x,10.1,z,1.44);
  }
  const awning=block(garden,side<0?plum:iris,side*3.64,12.62,0,9.3,.68,28);
  awning.rotation.z=-side*.59;
  block(garden,gold,side*7.1,10.45,0,.95,.32,28);
 }
 block(garden,silver,0,15,0,1.25,1.1,29);
 courier(kit,garden,-3,5,-.85,plum,'pot');
 courier(kit,garden,-3,-4,-1.82,teal,'buds');
}

function gondola({actor},start,height,color,crossing){
 const car=new Section();
 const rise=crossing?3.4:0;
 car.block(ink,0,rise,0,2,2.12,crossing?5.5:2.3);
 for(const k of sides){
  if(crossing){
   car.block(gold,0,rise,k*1.82,2.35,1.25,1.3);
   car.beam(gold,[0,rise,k*1.82],[0,-3,k*5.6],.71);
   car.beam(iris,[0,rise-1,k*1.82],[0,-3,0],.47);
  }else car.beam(gold,[0,0,0],[0,-3,k*4.3],.84);
  car.block(color,k*3.3,-7.25,0,.9,7.6,13.6);
  for(const z of [-5,0,5])car.block(ice,k*3.7,-5.6,z,.36,2.76,3.4);
  // Only the outbound car has a passenger. Two ears break the silhouette
  // in the middle window above the letter slot.
  if(crossing){
   car.block(ink,k*3.84,-6.33,0,.24,1.34,1.94);
   for(const ear of sides){
    car.beam(ink,[k*3.9,-5.91,ear*.29],[k*3.9,-4.49,ear*.75],.45);
    car.block(gold,k*3.96,-6.15,ear*.43,.15,.23,.24);
   }
   // A cream envelope wraps the belly. Both broad sides face traffic.
   const p=(z,y,x=3.745)=>[k*x,y,z];
   const seal=p(0,-9.34,4.12);
   for(const end of sides){
    const rim=p(end*6.8,-7.31),base=p(end*6.8,-10.32);
    car.face(porcelain,rim,p(0,-7.31),seal);
    car.face(end<0?'#dc789b':'#ffae83',rim,seal,base);
    car.face('#ffddb7',seal,base,p(0,-10.32));
    car.face('#b4285a',p(0,-8.15,4.21),p(end*1.02,-9.09,4.13),p(0,-10.04,4.16),seal);
   }
  }else car.block(amber,k*3.69,-9,0,.3,.69,13.6);
  car.block(plum,0,-7,k*6.75,7.4,7.5,.44);
  letter(car,0,-7,k*6.96,6,k);
 }
 car.block(silver,0,-3,0,8.75,1.16,15.4);
 car.block(gold,0,-3.54,0,8.9,.38,15.55);
 car.block(ink,0,-10.72,0,7.98,1.45,14.36);
 if(crossing){
  // Fold the underside inward. The thin brass lip catches the light
  // just before the car goes out of sight overhead.
  const ring=(x,y,z)=>[[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]];
  car.hull(gold,ring(3.9,-11.22,7.1),ring(3.85,-11.59,7.05));
  car.hull(iris,ring(3.8,-11.57,6.97),ring(2.6,-12.55,5.38));
  car.block(ink,0,-12.57,0,5.32,.23,10.92);
  for(const k of sides)car.block(amber,0,-12.69,k*4.35,3.7,.12,.42);
 }else car.block(gold,0,-11.32,0,7.78,.48,14.22);
 const moving=actor(start,crossing?'Rose express':'Return post',0,height,0,car);
 // The pivot stays on the wire even with a longer suspension yoke.
 if(crossing){
  for(const mesh of moving.children)mesh.geometry.translate(0,-rise,0);
  moving.scale.set(1.08,1.18,1.44);
 }
 return moving;
}

// The car's hanger travels on the same straight segment as the cable.
// Each terminal has a flared stone shaft, a loading deck and a fixed sheave.
function line(kit,color,from,to=from){
 const {terrace,block,drum,rod,gem,hoop}=kit;
 // The express crosses one banked section. The local runs along the ridge.
 const crossing=from===to,height=crossing?37:20;
 const hubs=[];
 for(const [i,t] of [from,to].entries()){
  const side=crossing&&i===0?1:-1;
  const dock=terrace(t,side*(crossing?47:45),0,16);
  dock.name='Postal landing';
  block(dock,slate,side*5,height/2-.1,0,4,height,6);
  block(dock,iris,side*2.5,height,0,10,2.1,6.65).name='Cable bearing';
  block(dock,gold,side*2.5,height-.55,0,10.4,.46,6.9);
  if(crossing)for(const k of sides){
   rod(dock,silver,v(side*4,height-11,k*2.74),v(0,height,k*2.74),.79);
   block(dock,lilac,side*5,height/2,k*3,1,height-4,.24);
  }
  hoop(dock,gold,0,height+4,0,4,.56);
  rod(dock,silver,v(0,height),v(0,height+8),.42);
  gem(dock,rose,0,height+4,0,1.48,2.34);
  // A sheltered waiting room on the far edge of the platform.
  drum(dock,color,side*9.8,0,0,5,8);
  drum(dock,amber,side*9.8,6,0,5.12,1.26);
  drum(dock,iris,side*9.8,8,0,6.1,6.7,6.1,8,.15);
  courier(kit,dock,-side*7,2,-side*1.42,color,i?'buds':'reader');
  hubs.push(dock);
 }
 const [start,end]=hubs;
 const a=v(0,height),b=start.worldToLocal(end.localToWorld(a.clone()));
 rod(start,crossing?lilac:ink,a,b,.62).name='Mail cable';
 if(!crossing)rod(start,gold,v(0,height+.46),v(b.x,b.y+.46,b.z),.29);
 const moving=gondola(kit,start,height,color,crossing);
 moving.rotation.y=Math.atan2(b.x,b.z);
 if(!crossing)return t=>moving.position.lerpVectors(a,b,.5+.431*Math.sin(t*.36-.81));

 const centre=start.position.clone().lerp(end.position,.5);
 return (time,eye)=>{
  // Measure the approach in metres on either lap direction. Both Scenic
  // and Race supply a road position even when the director cuts away.
  // Coast to the far landing by the time the pilot passes underneath.
  // It glides back behind the pilot. No clock or latch to reset
  // when a tour jumps, the next lap starts or the driver stops.
  let u=.5;
  if(time&&eye){
   const t=Math.max(0,Math.min(1,(158-eye.distanceTo(centre))/138));
   u=.2+.6*t*t*(3-2*t);
  }else if(time)u+=.3*Math.sin(time*.44);
  moving.position.lerpVectors(a,b,u);
 };
}

function belfry(kit,side){
 const {terrace,drum,rod,block,actor,gem}=kit;
 const g=terrace(.531,side*33,0,14.5,13);
 g.name='Watch bell';
 for(const k of sides){
  drum(g,iris,k*11,0,0,2,25,2,8,.74);
  drum(g,gold,k*11,22,0,2.1,1);
  block(g,silver,k*11,24,0,4.4,2,4.4);
  rod(g,iris,v(k*11,25),v(0,33),1.2);
  rod(g,gold,v(k*11,25.7),v(0,33.7),.39);
 }
 block(g,ink,0,24,0,26,1.6,3.5);
 rod(g,silver,v(0,23,-3),v(0,23,3),.88);
 for(const k of sides)gem(g,gold,0,23,k*3,1.25,1.32,.78);
 gem(g,side<0?rose:ice,0,33,0,2.1,4.7);
 const chime=new Section();
 chime.beam(silver,[0,0,0],[0,-13.4,0],1.38);
 chime.drum(side<0?0xe07b42:0xa780c9,0,-11,0,5.4,3.4,9,12);
 chime.drum(0xb96952,0,-4,0,3.9,1.2,2.8,12);
 chime.drum(gold,0,-4.6,0,4.18,4.18,.49,12);
 chime.drum(0x5f3057,0,-11.4,0,6.67,5.32,2.1,12);
 chime.drum(gold,0,-11.17,0,6.72,6.43,.67,12);
 chime.drum(gold,0,-9.5,0,5.55,5.42,.71,12);
 chime.drum(amber,0,-14.9,0,1.37,2.02,2.18,8);
 // The watch cats have signed one bell. Set the pads into the casting.
 if(side<0)for(const k of sides){
  chime.drum(porcelain,0,-8.33,k*4.39,1.15,.79,1.48,6);
  for(const j of [-1,0,1])chime.drum(porcelain,j*1.13,-6.61-.36*Math.abs(j),k*4.1,.5,.42,.92,6);
 }
 const bell=actor(g,side<0?'Evening bell':'Answering bell',0,23,0,chime);
 if(side<0){
  courier(kit,g,0,6,.85,plum,'reader');
  courier(kit,g,0,-6,Math.PI-.85,teal,'buds');
 }
 return t=>{bell.rotation.z=.36*Math.sin(t*2.15+side*.69)};
}

// A mill of cut quartz powers the village lanterns. Its fixed axle
// pierces both faces, all the way back to the mill house.
function mill(kit,t,x,size){
 const {terrace,drum,rod,actor,gem}=kit;
 const house=terrace(t,x,0,18);
 house.name='Quartz mill';
 const g=kit.node(house,0,0,0);
 g.scale.setScalar(size);
 g.rotation.y=x<0?.68:Math.PI+.51;
 drum(g,slate,0,0,0,12,26,12,10,.58);
 drum(g,gold,0,14,0,9.5,.85,9.5,10);
 drum(g,iris,0,25,0,10,12,10,10,.06);
 gem(g,rose,0,37,0,1.83,3.42);
 rod(g,ink,v(0,22,0),v(0,22,15.4),1.64);
 const wheel=new Section();
 for(let i=0;i<7;i++){
  const a=i*TAU/7;
  const p=(r,d,z=0)=>[r*Math.cos(a)-d*Math.sin(a),r*Math.sin(a)+d*Math.cos(a),z];
  wheel.beam(silver,p(0,0),p(17,0),.64);
  const stem=p(3,0),tip=p(17,0),shoulder=p(11,5),heel=p(9,-1),fold=p(10,1.72,1.4);
  wheel.face(i===0?rose:ice,stem,heel,fold);
  wheel.face(i===0?amber:iris,heel,tip,fold);
  wheel.face(i===0?rose:lilac,tip,shoulder,fold);
  wheel.face(silver,shoulder,stem,fold);
 }
 const sails=actor(g,x<0?'First light':'Last light',0,22,13,wheel);
 gem(g,gold,0,22,15,3,3.5,2.73);
 return time=>{sails.rotation.z=(x<0?.29:-.25)*time};
}

export function post(kit){
 nursery(kit);
 street(kit,.161,-103,[[-12,38,21,39],[5,-6,17,62],[-24,-55,28,27]],plum);
 street(kit,.215,79,[[0,29,21,25],[7,-32,31,44],[46,10,18,63]],teal);
 const express=line(kit,0xb94263,.29);
 const local=line(kit,teal,.427,.504);
 street(kit,.255,-66,[[-8,47,21,30],[0,0,23,46]],teal);
 street(kit,.33,-82,[[0,14,23,42],[-30,-38,31,67],[-9,-96,24,34]],plum);
 street(kit,.389,65,[[3,26,21,29],[0,-24,24,55],[27,-79,32,35]],teal);
 street(kit,.452,-132,[[-2,-4,37,89],[0,-80,33,58],[-48,-46,22,76]],plum);
 street(kit,.508,72,[[1,19,25,29],[16,-42,31,64],[62,-14,17,47]],teal);
 const first=belfry(kit,-1),answer=belfry(kit,1);
 const dawn=mill(kit,.78,-38,1.21),dusk=mill(kit,.903,39,.98);
 street(kit,.734,-105,[[1,-14,25,48],[13,42,24,30]],teal);
 street(kit,.793,63,[[5,40,25,39],[0,-20,22,50],[29,-72,27,29]],plum);
 street(kit,.862,-66,[[0,47,24,29],[-9,-16,30,59],[8,-80,22,37]],teal);
 street(kit,.932,72,[[0,32,22,24],[-8,-27,27,41],[34,-73,27,31]],plum);
 const home=kit.terrace(.966,-28,1,10,12);
 home.name='Last letter';
 courier(kit,home,0,3,.88,teal,'reader');
 courier(kit,home,0,-4,2.13,plum,'buds');
 return (t,eye)=>{express(t,eye);local(t);first(t);answer(t);dawn(t);dusk(t)};
}

import {DynamicDrawUsage,Sphere} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {v} from './moon-forms.mjs';
import {carve,disc,limb,oval} from './doom-cast-forms.mjs';

const sides=[-1,1],ink=0x271b32,rock=0x513c56,copper=0xbd7258;
const ember='#ff9e72',rose='#ff759c',scarlet=0xe33248,wine=0x91203f;
const skin=0xffb690,hair=0x933543,gold=0xf4bd68,teal=0x3eaba0;

// A crescent of torn stone. All four sockets sit in the same rim and
// the two glowing sling loops give the detached shelf a readable underside.
function shelf(k,stage){
 const s=new Section();
 const rim=[[-22,6],[-19,10],[-10,12],[0,13],[10,12],[20,9],[24,2],
  [22,-7],[14,-13],[2,-15],[-11,-14],[-21,-10],[-24,-1]];
 const ring=(i,y,r)=>[rim[i][0]*r,y,rim[i][1]*r];
 for(let i=0;i<rim.length;i++){
  const j=(i+1)%rim.length;
  const a=ring(i,1,1),b=ring(j,1,1),c=ring(i,-.16,.985),d=ring(j,-.16,.985);
  const e=ring(i,-1.9-(i*7%5)*.39,.78),f=ring(j,-1.9-(j*7%5)*.39,.78);
  s.face(i%3?0x845868:0x755268,a,b,[0,1,0]);
  s.face(i%2?copper:rock,a,c,d,b);
  s.face(i%3?rock:ink,c,e,d);s.face(i%2?0x6e4c62:0x41304c,e,d,f);
  s.face(ink,e,f,[0,-3.55,0]);
  s.beam(i%3?ember:rose,ring(i,.41,1.003),ring(j,.41,1.003),.145);
  s.beam(0x946079,c,e,.28);
 }
 for(const d of sides){
  const a=[d*20.1,-1.24,5.8],b=[d*19.8,-1.29,-6.37],c=[d*21.4,-7,0];
  for(const point of [a,b]){
   oval(s,0x9a546e,...point,2.21,1.52,2.14);
   oval(s,rose,point[0],point[1]-.78,point[2],1.19,1.05,1.06);
   s.beam(ember,point,c,.21);
  }
  oval(s,'#ffdac2',...c,.49,.79,.49);
  for(let j=0;j<3;j++){
   const x=d*(16+j*2.87),z=(j%2?1:-1)*3.6;
   carve(s,[rock,0x754960],[[.97,2.7,3,z,x],[2.63+j,1.67,1.48,z,x],[3.42+j,.51,.38,z-.34,x+d*.76]],5);
  }
  for(let j=0;j<2;j++){
   const start=[d*18.6,-1.1,4-j*8],knee=[d*9.4,-3.12,5-j*10],end=[0,-3.79,5.2-j*10.4];
   s.beam(rose,start,knee,.24);s.beam(rose,knee,end,.24);
   s.beam(0xad6176,[d*16,-1.76,6-j*12],knee,.48);
  }
 }
 for(let i=0;i<12;i++){
  const a=TAU*i/12,b=TAU*(i+1)/12;
  const at=t=>[Math.cos(t)*6,-3.82,Math.sin(t)*5.2];
  s.beam(i%2?ember:rose,at(a),at(b),.21);
  s.beam(copper,at(a),[0,-3.48,0],.29);
 }
 k.faces(stage,s);
}

function vision(k,stage){
 // Head to the left, heels still on the rock. The cape drapes down from
 // the near shoulder over the broken edge of the ledge.
 const s=new Section(),base=new Section();
 const neck=[-4.77,4.84,9],chest=[-2.46,4.16,9],hips=[2.45,2.13,9];
 limb(s,0xb74056,[-5.92,5.34,9],chest,1,1.36);
 limb(s,teal,neck,chest,1.31,2.14,9);
 limb(s,0x3c807f,chest,hips,2.14,1.29,9);
 limb(s,0x652c45,[1.33,2.61,9],hips,1.56,1.31,8);
 for(const d of sides){
  const hip=[2.26,2.09,9+d*.66],knee=[6.49,1.48+d*.14,9+d*1.14],heel=[10.42,1.1,9+d*1.19];
  limb(base,teal,hip,knee,1.13,.81);
  limb(base,0x43334f,knee,heel,.83,.61);
  limb(base,0x743450,heel,[10.9,2.24,heel[2]],.73,.65);
  const shoulder=[-3.33,4.48,9+d*1.58],elbow=[-.75,2.52,9+d*2.26],hand=[2.61,1.83,9+d*2.11];
  oval(s,0x984159,...shoulder,1.06,1.06,1.03);
  limb(s,0x396c73,shoulder,elbow,.93,.69);
  limb(s,teal,elbow,hand,.71,.42);
  oval(s,0xba4d60,...hand,.85,.44,.47);
  s.beam(gold,[-4.11,5.23,9+d*1.41],[-2.5,6.15,9+d*.14],.26);
  s.beam(gold,[-2.5,6.15,9+d*.14],[1.34,3.85,9+d*.54],.19);
 }
 // Folds under Vision's head stay put as the last supporting hand dissolves.
 oval(base,0x986054,-6.12,.64,8.84,3.12,1.01,2.61,8);
 const fold=i=>{
  const x=-7.24+i*1.27,z=13.13-.1*Math.abs(x),depth=1.45+.67*Math.cos(i*.67);
  return [[x-.49,x< -3?1.37:.95,8.27],[x,.16,z],[x+.17,-depth,z+.4+.18*Math.sin(i+1)]];
 };
 for(let i=0;i<9;i++){
  const [a,b,c]=fold(i),[d,e,f]=fold(i+1);
  base.face(i%2?gold:0xc57953,a,b,e,d);
  base.face(i%2?0xe6a261:0xc98665,b,c,f,e);
  base.beam(ember,c,f,.09);
 }
 k.faces(k.node(stage,0,1,0),base);
 const body=k.actor(stage,'vision',0,1,0,s);
 const mask=new Section();
 carve(mask,[0x8c3253,0xd75d70,0xc7425b,0xa03752],[
  [-1.65,.86,.86,.27],[-.88,1.48,1.14,.25],[.54,1.61,1.38],[1.39,1.11,1.11],[1.64,.63,.61]
 ]);
 for(const d of sides){
  mask.beam(0x2a5960,[d*1.38,-.83,.47],[d*1.28,.98,.76],.42);
  mask.beam(gold,[0,1.06,1.29],[d*1.24,.58,.92],.14);
  mask.beam(ink,[d*.24,-.18,1.39],[d*1.01,-.08,1.21],.153);
 }
 mask.beam(ink,[-.47,-1,1.37],[.47,-1,1.37],.11);
 disc(mask,gold,0,.81,1.36,.41,.57,6);
 disc(mask,ink,0,.81,1.38,.31,.38,6);
 const head=k.actor(body,'Vision, resting',-6.17,5.34,9.09,mask);
 head.rotation.set(-.41,.09,1.23);
 return angle=>{
  const c=Math.cos(angle),q=Math.sin(angle);
  body.rotation.z=angle;
  body.position.set(hips[0]*(1-c)+hips[1]*q,1+hips[1]*(1-c)-hips[0]*q,0);
 };
}

// Knees on the stone, shoulder to elbow to cupped hand. Her forearms pass
// under Vision; the visible fingers hook back up around his temple and chest.
function wanda(k,stage){
 const group=k.node(stage,0,1,0,'Wanda before the Snap');
 const s=new Section();
 const hip=[-3.72,3.27,5.54];
 for(const d of sides){
  const knee=[-3.61+d*2.39,1.24,8.48];
  limb(s,ink,knee,[-3.61+d*2.45,1.04,2.6],1.2,1);
  limb(s,wine,knee,[hip[0]+1.3*d,hip[1],hip[2]],1.46,1.21);
  const x=-3.57+d*2.58;
  s.face(wine,[x,8.9,5.28],[x+d*.53,3.08,5.46],[x+d*2.37,.21,4.85],[x+d*3.67,.24,.97]);
  s.face(0x631c39,[x,8.9,5.28],[x+d*3.67,.24,.97],[-3.64,.23,.49],[-3.64,8.31,4.67]);
  s.beam(scarlet,[x,8.99,5.34],[x+d*3.65,.26,1.1],.32);
 }
 carve(s,[wine,ink,scarlet,scarlet],[
  [2.66,2.36,1.17,5.52,-3.76],[4.36,2.02,1.43,5.68,-3.76],
  [7.29,2.26,1.47,6.42,-3.59],[8.96,3.02,1.47,6.65,-3.57],[9.78,1.74,1.14,6.88,-3.51]
 ]);
 for(const d of sides){
  const x=-3.57+d*2.54;
  s.beam('#ff7380',[x,9.03,7.29],[-3.56+d*.37,6.29,8.11],.26);
  const left=d<0,shoulder=[x,8.79,6.77];
  const elbow=left?[-7.93,5.39,8.98]:[.61,5.51,9.73];
  const wrist=left?[-7.2,4.09,10.23]:[-1.19,4.46,11.53];
  oval(s,scarlet,...shoulder,1.21,1.19,1.18);
  limb(s,scarlet,shoulder,elbow,1.1,.89);
  limb(s,wine,elbow,wrist,.96,.64);
  const palm=left?[-6.52,4.75,10.59]:[-2.04,4.95,11.57];
  limb(s,skin,wrist,palm,.46,.48);
  for(let i=0;i<4;i++){
   const a=[palm[0]+.16*d,palm[1]+(i-1.5)*.18,palm[2]];
   const b=[palm[0]-.73*d,palm[1]+.54+(i-1.5)*.18,palm[2]-.29];
   limb(s,skin,a,b,.137,.1,4);
  }
 }
 s.drum(skin,-3.61,9.37,6.99,.92,.86,1.92,7);
 const body=k.actor(group,'Wanda cradles Vision',0,0,0,s);
 const f=new Section();
 carve(f,[0xf78f78,skin,skin],[
  [.07,.73,.85,.97],[1.12,1.62,1.44,.71],[2.46,1.82,1.6,.48],[3.31,1.46,1.17,.11]
 ],10);
 oval(f,hair,0,2.57,-.31,2.37,1.79,2.05,9);
 for(const d of sides){
  f.beam(0x501e3d,[d*.23,1.74,2.21],[d*.81,1.57,2.07],.126);
  f.beam(0x501e3d,[d*.81,1.57,2.07],[d*1.21,1.72,1.74],.122);
  f.beam(0x843844,[d*.23,2.38,2.13],[d*1.25,2.09,1.78],.103);
  f.beam(0xa63f42,[d*.47,.78,2.12],[0,.84,2.19],.097);
  for(let j=0;j<3;j++){
   const x=d*(1.54+j*.24),h=2.74-j*.38,z=.97-j*.68;
   carve(f,[0x702541,hair,j%2?wine:0xc24d43],[
    [-1.96-j*.64,.24,.23,z+.17,x+d*.57],[-.6,.69,.75,z,x+d*.31],
    [h,.79,.83,z,x],[3.58,.76,.84,z-.19,d*.99]
   ],5);
  }
  f.beam(0xdd5c48,[d*.3,3.85,1.16],[d*1.53,2.79,1.82],.41);
 }
 const head=k.actor(group,'The last look',-3.64,9.66,7.18,f);
 return {group,head,body};
}

// Each face starts at its own point on the sculpture. Separate it there,
// rotate and carry it downwind while the undisturbed faces stay in place.
// Store the source vertices once so seeking backward restores the embrace.
function ashes(mesh){
 const {geometry}=mesh,position=geometry.attributes.position;
 const color=geometry.attributes.color,palette=color.array.slice();
 const rest=position.array.slice(),index=geometry.index.array,fragments=[];
 let seed=861;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<index.length;){
  const off=index[i]*3,n=index[i+3]===index[i]?4:3;
  let x=0,y=0,z=0;
  for(let j=off;j<off+3*n;j+=3){x+=rest[j];y+=rest[j+1];z+=rest[j+2]}
  x/=n;y/=n;z/=n;
  const delay=.035+.35*random()+.4*Math.max(0,Math.min(1,(9-x+z)/23));
  fragments.push({off,n,x,y,z,delay,dx:12+19*random(),dy:2+7*random(),dz:11*(random()-.21),spin:random()*17-8,heat:random()**3});
  i+=n===4?6:3;
 }
 position.setUsage(DynamicDrawUsage);color.setUsage(DynamicDrawUsage);
 geometry.boundingSphere=new Sphere(v(0,8,7),43);
 let previous=0;
 return (t,ease)=>{
  if(t===previous)return;
  previous=t;
  if(!t){position.array.set(rest);color.array.set(palette)}
  else for(const {off,n,x,y,z,delay,dx,dy,dz,spin,heat} of fragments){
   const u=Math.max(0,t-delay),q=ease(u/.23);
   const tint=q*heat;
   const scale=(1-.84*q)*(1-ease((u-.26)/.58));
   const a=Math.cos(spin*u)*scale,b=Math.sin(spin*u)*scale;
   for(let j=off;j<off+3*n;j+=3){
    color.array[j]=palette[j]+tint;
    color.array[j+1]=palette[j+1]+tint*.37;
    color.array[j+2]=palette[j+2]+tint*.22;
    const rx=rest[j]-x,ry=rest[j+1]-y;
    position.array[j]=x+u*dx+rx*a-ry*b;
    position.array[j+1]=y+u*(dy+2.4*Math.sin(spin*u))+rx*b+ry*a;
    position.array[j+2]=z+u*dz+(rest[j+2]-z)*scale;
   }
  }
  position.needsUpdate=true;color.needsUpdate=true;
 };
}

export function suspendedSlab(k,base,m){
 const stage=k.node(base,0,0,0,'Suspended slab and unbroken underpass');
 stage.rotation.x=.13;
 shelf(k,stage);
 // Enlarge the two figures together around the supporting hip. Their
 // contact points and the level of the ledge remain invariant.
 const pair=k.node(stage,0,-.23,-1.61,'The vigil');
 pair.scale.setScalar(1.23);
 const settle=vision(k,pair);
 const {group,head,body}=wanda(k,pair);
 const dissolve=[...head.children,...body.children].map(ashes);
 return (p,smooth)=>{
  pair.visible=p>=.593&&p<.919;
  const u=Math.max(0,(p-(m.slab-.022))/.014);
  head.rotation.set(.11+.26*smooth((p-(m.slab-.046))/.026),-.4,.14);
  settle(.33*smooth((u-.68)/.33));
  group.visible=u<1.65;
  if(group.visible)for(const update of dissolve)update(u,smooth);
 };
}

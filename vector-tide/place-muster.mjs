// Before the big battle, story distance 1.22 to 1.329, in two places.
//
// The return (1.22 to 1.269): on the roofs of the compound a few people have waited for
// years. When the light comes, everybody else is simply there again, looks at both
// hands, and is held by somebody. Then the shadow falls, and they run.
//
// The muster (1.262 to 1.329): behind the mountain the Ferrylights come out of the hill
// with their lamps lit and march the way of the ride. There is soup for everyone. The
// column ends where the battle begins, so there are never two wars in one picture.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {armies,wardrobe} from './war-cast.mjs';
import {dress,ground,heading,lapTime,place,ramp,wear} from './place-kit.mjs';
import {barrel,bench,crate,ink,lanternBoat,linen,plank,post,steel,table,tent,terrace,turned,wood} from './place-props.mjs';
import {onWatch} from './place-keepers.mjs';
import {birds} from './place-beasts.mjs';
import {canary} from './place-wings.mjs';
import {lean} from './doom-restoration.mjs';

const {sin,cos,PI,atan2,max}=Math,U=2.6;
const up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1);

// --- the compound -------------------------------------------------------------------------------

export function theReturn(context){
 // From one cut of the Director to the next.
 const cut=1.22,ends=1.269,town=place(context,'The return',{from:cut,to:ends,seed:97}),{pen,air,course}=town;
 // The landing pad of the compound is level: x to the right, z towards the lens.
 const f=course.point(1.244,62,25),pad=new T.Matrix4().compose(f.p,new T.Quaternion().setFromAxisAngle(up,atan2(-f.forward.x,-f.forward.z)),one);
 const yard=atan2(-f.forward.x,-f.forward.z),on=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(pad),roof=12.32,gallery=8.32,porch=4.32,balconyZ=-9.1;
 pen.inside(pad,s=>{
  for(const d of [-1,1]){
   // A way up to each roof, a rail along its edge, and something to sit on.
   s.on(d*31,roof,-26,0,t=>{t.walls(0x7e93a4,0,0,0,4.4,4.6,4,0x5a6d80);t.pane('#ffd08a',0,1.9,2.02,1.9,3.7);t.block(0x1d3044,0,4.7,.2,5,.3,4.8)});
   for(let i=0;i<7;i++)s.stick(0x9db6c4,[d*(11.4+i*3.9),roof,-11.6],[d*(11.4+i*3.9),roof+2,-11.6],.12);
   s.beam(0x9db6c4,[d*11.4,roof+2,-11.6],[d*34.8,roof+2,-11.6],.14);
   s.block(0x5a6d80,d*16.4,roof+.5,-15.2,2.2,1,1.1);s.block(0x48607a,d*24,roof+.9,-24,4,1.8,3);turned(s,0x9db6c4,d*20,roof,-28,[[.9,0],[.9,2.6],[.2,3.2]],7);
   // Doors on the ground, and a light over each.
   for(const x of [15,29]){s.pane('#ffd08a',d*x,1.75,-11.82,2.5,3.5);s.block(0x9db6c4,d*x,3.7,-11.2,3.4,.24,1.4)}
   for(const [x,z] of [[36,2],[36,-6]])s.on(d*x,0,z,.2*d,t=>{crate(t,0,0,0,.9,0x6f8796,.1);crate(t,.2,.9,0,.6,0xc98a3c,.5)},U*.8);
  }
 });
 // Short cantilevers extend beyond the diagonal braces and the slab above.
 pen.inside(pad,s=>{
  for(const [x,y,w] of [[-25.3,gallery,6],[18.6,gallery,4],[-14.2,porch,4],[28.8,porch,4]]){
   const front=balconyZ+1.2,left=x-w/2,right=x+w/2;
   s.block(0x657b8c,x,y-.14,(front-11.3)/2,w,.28,front+11.3);
   for(const edge of [left,right])s.stick(0x9db6c4,[edge,y,front],[edge,y+1.4,front],.1);
   s.beam(0x9db6c4,[left,y+1.4,front],[right,y+1.4,front],.12);
  }
 });
 // Whoever is back is at the windows as well.
 const glass=town.actor('Back at the windows',s=>s.inside(pad,t=>{
  const r=rand(23);for(const d of [-1,1])for(const y of [0,4,8])for(let j=-2;j<=2;j++){
   if(r()<.42)continue;
   const x=d*23+4*j+(r()-.5)*1.6,b=y+.72,z=-11.84,arm=r()<.4;
   t.face('#17293d',[x-.52,b,z],[x+.52,b,z],[x+.36,b+1.3,z],[x-.36,b+1.3,z]);t.pane('#17293d',x,b+1.6,z,.46,.5);if(arm)t.face('#17293d',[x+.3,b+1,z],[x+.36,b+1.3,z],[x+.95,b+2.1,z],[x+.75,b+2.16,z]);
  }
 }));

 // --- everybody
 const R=roof,G=gallery,P=porch,H=PI/2,small=1.62;
 // Somebody who comes back at `p`: hands first, then the sky, then whoever waited.
 const back=(p,at,yaw,look,then,extra={})=>({when:[p,ends],on:pad,home:1.244,at,yaw,size:2.02,look,acts:[{p,do:'note'},...then],...extra});
 const shade=p=>({p,do:'lookUp'});
 const people=town.folk('Everybody who came back',[
  // They were here all the time. A thousandth of a lap is only a sixth of a second, so
  // whoever waited has two steps to go.
  {when:[cut,ends],on:pad,home:1.244,at:[-16.4,R+.12,-14.5],yaw:.2,size:2.02,look:0,acts:[{do:'sit'},{p:1.2364,do:'lookUp'},{p:1.2376,do:'dash',to:[[-17.6,R,-14.3]]},{p:1.2392,yaw:-H,do:'hug'},shade(1.2487),{p:1.2524,do:'flee',to:[[-29,R,-19]]},{p:1.2556,do:'cower'}]},
  {when:[cut,ends],on:pad,home:1.244,at:[17.4,R,-14.4],yaw:-.3,size:2.02,look:1,acts:[{do:'phone'},{p:1.2369,do:'lookUp'},{p:1.2381,do:'dash',to:[[18.7,R,-14.4]]},{p:1.2397,yaw:H,do:'hug'},shade(1.2491),{p:1.2528,do:'flee',to:[[29.6,R,-20]]},{p:1.2562,do:'cower'}]},
  {when:[cut,ends],on:pad,home:1.244,at:[-27,G,balconyZ],yaw:0,size:2.02,look:2,acts:[{do:'idle'},{p:1.2379,do:'dash',to:[[-25.8,G,balconyZ]]},{p:1.2396,do:'hug',yaw:H},shade(1.249),{p:1.2526,do:'cower'}]},
  {when:[cut,ends],on:pad,home:1.244,at:[-12.7,0,-7],yaw:.4,size:2.02,look:3,acts:[{do:'idle'},{p:1.2379,do:'dash',to:[[-11.4,0,-7]]},{p:1.2395,yaw:H,do:'hug'},shade(1.2488),{p:1.2522,do:'flee',to:[[-20,0,-4],[-31,0,2]]},{p:1.257,do:'cower'}]},
  // And here everybody else is.
  back(1.2366,[-20,R,-14.3],.3,4,[{p:1.238,do:'dash',to:[[-18.66,R,-14.3]]},{p:1.2396,yaw:H,do:'hug'},shade(1.2485),{p:1.2522,do:'flee',to:[[-30,R,-20.5]]},{p:1.2553,do:'cower'}]),
  back(1.2371,[21.1,R,-14.4],-.2,5,[{p:1.2385,do:'dash',to:[[19.76,R,-14.4]]},{p:1.2401,yaw:-H,do:'hug'},shade(1.249),{p:1.2526,do:'flee',to:[[31,R,-19]]},{p:1.2558,do:'cower'}]),
  back(1.237,[-23.5,G,balconyZ],0,6,[{p:1.2383,do:'dash',to:[[-24.74,G,balconyZ]]},{p:1.2399,yaw:-H,do:'hug'},shade(1.2492),{p:1.2524,do:'cower'}]),
  back(1.2369,[-9,0,-7],.2,7,[{p:1.2382,do:'dash',to:[[-10.34,0,-7]]},{p:1.2398,yaw:-H,do:'hug'},shade(1.2486),{p:1.252,do:'dash',to:[[-18,0,-6],[-30,0,-1]]},{p:1.2566,do:'cower'}]),
  back(1.2379,[-26,R,-16.4],.2,8,[{p:1.2394,do:'cheer'},shade(1.2489),{p:1.2505,do:'pointUp'},{p:1.253,do:'dash',to:[[-31.5,R,-21.8]]}]),
  back(1.2386,[-30.4,R,-14.4],.5,9,[{p:1.2402,do:'cheer'},shade(1.2493),{p:1.2531,do:'flee',to:[[-33.6,R,-21]]},{p:1.2552,do:'cower'}],{size:small}),
  back(1.2381,[13.2,R,-14.2],.1,10,[{p:1.2397,do:'cheer'},shade(1.2486),{p:1.2503,do:'pointUp'},{p:1.2522,do:'dash',to:[[26,R,-20.6]]},{p:1.2553,do:'cower'}]),
  back(1.2389,[27,R,-15.6],-.3,11,[{p:1.2406,do:'waveOff'},shade(1.2494),{p:1.2532,do:'dash',to:[[31.5,R,-21.8]]}]),
  back(1.2393,[31,R,-14],-.6,12,[{p:1.2408,do:'dance'},shade(1.2495),{p:1.2534,do:'flee',to:[[33.4,R,-21]]},{p:1.2556,do:'cower'}],{size:small}),
  back(1.2384,[-14.2,P,balconyZ],0,13,[{p:1.2402,do:'clap'},shade(1.2489),{p:1.2521,do:'cower'}]),back(1.239,[18.6,G,balconyZ],0,14,[{p:1.2405,do:'cheer'},shade(1.249),{p:1.2524,do:'cower'}]),back(1.2395,[28.8,P,balconyZ],-.2,15,[{p:1.241,do:'waveOff'},shade(1.2493),{p:1.2528,do:'cower'}]),
  // One falls on the way out. The other one turns back.
  back(1.2383,[10.4,0,-7],-H,16,[{p:1.2398,do:'hug'},shade(1.2487),{p:1.2524,do:'flee',to:[[13.4,0,-5.4]]},{p:1.2543,do:'getUp',u:0},{p:1.2572,do:'getUp',once:true},{p:1.2588,do:'dash',to:[[24,0,-3],[36,0,4]]}]),
  back(1.2387,[9.34,0,-7],H,17,[{p:1.2398,do:'hug'},shade(1.2488),{p:1.2522,do:'dash',to:[[20,0,-4]]},{p:1.255,do:'dash',to:[[14.8,0,-4.7]]},{p:1.2571,yaw:-1.1,do:'helpUp',once:true},{p:1.2588,do:'flee',to:[[24,0,-1.6],[36,0,6]]}]),
  // Two carry a third between the buildings.
  back(1.24,[2.6,0,-13],0,18,[{p:1.2412,do:'cheer'},shade(1.2491),{p:1.2523,do:'cradle',to:[[-8,0,-12.6],[-24,0,-8.6],[-38,0,-2]]}]),back(1.2403,[-1.6,0,-14],.2,19,[{p:1.2414,do:'waveOff'},shade(1.2492),{p:1.2524,do:'lug',to:[[-10,0,-14],[-24,0,-10],[-38,0,-4]]}])
 ],{size:2.02,wardrobe:dress(20,101,{0:[wear.coat],1:[wear.phone],5:[wear.apron],8:[wear.goggles],10:[wear.vest],13:[wear.apron],16:[wear.pack],18:[wear.child],19:[wear.bag]}),seed:29});

 // Nobody waited for this one. Somebody has to write down who is back.
 const keeper=onWatch(town,{when:[cut,ends],on:pad,home:1.244,at:[-12.5,R,-13.5],yaw:.25,size:2.15,acts:[{do:'note'},{p:1.2366,do:'lookUp'},{p:1.2402,do:'note'},{p:1.2478,do:'lookUp'},{p:1.2512,do:'salute',once:true},{p:1.2552,do:'note'}]});

 // The canary knows a gentle one when it sees him. It sits down on his shoulder, looks at
 // the lights in his hand, is up before the sound, and ends on the rail beside the keeper.
 const shoulder=[-2.6,12.1,.5],held=new T.Matrix4(),pose=new T.Euler(),off=1.2347,start=new T.Vector3(...shoulder).applyEuler(lean(off,pose)),perch=[-14.3,R+2.06,-11.6];
 const bird=town.folk('The canary at the compound',[
  {when:[cut,off],on:held,home:1.244,at:[4.6,29,-14],size:2.1,look:0,phase:0,tempo:1,acts:[{p:1.2195,do:'flap',to:[[1.2,25.4,-10],[-2,20.6,-5.6],[-3.6,15.4,-1.6],shoulder],speed:20,yaw:.9,then:'perch'}]},
  {when:[off,ends],on:pad,home:1.244,at:start.toArray(),size:2.1,look:0,phase:0,tempo:1,acts:[{p:off,do:'flap',to:[[-2.4,16.6,3],[2,22.4,-1.6],[-2,25,-8.6],[-9.6,20.8,-12.6],perch],speed:21,yaw:.5,then:'perch'},{p:1.2519,do:'flap',to:[[-19,18.6,-13],[-31,25,-20],[-60,38,-46]],speed:19}]}
 ],{shape:birds(),wardrobe:[canary]});
 // The stones shine on it, and on his cheek.
 const gleam=town.light('#ffe2a0',15);

 // --- air: gold where somebody comes back, then six strikes
 const gold=[1,.74,.34];
 for(const who of people.people){const p=who.when[0];if(p<1.23)continue;const at=on(...who.list[0].from.toArray());at.y+=1.8;air.flash(at,p,{size:3.4,last:1.2,life:1.1,rgb:gold});air.sparks(at,p,{n:7,speed:3.4,rgb:gold,size:.17,fall:-2.2,life:1.7,flash:0,up:.8})}
 for(const [x,z] of [[-23,-14],[23,-14],[0,-9]])for(let i=0;i<9;i++){const q=on(x+(i-4)*2.7,x?R+1:1,z-(i%3)*2);air.sparks(q,1.2365+.0011*i,{n:3,speed:2.4,rgb:gold,size:.2,fall:-1.6,life:3.4,flash:0,up:1})}
 const hits=[[-15,-11],[18,-10],[-7,-5],[10,1],[24,7],[-22,11]].map(([x,z],i)=>[x,z,1.255+.0021*i]);
 for(const [i,[x,z,p]] of hits.entries()){
  air.thud(on(x,.3,z),p,{size:2.4,n:11,rgb:[.5,.42,.48],chips:11});air.puff(on(x,2,z),p+.0004,{size:2.7,n:5,rgb:[.34,.27,.33],rise:2.6,life:4.2,dense:.62});air.sparks(on(x,2.4,z),p,{n:20,speed:21,size:.2,life:1.1,flash:0,up:.5});
  if(i<2){air.glass(on(x-2*i,6,-10.8),p+.0002,{n:54,wide:18,high:10,out:7,yaw:yard,size:.5,life:2.4});air.drift(on(x-9,roof,-11.4),on(x+9,roof,-11.4),{from:p,to:p+.007,n:9,size:1.4,go:[0,-3.4,0],rgb:[.55,.5,.56],life:1.7})}
  if(i!==1)air.smoke(on(x,1,z),{from:p+.001,to:1.275,size:2.6,n:6,rise:3.4,life:5,dense:.5});
 }
 air.fire(on(-15,.4,-10.4),{from:1.2556,to:1.275,size:1.3,smoke:false});air.fire(on(10,.4,1),{from:1.2619,to:1.275,size:1,smoke:false,n:4});
 // The engines push the dust off the pad before anything falls.
 air.drift(on(-30,.6,-7),on(30,.6,-7),{from:1.2478,to:1.272,n:20,size:1.7,go:[f.right.x*1.5-f.forward.x*7,.7,f.right.z*1.5-f.forward.z*7],rgb:[.52,.44,.52],dense:.36,life:2.6});
 const burst=['#ffb45a','#ff8a4a'].map(tone=>town.light(tone,46));
 town.close();
 const spots=hits.map(([x,z])=>on(x,5,z));
 return (t,p)=>{
  if(!town.set(p,t))return false;
  held.makeRotationFromEuler(lean(p,pose)).premultiply(pad);
  people(t,p);keeper(t,p);bird(t,p);
  const up=p<off?0:1;gleam.position.copy(bird.where(up,p).at);gleam.position.x+=2.4;gleam.position.y+=1;gleam.position.z+=5;gleam.position.applyMatrix4(up?pad:held);
  gleam.power=1.7*(1-ramp(p,1.2355,1.238));
  // They come with the great light, a moment before those on the roofs.
  glass.visible=p>1.2342;
  // Two lights take turns, so the yard glows from strike to strike and never flickers.
  for(const [j,lamp] of burst.entries()){
   let i=j;while(i+2<hits.length&&p>=hits[i+2][2])i+=2;
   const s=(p-hits[i][2])*lapTime;lamp.position.copy(spots[i]);lamp.power=s<0?0:2.1*ramp(s,0,.12)*Math.exp(-s*1.5);
  }
  return true;
 };
}

// --- the muster ----------------------------------------------------------------------------------

export function theMuster(context){
 const town=place(context,'The muster',{from:1.269,to:1.329,seed:103}),{pen,air,course}=town,floor=-.6;
 // Out of the hill, along its shelf, behind the mountain, and up to the shoulder of the road.
 const way=new T.CatmullRomCurve3([[1.2992,94.6,2.6],[1.3018,88.8,.7],[1.3052,82.6,-1.6],[1.3083,76.4,-3.8],[1.3099,66.5,-3.5],[1.3108,50,-2.1],[1.3117,34,-.9],[1.3131,25,-.6],[1.3165,22.5,-.6],[1.323,22,-.6],[1.3296,21.8,-.6]].map(q=>ground(course,...q)),false,'centripetal');
 const long=way.getLength(),steps=Math.round(long/4.4),marks=way.getSpacedPoints(steps),tones=[0x6b4a56,0x7a5762],half=3.3;
 const flank=marks.map((_,i)=>{const a=marks[max(0,i-1)],b=marks[Math.min(steps,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z);return [-(b.z-a.z)/l,(b.x-a.x)/l]});
 const beside=(i,w,h=0)=>{const q=marks[i],[x,z]=flank[i];return [q.x+x*w,q.y+h,q.z+z*w]};
 // The road of planks they walk on, as far as the camp.
 const camp=marks.findIndex(q=>q.distanceTo(ground(course,1.3131,25,-.6))<4.5);
 for(let i=0;i<camp;i++){
  pen.face(tones[i%2],beside(i,-half),beside(i+1,-half),beside(i+1,half),beside(i,half));
  for(const d of [-1,1])pen.face(0x3f2c40,beside(i,d*half,-1.1),beside(i+1,d*half,-1.1),beside(i+1,d*half),beside(i,d*half));
  if(i%4===1)for(const d of [-1,1]){pen.beam(wood,beside(i,d*(half-.3),i>17?-34:-6),beside(i,d*(half-.3),i%8===1?6.4:.2),.3);if(i%8===1)pen.drum('#ffd98c',...beside(i,d*(half-.3),6.4),.42,.52,.9,5)}
 }
 // The mouth of the tunnel, with the light of the hall behind it.
 pen.inside(new T.Matrix4().compose(marks[0],new T.Quaternion().setFromAxisAngle(up,atan2(marks[1].x-marks[0].x,marks[1].z-marks[0].z)),new T.Vector3(U,U,U)),s=>{
  const n=7,at=(i,r,z)=>{const a=PI*i/n;return [r*cos(a),r*sin(a)*1.25,z]};
  for(let i=0;i<n;i++){s.face(0x8a6470,at(i,1.9,.2),at(i+1,1.9,.2),at(i+1,2.7,.1),at(i,2.7,.1));s.face(0x5d4258,at(i,2.7,.1),at(i+1,2.7,.1),at(i+1,2.9,-2.4),at(i,2.9,-2.4));s.face(['#ffb45a','#ffb45a','#ff8f3f','#ff8f3f'],[0,0,.0],at(i,1.9,.0),at(i+1,1.9,.0))}
  // Fallen rocks lean against it, so that it grows out of the slope.
  for(const [x,z,r,h,turn] of [[3.5,-1.1,1.9,3.1,.4],[4.6,.3,1.3,1.5,1.2],[2.9,-2.9,2.1,4,2],[-3.4,-1.2,1.8,2.7,.9],[-2.6,-3,2.2,3.9,.2],[0,-3.3,2.4,4.5,1.5]])turned(s,[0x6f4358,0x8a566a,0x9c6276],x,-.8,z,[[r*1.15,0],[r,h*.45],[r*.55,h*.86],[0,h]],5,turn);
 });
 terrace(town,1.3124,1.3289,17.5,37,{h:floor,tones:[0x5a4058,0x654962,0x503850],edge:0x9a7486,joint:0x432e46,piers:36,deep:1.3});
 const right=(p,x,yaw,draw)=>town.at(p,x,floor,yaw,draw,U);
 right(1.3143,31.6,-.75,s=>{ // the kitchen
  s.block(0x9c5b38,0,.5,.3,3,1,.7);s.block(plank,0,1.04,.35,3.2,.08,.95);for(const [x,z] of [[-1.6,.6],[1.6,.6],[1.6,-1.2],[-1.6,-1.2]])s.beam(wood,[x,0,z],[x,2.7,z],.1);
  s.cloth([0xe2574f,linen,0xe2574f,linen,0xe2574f,linen],[-1.7,3.15,-1.3],[1.7,3.15,-1.3],[1.8,2.6,1.1],[-1.8,2.6,1.1],{down:2,loose:.22});
  for(const x of [-.8,.75]){turned(s,steel,x,.9,-.7,[[.5,0],[.62,.35],[.56,.72]],8);s.drum('#ff9a3c',x,.35,-.7,.42,.3,.5,6)}for(let i=0;i<5;i++)s.block('#ffe0a0',-1.2+.45*i,1.16,.5,.13,.15,.13);
  s.sign({w:3.3,h:.52,at:[0,3.36,-.1],plate:'#3a2036',rim:'#ffc06a',lines:[{text:'SOUP FOR EVERYONE',color:'#ffeec4',font:'round',size:.6}]});
 });
 const canvas=[[0xf4ead6,0x2f9d9c],[0xe9d6b8,0xc8605a],[0xdce8e4,0x2f7f8c]];
 for(const [i,[p,x]] of [[1.3164,32.6],[1.3183,33.4],[1.3204,32.8],[1.3225,33.6],[1.3246,32.8],[1.3268,33.4]].entries())right(p,x,-.7-.08*(i%2),s=>tent(s,{w:1.7,d:2,h:2.3,tone:canvas[i%3][0],stripe:canvas[i%3][1]}));
 // Sails on poles, as every harbour of theirs has them.
 for(const [p,x,h,i] of [[1.3129,29.6,5.2,0],[1.3155,28.4,4.6,1],[1.3194,29,5,2],[1.3236,28.6,4.8,0],[1.3282,28.8,5.2,1]])right(p,x,-.5,s=>{s.beam(wood,[0,0,0],[0,h,0],.11);s.beam(0xc98f3c,[-.1,h-.15,0],[1.5,h-.15,0],.07);s.cloth([[0xfff2d8,0x2f9d9c,0xfff2d8],[0xf0c05a,0xfff2d8,0xf0c05a],[0x2f9d9c,0xfff2d8,0x2f9d9c]][i],[0,h-.2,0],[1.45,h-.2,0],[1.3,h-2.1,.1],[.05,h-1.9,0],{down:2,loose:.8});s.drum('#ffe09a',0,h,0,.13,.17,.3,5)});
 right(1.3134,28,-.4,s=>{barrel(s,0,0,0);barrel(s,.7,0,.2,0x2f7f8c);crate(s,1.6,0,0,.7,plank,.3)});right(1.321,28.6,-.6,s=>{table(s,0,0,{cloth:0xffd9a0});bench(s,1.8,.2,-.3)});
 // In front of the mountain: a shelf of rock where a few of them have stopped and look up.
 const rim=[[1.2999,20.6],[1.2999,61],[1.2985,58],[1.2971,49],[1.2963,38],[1.2966,29],[1.2978,22.5],[1.299,20.6]],sill=-2.2;
 const edge=(h,shrink)=>rim.map(([p,x])=>town.point(1.2985+(p-1.2985)*shrink,40+(x-40)*shrink,h)),lip=edge(sill,1),low=edge(sill-7,.86),foot=edge(sill-46,.5);
 for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length;pen.face(i%2?0x6a4a62:0x614359,town.point(1.2985,40,sill),lip[i],lip[j]);pen.face([0x35253f,0x58405a,0x58405a,0x35253f],low[i],lip[i],lip[j],low[j]);pen.face([0x171226,0x35253f,0x35253f,0x171226],foot[i],low[i],low[j],foot[j])}
 town.at(1.2975,38.6,sill,0,s=>{s.drum(ink,0,0,0,.34,.46,.36,7);s.drum('#ff8f3a',0,.36,0,.34,.12,.18,5)},U);town.at(1.2979,51.6,sill,.4,s=>{crate(s,0,0,0,.6,plank,.2);post(s,.9,0,0,1.7,{glow:'#ffd98c'})},U);

 // --- the column: two abreast, one rank for every four metres and a half
 // The last of them are still in the tunnel, `deep` behind its light, and step out through it.
 const deep=2.4,into=marks[0].clone().sub(marks[1]).setLength(deep).toArray();
 const world=new T.Matrix4(),files=[-1.35,1.35].map(w=>[beside(0,w).map((v,k)=>v+into[k]),...marks.map((_,i)=>beside(i,w))]),pace=2.5,begin=1.262,gap=4.5,ranks=Math.floor((long-pace*(1.329-begin)*lapTime)/gap),r=rand(61);
 const march=[];
 for(let k=-5;k<ranks;k++)for(const [j,file] of files.entries()){
  const d=deep+k*gap+(j?.7:0),born=begin-Math.min(0,d)/pace/lapTime,lead=k%9===ranks%9&&!j;
  march.push({on:world,home:1.31,when:[born,1.329],at:file[0],size:3+.18*(r()-.5),phase:.12*r(),tempo:1,look:lead?12+k%4:k*2+j,acts:[{p:born,do:'march',to:file.slice(1),speed:pace,start:max(0,d)}]});
 }
 // More of them come over the hills, in the boats of the night ferry. Until the Director
 // turns to the mountain, two of the boats are close: one crosses over the road, one keeps
 // the rider company on the left. Somebody in each waves.
 const cut=1.276,leg=([a,b])=>{const u=ground(course,...a),v=ground(course,...b);return [u,v,atan2(v.x-u.x,v.z-u.z)]};
 const legs=[[[1.307,122,32],[1.319,66,25]],[[1.316,150,46],[1.328,88,34]],[[1.319,86,28],[1.333,34,19]],[[1.324,-58,24],[1.336,-36,17]],[[1.331,-92,38],[1.343,-58,30]],[[1.334,58,38],[1.348,22,28]]].map(leg);
 const close=new Map([[3,leg([[1.279,-13,13],[1.2799,-3,14]])],[4,leg([[1.2776,-25,4],[1.2794,-23,6]])]]),rider=ground(course,1.2695,0,5);
 const berths=legs.map(()=>new T.Matrix4());
 for(const [i,on] of berths.entries()){
  const q=close.get(i),wave=[{do:'cheer'}];if(q)wave.push({p:cut,do:'cheer',yaw:.5});
  march.push({needed:true,on,home:1.31,at:[0,.42,2.4],yaw:0,size:3,look:i*3,acts:[{do:'held'}]},{needed:true,on,home:1.31,at:[.2,.42,-2.6],yaw:q?atan2(rider.x-q[1].x,rider.z-q[1].z)-q[2]:.5,size:3,look:i*3+1,acts:wave});
 }
 const crew=wardrobe.poles.length,column=town.folk('Ferrylights on the march',march.map(who=>who.look>=0?{...who,look:who.look%crew}:who),{shape:armies().ferry.mid,wardrobe:wardrobe.poles,cast:false,seed:7});
 const vigil=town.folk('Ferrylights below the mountain',[[1.2985,26.4,'held',-.3],[1.2989,30.6,'stand',-.5],[1.2978,32.2,'stand',-.35],[1.2989,46.8,'stand',.1],[1.2981,48.4,'held',-.1],[1.299,54,'stand',.3]].map(([p,x,act,yaw],i)=>({at:[p,x,sill],yaw:PI-.5+yaw,size:3,look:i,acts:[{do:act}]})),{shape:armies().ferry.near,wardrobe:wardrobe.poles.slice(2,8),seed:3});
 const at=(p,x,h=floor)=>[p,x,h],small=2.05;
 const people=town.folk('Everybody at the camp',[
  {at:at(1.2978,45,sill),yaw:PI-.4,look:0,size:2.05,acts:[{do:'lampWalk',to:[at(1.2989,44.6,sill)],speed:1.1,p:1.272,then:'raise'}]},{at:at(1.2981,35,sill),yaw:PI-.4,look:1,acts:[{do:'salute'}]},
  {at:at(1.3143,30.2),yaw:-2.2,look:2,acts:[{do:'heave'}]},{at:at(1.314,26.9),yaw:1.1,look:3,acts:[{do:'toast'}]},{at:at(1.3148,27.2),yaw:1.5,look:4,acts:[{do:'waveOff'}]},{at:at(1.3158,26.8),yaw:1.4,look:5,size:small,acts:[{do:'cheer'}]},
  {at:at(1.3171,27.4),yaw:1.5,look:6,acts:[{do:'clap'}]},{at:at(1.3181,29.4),yaw:.4,look:7,acts:[{do:'hug'}]},{at:at(1.3181,30.7),yaw:-1.6,look:8,acts:[{do:'hug',yaw:-1.6}]},{at:at(1.3192,26.9),yaw:1.5,look:9,acts:[{do:'raise'}]},
  {at:at(1.3209,30),yaw:-.6,look:10,acts:[{do:'note'}]},{at:at(1.3222,27.2),yaw:1.4,look:11,acts:[{do:'waveOff'}]},{at:at(1.3243,28.6),yaw:.3,look:12,acts:[{do:'carryOn',to:[at(1.3218,30.4)],speed:1.4,p:1.27}]},{at:at(1.3255,27.2),yaw:1.5,look:13,acts:[{do:'cheer'}]}
 ],{wardrobe:dress(14,113,{0:[wear.lamp],2:[wear.apron],3:[wear.cup],4:[wear.apron],9:[wear.lamp],12:[wear.basket]}),seed:41});

 // --- air and light
 air.steam([1.3144,33.4,6],{from:1.262,to:1.33,size:1.2,n:6});air.steam([1.3139,31.6,6],{from:1.262,to:1.33,size:1.1,n:6});air.fire([1.2975,38.6,sill+1.1],{from:1.262,to:1.33,size:.62,smoke:false,n:4});
 air.motes([1.3125,1.328],[20,34],1,{from:1.262,to:1.33,n:26,rgb:[1,.74,.4],rise:1.4,size:.2});
 const lights=[['#ffb35a',52,1.3145,28,8,1.25],['#ff9a4a',34,1.2978,39.4,1.8,1],['#ffb868',52,1.3035,84,7,1.1]].map(([tone,reach,p,x,h,power])=>{const lamp=town.light(tone,reach);lamp.position.set(...town.point(p,x,h));return {lamp,power}});
 town.close();
 const boats=town.fleet('Boats of the night ferry',lanternBoat,legs.length,{tints:[0xffffff,0xffe0d0,0xffffff,0xffe8c0]});
 const m=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),turn=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3(U,U,U);
 return (t,p)=>{
  if(!town.set(p,t))return false;
  for(const [i,far] of legs.entries()){
   const near=p<cut?close.get(i):null,[a,b,yaw]=near??far;
   v.lerpVectors(a,b,near?(p-1.269)/(cut-1.269):(p-1.262)/.067);v.y+=.5*sin(t*.7+i*1.9);turn.set(.03*sin(t*.6+i),yaw+.05*sin(t*.3+i),.04*sin(t*.8+i*1.4));q.setFromEuler(turn);
   berths[i].compose(v,q,one);boats.set(i,m.compose(v,q,size));
  }
  column(t,p);vigil(t,p);people(t,p);
  const on=ramp(p,1.262,1.274);for(const {lamp,power} of lights)lamp.power=power*on;
  return true;
 };
}

// The little dial in the workshop becomes a machine big enough to drive through.
import {Section as Plain,TAU,sides,lampGlow,coats} from './city-geometry.mjs';
// A workshop of steel and brass (see coats() in city-geometry.mjs).
const Section=Plain.dressed(coats({steel:[0x5c718a,0xb3bcd0],brass:[0xd3934f],iron:[0x171e34]}));
import {signwriter} from './city-signs.mjs';
import {point,v} from './moon-forms.mjs';
import {hero} from './doom-characters.mjs';
import {disc} from './doom-cast-forms.mjs';
import {Switched,hall,wake} from './place-lights.mjs';
import {bind} from './place-bind.mjs';
import {ramp} from './route-doom.mjs';
import {rand} from './tracks.mjs';
import {noShadow} from './unmake.mjs';
import {batch} from './world.mjs';
import {DoubleSide,Mesh,PlaneGeometry,ShaderMaterial} from './three.mjs';

const ink=0x171e34,navy=0x2b3855,steel=0x5c718a,trim=0xb3bcd0,brass=0xd3934f;
const ice='#92f9ff',sun='#ffde8e',pearl='#fff5dd',indigo='#837ffc';
const spectrum=['#c473ff','#42afff','#ff464e','#ff9838','#ffe561','#4eff9f'];
const circle=(r,i,n,z=0)=>[Math.sin(TAU*i/n)*r,Math.cos(TAU*i/n)*r,z];

// The sheds of the yard, counted away from the rider. `bank` is the row that one sinks with.
export const sheds=sides.flatMap(side=>Array.from({length:10},(_,j)=>({side,j,p:.891+j*.0104,x:side*(54+9*(j%3)),h:13+(j*13)%23,bank:Math.min(2,Math.floor(j/3.5))})))
 .filter(({side,j})=>side<0||j<1||j>3);
export const sunk=(bank,p)=>ramp(p,.974+.004*bank,.992+.003*bank);
// One shed after the other goes to work. Then somebody pushes in the plug, and the light
// climbs up the gates, the nearest first.
export const working=({side,j})=>(j<7?.8797+.0047*j:.9293+.0032*(j-7))+(side>0?.0012:0);
export const contact=.9385,gates=[.9392,.9447,.9515,.9605];

// Printed ticks and escapement stripes, on the front of the dial.
// Keep the face width of each old extrusion without the buried sides.
function inlay(s,color,[x,y,z],[u,w],width){
 const half=width/(2*Math.hypot(x-u,y-w)),dx=(y-w)*half,dy=(u-x)*half;
 const h=z+width/2;
 s.face(color,[x-dx,y-dy,h],[x+dx,y+dy,h],[u+dx,w+dy,h],[u-dx,w-dy,h]);
}

// A swept ring comes without slopes. Where it stands still they are worked out later, with the
// ground. On a clock that turns nobody did that, and all its brass was black.
function ring(k,...how){k.hoop(...how).geometry.computeVertexNormals()}

function dial(k,parent,x,y,z,scale){
 const frame=k.node(parent,x,y,z,'Quantum clock');
 frame.scale.setScalar(scale);
 const face=new Section();
 disc(face,ink,0,0,-.06,4,4,32);
 for(let j=0;j<48;j++){
  const hour=j%4===0;
  inlay(face,hour?pearl:brass,circle(hour?3.06:3.37,j,48),circle(3.64,j,48),hour?.18:.078);
 }
 for(const i of [0,1,2,3,4,5]){
  const [u,w]=circle(4.42,i,6);
  disc(face,ink,u,w,.26,.67,.67,8);
  disc(face,spectrum[i],u,w,.32,.47,.47,8);
  disc(face,pearl,u-.105,w+.12,.35,.13,.13,6);
 }
 k.faces(frame,face);
 for(const [r,color,width] of [[4,brass,.36],[3.8,sun,.116],[4.5,steel,.16],[2.91,indigo,.079]]){
  ring(k,frame,color,0,0,-.14,r,width,40);
 }
 // The big copy stays folded flat against the crossbar until the
 // workshop mechanism awakens. Keep the whole dial under one placement.
 frame.userData.dynamic=true;
 const hands=[0,1].map(i=>{
  const s=new Section(),h=i?2.78:1.79;
  s.beam(i?ice:sun,[0,-.59,.12+i*.17],[0,h,.12+i*.17],i?.17:.29);
  if(i)disc(s,pearl,0,0,.46,.33,.33,12);
  return k.actor(frame,i?'Minute hand':'Hour hand',0,0,0,s);
 });
 const rotor=new Section();
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){
  const n=i*8+j;
  inlay(rotor,i%2?ice:pearl,circle(2.5,n,48,.05),circle(2.5,n+1,48,.05),.08+.021*j);
 }
 const crown=k.actor(frame,'Reversing escapement',0,0,0,rotor);
 return (u,awake=1)=>{
  frame.scale.set(scale,scale*(.035+.965*awake),scale);
  frame.visible=awake>0;
  // Viewed along -Z, positive rotation unwinds the clock.
  hands[0].rotation.z=-1+u*TAU/12;
  hands[1].rotation.z=2.37+u*TAU;
  crown.rotation.z=-u*2.34;
 };
}

function workshop(k,m){
 const site=k.site(m.scott,39,0),g=k.node(site,0,0,0,'Scott’s workshop');
 g.rotation.y=-.57;
 const deck=new Section(),depth=site.position.y+9;
 // Tie the standing area into a low service wharf. Amber edge markers
 // recede behind the return, leaving the hand clear of the lamps.
 deck.block(ink,21,-depth/2-3,-13,64,depth-6,52);
 deck.block(navy,21,-6,-13,65,1.23,53);
 for(let j=0;j<=9;j++){
  const x=-7+j*6.43;
  deck.block(steel,x,-3.8,-20,.67,3.4,.7);
  deck.block(sun,x,-2.06,-20,.77,.47,.84);
 }
 deck.block(steel,21.84,-3,-20,58.17,.54,.35);
 deck.drum(ink,0,-depth,0,15,16,depth-2,12);
 deck.drum(navy,0,-3,0,16,19.2,2,12);
 deck.drum(sun,0,-1,0,19.2,19.2,.31,12);
 deck.drum(steel,0,-.69,0,19.2,19,.69,12);
 for(let i=-2;i<=2;i++){
  const x=i*5.4;
  deck.block(ink,x,1.42,-11,5.3,2.84,2.1);
  deck.block(brass,x,2.64,-11,5.3,.49,2.31);
  deck.block(sun,x,2.06,-9.91,3.46,.16,.15);
 }
 // The outer light standard stands on the lower wharf, leaving a clean
 // patch of dawn behind the waving hand in either aspect.
 deck.block(navy,23.5,-2.8,-9,4.8,5.6,3.3);
 deck.block(brass,23.5,-.16,-9,4.95,.35,3.4);
 for(const side of sides){
  for(const i of [-1,1]){
   const x=side>0?23.5+i:-16+i,z=side>0?-9:-3.1;
   deck.beam(steel,[x,0,z],[x,18,z],.6);
   deck.beam(trim,[x,18,z],[x-side*2.2,19.9,z],.58);
   deck.beam(ink,[x-side*2.1,19.9,z],[x-side*3.55,19.9,z],.62);
   deck.beam(sun,[x-side*2.1,19.55,z],[x-side*3.55,19.55,z],.25);
  }
 }
 k.faces(g,deck);
 // The hand-built experiment repeats the six sockets from the glove.
 // Each key has a path from the table to its place on the large dial.
 const bench=new Section();
 bench.drum(ink,-5,0,2,9.1,8.4,1.2,20);
 bench.drum(brass,-5,1.2,2,8.4,8.4,.4,20);
 bench.drum(steel,-5,1.6,2,8.42,5.7,1.8,20);
 bench.drum(ice,-5,3.4,2,5.7,5.68,.48,20);
 bench.drum(navy,-5,3.88,2,5.6,4.2,1.2,20);
 for(const side of sides){
  const a=[-5+side*7.6,1.52,1.6],b=[-5+side*7.6,11.7,1.6];
  bench.beam(navy,a,b,1.46);
  bench.beam(brass,[-5+side*7.6,2.33,2.38],[-5+side*7.6,10.2,2.38],.49);
  bench.beam(steel,b,[-5,11.7,1.6],1.3);
  bench.beam(ice,b,[-5+side*5.4,11.7,1.6],.41);
 }
 for(let i=0;i<6;i++){
  const a=TAU*(i-2.5)/16;
  const x=-5+7.83*Math.sin(a),z=2+7.83*Math.cos(a);
  bench.drum(ink,x,1.26,z,.91,.84,.96,8);
  bench.drum(spectrum[i],x,2.22,z,.73,.63,.64,8);
 }
 k.faces(g,bench);
 const clock=dial(k,g,-5,11.7,3.46,1.46);
 const scott=k.node(g,8.55,0,-3.8,'The return');
 scott.userData.dynamic=true;
 const figure=hero(k,scott,'scott',.96);
 k.oval(scott,navy,0,.024,.45,3.6,.055,1.92);
 // The clock picks up the amber work lamps as it wakes.
 lampGlow(g,[[-5,3.6,7.8,ice],[-12.6,11.7,2,sun],[20.5,19.46,-9,sun],[-13,19.46,-3.1,sun]],9);
 return (p,motion)=>{
  const step=ramp(p,.895,.913);
  scott.visible=p>.863;
  scott.position.set(7.55+step*1.46,0,-3.8+step*8.7);
  scott.rotation.y=-1.09+.92*step;
  figure.userData.greet(step,p,motion);
  clock(3.6*ramp(p,.903,.929),ramp(p,.892,.902));
 };
}

// A clear temporal membrane lives on the same road-crossing plane as the
// machine frame. Alpha stays low near the driving line: the road on the
// other side remains a real view, not a texture or a full-screen cut.
function membrane(station){
 const uniforms={wake:{value:0},clock:{value:0},motion:{value:0}};
 const skin=new Mesh(new PlaneGeometry(84,75),new ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,side:DoubleSide,
  vertexShader:`
   varying vec2 aperture;
   void main(){aperture=position.xy+vec2(0.,37.5);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`
   varying vec2 aperture;
   uniform float wake,clock,motion;
   void main(){
    vec2 p=aperture;
    float span=length(vec2(p.x,max(0.,p.y-31.)));
    if(span>41. || p.y<.2)discard;
    float radius=length((p-vec2(0.,31.))*vec2(1.,.85));
    float edge=smoothstep(30.,41.,span);
    float pulse=sin(radius*.53+sin(p.x*.16+p.y*.23)*1.17-clock*4.);
    float folds=smoothstep(.32,.98,pulse);
    float cross=sin(p.x*.25-p.y*.37+clock*1.9+sin(p.y*.35)*2.1);
    float gleam=smoothstep(.6,1.,cross)*folds;
    float ripples=mix(.27,folds,motion);
    float belt=smoothstep(33.,39.,span)*(1.-smoothstep(40.,41.,span));
    float opacity=(.19+.095*ripples+.105*gleam*motion+edge*.15+belt*.08)*wake;
    vec3 cool=vec3(.12,.62,.96), hot=vec3(.88,.83,1.);
    gl_FragColor=vec4(mix(cool,hot,edge*.58+ripples*.17+gleam*.24),opacity);
   }
  `
 }));
 skin.name='See-through quantum membrane';
 skin.userData.opticalOnly=true;
 skin.raycast=()=>{};
 skin.position.set(0,37.5,.27);
 // Submit once during the invitation at alpha zero, not at the 4x crossing.
 station.add(skin);
 let warm=false;
 return (t,p)=>{
  uniforms.wake.value=ramp(p,.933,.976);
  uniforms.clock.value=t;
  uniforms.motion.value=t?1:0;
  skin.visible=!warm||uniforms.wake.value>0;
  skin.frustumCulled=warm;
  warm=true;
 };
}

// From the dark hangars to the end of the road, the same machine opens
// from small prototype to giant arch. Each successive hoop has its own
// grounded pedestal, concentric hub, and six keyed, faceted sockets.
function gateway(k,{group,course},m){
 const station=k.site(m.end,0,0,true);
 station.name='Time heist';
 const ticks=dial(k,station,0,31,0,3.6),skin=membrane(station);
 const wheels=[],tubes=new Switched();
 for(const [i,p] of [.958,.968,m.end,.993].entries()){
  const g=k.site(p,0,0,true),r=i===2?42:31,h=i===2?31:19;
  const frame=course.point(p),s=new Section();
  for(const side of sides){
   const x=r*side;
   const foot=point(frame,x,-1);
   k.drum(group,navy,foot.x,-12,foot.z,5.4,foot.y+12.6,5.4,8,.72,true);
   s.drum(steel,x,-2,0,3.8,2.8,h+2,8);
   s.drum(brass,x,h-5,0,3.61,3.81,4.9);
   s.drum(ice,x,h-4.2,0,3.79,3.84,.54);
   s.drum(navy,x,h-.6,0,4.3,3.5,3.5);
   s.beam(trim,[x,-.5,0],[x,h*.72,0],2);
   if(i===2)s.beam(brass,[x,h,-2.2],[0,h,-2.2],2.7);
  }
  if(i===2)s.block(steel,0,h,-1.25,2,2,2.6);
  k.faces(g,s);
  const arc=Array.from({length:33},(_,j)=>v(Math.cos(j*Math.PI/32)*r,h+Math.sin(j*Math.PI/32)*r));
  k.rail(g,navy,arc,2.43,v(0,0,1),8);
  // Dark until there is current. Then it runs up from both feet and meets at the crown.
  const on=gates[i],climb=(j,n)=>on+.0042*(1-Math.abs(2*j/n-1));
  g.updateMatrix();tubes.frame=g.matrix;
  tubes.tube(sun,arc.map(p=>[p.x,p.y,2.4]),.4,j=>climb(j,32));
  tubes.tube(ice,arc.map(p=>[.93*p.x,h+(p.y-h)*.93,1.56]),.28,j=>climb(j,32)+.0002);
  const rail=new Section();
  for(let j=0;j<=30;j++){
   const q=j*Math.PI/30,point=(r,z,y=0)=>[r*Math.cos(q),y+r*Math.sin(q),z];
   if(j%5)rail.beam(trim,point(r-2.5,1.3),point(r+1.1,2.94),.53);
   else{tubes.turn=()=>climb(j,30)+.0003;tubes.beam(sun,point(r-2.5,1.3,h),point(r+4.6,2.94,h),1.34)}
  }
  k.faces(k.node(g,0,h,0),rail);
  const needles=new Section();
  for(let j=0;j<6;j++){
   const a=-Math.PI*j/3,x=Math.sin(a)*r,y=Math.cos(a)*r;
   disc(needles,brass,x,y,0,2.02,2.02,8);
   disc(needles,spectrum[j],x,y,.2,1.42,1.42,8);
   disc(needles,pearl,x-.43,y+.27,.25,.48,.42,6);
  }
  // A full machine wheel runs through the foundations, clear of the lane.
  const wheel=k.actor(g,'Stone carousel',0,h,3.5,needles);
  ring(k,wheel,brass,0,0,-.12,r,.37,48);
  wheels.push(wheel);
 }
 tubes.mesh(group,'Lights of the four gates');
 return (t,p)=>{
  skin(t,p);
  const u=ramp(p,.916,1);
  ticks(3.71*u,ramp(p,.912,.925));
  for(const [i,wheel] of wheels.entries()){
   wheel.visible=p>.863;
   wheel.rotation.z=u*(1.5+i*.33);
  }
 };
}

function yard(k,{group,scene}){
 const banks=Array.from({length:3},(_,i)=>k.node(group,0,0,0,'Sinking workshop skyline · '+(i+1)));
 const windows=banks.map(()=>new Switched()),words=banks.map((bank,i)=>signwriter(bank,{name:'Signs of the yard · '+(i+1),sheet:512})),lot=rand(1207);
 for(const shed of sheds){
  const {side,j,p,x:beside,h,bank}=shed,g=k.site(p,beside,-4),s=new Section(),lights=windows[bank],on=working(shed);
  banks[bank].add(g);
  g.updateMatrix();lights.frame=g.matrix;
  const base=g.position.y+12;
  const roof=j<4?steel:trim,seed=1+j*2+(side>0?1:0);
  s.block(navy,0,(h-base)*.5,0,40,h+base,44.8);
  for(let z=-18;z<=18;z+=9){
   const x=-side*20,tall=h*.12;
   // Flush glazing on solid walls. Keep the same outward planes and
   // raised mullions without enclosing each pane in its own box.
   const pane=(u,y,a,b)=>[[u,y-a,z-b],[u,y-a,z+b],[u,y+a,z+b],[u,y+a,z-b]];
   s.face(ink,...pane(x-side*.22,h*.47,h*.385,3.8));
   // One in ten has gone up to the roof with everybody else and left it dark.
   lights.pane(lot()<.3?'#ffcf7c':sun,pane(x-side*.405,h*.72,h*.06,3.18),{at:lot()<.1?9:on+.0004*(18-z)/9,low:Math.max(.8,5.3-tall),who:seed+z*.013+.3});
   s.block(steel,x-side*.54,h*.5,z-4,.96,h,1.21);
   s.block(brass,x-side*.67,h-1,z-4,1.67,1.31,1.56);
  }
  for(let i=-1;i<=1;i++){
   const z=i*15;
   s.hull(roof,[[-21,h-.12,z-7.5],[21,h-.12,z-7.5],[21,h-.12,z+7.5],[-21,h-.12,z+7.5]],
    [[-21,h+.23,z-7.5],[21,h+.23,z-7.5],[21,h+6.7,z+7.5],[-21,h+6.7,z+7.5]]);
   const window=z+7.725;
   lights.pane(sun,[[-18.5,h+1.35,window],[18.5,h+1.35,window],[18.5,h+5.75,window],[-18.5,h+5.75,window]],{at:on+.0003+.0007*(1-i),low:.9,who:seed+i*.21+.5});
   for(const x of [-13,-5,5,13])s.block(steel,x,h+3.45,z+7.83,1.13,5,.62);
  }
  // Those whose end the rider can see have their doors open. The big wheel is in there.
  if(j%3===0||side>0&&j===4){
   const x=-side*8.4,w=14.6,high=Math.min(9.6,h-5.6),sill=4.4;
   lights.pane('#ffc978',[[x-w/2,sill,22.48],[x+w/2,sill,22.48],[x+w/2,sill+high,22.48],[x-w/2,sill+high,22.48]],{at:on-.0005,low:0,who:hall+seed+.4});
   s.block(steel,x,sill+high+.45,22.9,w+2,.9,1.3);
   for(const d of [-1,1])s.block(steel,x+d*(w/2+.45),sill+high/2,22.9,.9,high,1.3);
   s.block(trim,x,sill-.5,24.9,w+5.4,1,5);s.block(ink,x,sill-1.6,24.4,w+2,1.3,3.6);
   s.beam(brass,[x-w/2-2.4,sill+2.7,27.1],[x+w/2+2.4,sill+2.7,27.1],.26);for(let i=0;i<=4;i++)s.beam(brass,[x+(i/4-.5)*(w+4.8),sill,27.1],[x+(i/4-.5)*(w+4.8),sill+2.7,27.1],.24);
  }
  // Where it all began: the first of them has had its side door open since the evening.
  if(side<0&&!j){
   lights.pane('#ffc978',[[20.47,3.45,-3.3],[20.47,3.45,4.3],[20.47,8.05,4.3],[20.47,8.05,-3.3]],{at:.8,low:0,who:4.4});
   s.block(brass,20.7,8.3,.5,.9,.5,8.6);
  }
  const text=side<0?{3:[['NIGHT SHIFT',.5],['BRING A LAMP',.3]],6:[['LOOSE ENDS',.44],['TIED WHILE YOU WAIT',.26]]}[j]:{6:[['SPARE TIME',.44],['COLLECTION POINT',.28]]}[j];
  if(text)words[bank].add({w:20,h:6.4,at:[-side*9.6,h-(j===3?6.2:3.7),22.7],frame:g.matrix,px:16,plate:'#141c33',rim:'#d3934f',lines:text.map(([text,size],i)=>({text,size,font:'round',color:i?'#92f9ff':'#ffe9b8'}))});
  k.faces(g,s);
 }
 // Batch each skyline band while still at ground level; all the
 // existing buildings then sink together without a per-building draw.
 for(const [i,bank] of banks.entries()){
  if(scene)batch(bank);
  windows[i].mesh(bank,'Windows of the yard · '+(i+1));words[i].finish();
  // The boards lie flat on a wall. Their shadow would be one more shader, built in mid-ride.
  const board=bank.getObjectByName('Signs of the yard · '+(i+1));if(board)board.customDepthMaterial=noShadow;
  bank.userData.dynamic=true;
 }
 return p=>{
  for(const [i,bank] of banks.entries()){
   const down=sunk(i,p);
   bank.position.y=-185*down;
   bank.visible=down<1;
  }
 };
}
export function returnHome(k,context,m){
 const {scene,group}=context,first=group.children.length;
 const skyline=yard(k,context);
 const start=workshop(k,m),finish=gateway(k,context,m);
 // Three rows of sheds that sink, two clocks, four carousels and Scott, in one draw each for
 // their paint and their lights.
 if(scene)bind(scene,group,{of:group.children.slice(first),name:'The way home · one body'});
 return (t,p)=>{wake(p,t);start(p,t!==0);skyline(p);finish(t,p)};
}

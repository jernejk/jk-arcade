// The night whirls, story distance .80 to .89, over the quiet city. Somebody has carried a
// table out into the street. Whoever misses somebody takes a paper windmill from it, lights
// the lamp underneath and lets go. The warm air turns it and carries it up, and all of
// them drift the same way, to where the moon is going to be.
//
// The ones in the sky go by the clock. The six that are still in somebody's hand go when the
// rider comes past.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {dress,lapTime,place,ramp,wear} from './place-kit.mjs';
import {bearing} from './place-road.mjs';
import {plank,wood} from './place-props.mjs';

const {sin,cos,exp,max,min,PI}=Math,U=2.6,floor=-.6;
// Seconds in the sky, and metres a second: up and along.
const life=44,climb=2.2,drift=1.25;

// One metre from the hub to a tip, seen from below by the light of the lamp: bright at the
// hub, and every petal with a fold.
function petals(s){
 for(let i=0;i<4;i++){
  const a=i*TAU/4,at=(r,b,y)=>[r*cos(a+b),y,r*sin(a+b)];
  s.face(['#ffffff','#e6e0d8','#cfc6bc'],[0,.04,0],at(.62,0,-.05),at(1,.7,.24));
  s.face(['#ffffff','#cfc6bc','#8f8680'],[0,.05,0],at(1,.7,.24),at(.6,1.22,.2));
 }
}
// The lamp is the same warm one under all of them.
function lantern(s){
 const ring=(r,y)=>[0,1,2,3,4].map(i=>[r*cos(i*TAU/5),y,r*sin(i*TAU/5)]),top=ring(.2,-.12),waist=ring(.4,-.42),low=ring(.24,-.94);
 for(let i=0;i<5;i++){const j=(i+1)%5;s.face(['#ff9d4d','#ff9d4d','#ffd28a','#ffd28a'],top[i],top[j],waist[j],waist[i]);s.face(['#ffd28a','#ffd28a','#fff8e4','#fff8e4'],waist[i],waist[j],low[j],low[i])}
}

export function nightWhirls(context){
 const town=place(context,'Night whirls',{from:.7825,to:.915,seed:37,sheet:512}),{course}=town;
 const table=[.8453,-24.2,.55];
 town.at(table[0],table[1],floor,table[2],s=>{
  s.ledge(plank,0,.78,0,3.2,.08,.84);for(const d of [-1,1]){s.ledge(wood,d*1.32,.37,0,.12,.74,.7);s.stick(wood,[d*1.3,0,-.95],[d*1.3,3.5,-.95],.1)}
  s.sign({w:2.7,h:.66,at:[0,3.16,-.88],px:70,plate:'#f6dcae',lines:[{text:'LIGHT ONE',color:'#3a3050',font:'round',size:.7}]});
 },U);
 const lamp=town.light('#ffcf8a',34);lamp.position.set(...town.point(.8451,-22,4));

 // Who lets go, and at what story distance the rider sees it.
 const hands=[[0,.8285],[1,.8325],[2,.8192],[3,.8372],[4,.8665],[5,.8695]];
 const raising=(at,yaw,look,p,then)=>({at,yaw,look,acts:[{do:'raise'},{p,do:then}]});
 const people=town.folk('People who light a whirl',[{when:[.78,.89],looks:dress(11,83,{6:[wear.apron],8:[wear.child]}),people:[
  raising([.8458,-19.9,floor],1.1,0,hands[0][1],'waveOff'),raising([.8465,-20.7,floor],1.5,1,hands[1][1],'lookUp'),
  raising([.8316,-22.3,floor],1,2,hands[2][1],'waveOff'),raising([.8474,22.2,floor],-1.1,3,hands[3][1],'lookUp'),
  raising([.8768,-20.9,floor],1.2,4,hands[4][1],'waveOff'),raising([.8789,20.8,floor],-1.1,5,hands[5][1],'lookUp'),
  // Whoever lights them has done so all evening. The others have come along so that nobody has to
  // do this alone.
  {at:[.84562,-25.3,floor],yaw:.55,look:6,acts:[{do:'paint'}]},{at:[.8464,-22.6,floor],yaw:1.45,look:7,acts:[{do:'hug'}]},{at:[.8439,-19.6,floor],yaw:PI-.3,look:8,acts:[{do:'carryOn',to:[[.8449,-19.8,floor]],speed:1.5,p:.829,then:'lookUp'}]},
  {at:[.8478,23.7,floor],yaw:-1.5,look:9,acts:[{do:'hug'}]},{at:[.8449,-19.1,floor],yaw:1.9,size:2.1,look:10,acts:[{do:'pointUp'}]}
 ]}],{seed:41});

 // Where they rise from, and how many of them are in the air. Most come up from behind the board,
 // so that it can be read.
 const r=rand(71),up=new T.Vector3(0,1,0),wind=new T.Vector3(...bearing(course,.8786,.139,0,-.99)),aside=new T.Vector3().crossVectors(wind,up);
 const sky=[[.8467,-26.4,30],[.8316,-22.4,12],[.8476,24,8],[.8557,-22,16],[.8768,-21,8]].flatMap(([p,x,n],k)=>Array.from({length:n},(_,i)=>({from:new T.Vector3(...town.point(p,x,floor)),
  k,phase:(i+.95*r())/n,turn:r()*TAU,way:i%2?1:-1,size:1.5+.55*r(),pace:.86+.28*r(),off:2*r()-1,deep:2*r()-1})));
 const count=sky.length+hands.length+4,paper=town.fleet('Night whirls',petals,count,{tints:[0xffc46a,0xff6f7e,0x59d3dd,0xffe9c4,0xff8f5a,0xf58ac8]}),lamps=town.fleet('Lamps of the night whirls',lantern,count);
 town.close();

 const at=new T.Vector3(),turned=new T.Quaternion(),lean=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3(),m=new T.Matrix4();
 // How far the petals have unfolded is up to `open`.
 const set=(i,spin,rock,t,big,open=1)=>{
  lean.set(rock*sin(t*.71+i*1.9),spin,rock*cos(t*.57+i*2.3));turned.setFromEuler(lean);
  lamps.set(i,m.compose(at,turned,size.setScalar(big*(1+.04*sin(t*6.1+i*1.7)))));paper.set(i,m.compose(at,turned,size.set(big*open,big,big*open)));
 };
 // Those that wait on the table turn a little in the wind already.
 const waiting=[0,1,2,3].map(i=>{const a=(-1.23+.82*i)*U,[p,x,yaw]=table;return new T.Vector3(...town.point(p+a*sin(yaw)/course.length,x+a*cos(yaw),floor+.82*U+.94))});
 return (t,p)=>{
  if(!town.set(p,t))return false;
  people(t,p);lamp.power=.9*ramp(p,.8,.82)*(1-ramp(p,.8475,.856));
  // Too far away to tell from a star when the place opens, so they come up like stars.
  const here=ramp(p,.79,.806);
  sky.forEach(({from,k,phase,turn,way,size:big,pace,off,deep},i)=>{
   // Together they are a ribbon that winds in the wind, like smoke. Each of them has a place
   // of its own in it.
   const age=(t/life+phase)%1*life,h=climb*pace*age,free=min(1,age/16),bend=free*(6.5*sin(h*.062-t*.11+k*2)+off*(1+.09*age));
   at.copy(from).addScaledVector(wind,drift*age+free*deep*5).addScaledVector(aside,bend);at.y+=4.6+h;
   const grown=.72+.28*ramp(age,0,9);
   set(i,way*(turn+2.9*t),.24,t,here*big*grown*ramp(age,0,1.6)*(1-ramp(age,life-6,life)),.6+.4*ramp(age,.5,5));
  });
  hands.forEach(([who,go],k)=>{
   const i=sky.length+k,S=max(0,(p-go)*lapTime);
   people.hand(who,t,min(p,go),at);
   at.addScaledVector(wind,drift*(S-1.2*(1-exp(-S/1.2))));at.y+=1+climb*(S-.9*(1-exp(-S/.9)));
   set(i,t*1.3+2.2*S+k,.1+.1*ramp(S,0,3),t,here*(1.1+.3*ramp(S,0,6)),.6+.4*ramp(S,0,2));
  });
  waiting.forEach((spot,k)=>{at.copy(spot);set(sky.length+hands.length+k,t*(.5+.13*k)+k,.03,t,here,.7)});
  return true;
 };
}

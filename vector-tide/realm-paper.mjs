// Paperlight, 2.46–2.56. A city that somebody folded out of a few very large
// sheets. By day its towers lie flat. At night they are pulled open like lanterns,
// storey after storey, and the light inside falls out from under every fold.
//
// It is the most beautiful of the six and the least able to last. When the tower
// in its middle goes dark, the houses around it fold up, turn into birds as big as
// boats and take their people with them. The distance decides what is open and who
// has left. The clock is only the wind.
import {Color,Vector3} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {beside,clamp,ease,flock,lamp,lampRope,mix,puppets,put,rope,shadeless,track,verge,wall} from './realm-kit.mjs';
import {paces} from './realm-folk.mjs';
import {spot} from './spots.mjs';

const {sin,cos,min,max,floor,atan2,hypot,PI}=Math;
// It starts while it is still hidden by the hills of Hivecourt, and ends as soon as the
// last bird and the last street are behind the lens.
export const paperSpan=[2.375,2.568];
const sheet=0xfff4ec,rose=0xffb9b0,mint=0xbdeedd,plum=0x8a5a72;
// Cream, rose, lilac, mint, coral.
const tints=[[1,.86,.72],[1,.6,.66],[.76,.64,1],[.56,.94,.86],[1,.62,.5]].map(c=>new Color(...c));
const wild=(i,j)=>{const v=sin(i*12.9898+j*78.233+2.7)*43758.5453;return v-floor(v)};
// Pulled open a little too far, and back.
const open=u=>u<=0?0:u>=1?1:1+2.3*(u-1)**3+1.3*(u-1)**2;

// ── Two ways to fold a storey ──────────────────────────────────────────────
// Both are one metre high and one metre in radius. The pleated one is narrow, wide
// and narrow again: moonlight on the paper above the fold, a lampshade below it.
// The other one is a ring of triangles. Pressed flat, it turns.
const pleats=10,sides=8,twist=TAU/sides*.8;
const star=(q,y,deep=.8)=>Array.from({length:pleats},(_,i)=>{const a=-i/pleats*TAU,k=q*(i%2?deep:1);return [k*sin(a),y,k*cos(a)]});
const pleated=()=>{
 const s=new Section(),foot=star(.84,0),wide=star(1.28,.66),neck=star(.84,1);
 for(let i=0;i<pleats;i++){
  const j=(i+1)%pleats,on=i%2;
  s.face(on?['#3a2038','#3a2038','#b08088','#f4cabc']:['#3a2038','#3a2038','#f4cabc','#b08088'],foot[i],foot[j],wide[j],wide[i]);
  s.face(on?0xd8c0cc:0xfff4f0,wide[i],wide[j],neck[j],neck[i]);
 }
 return s;
};
const twisted=()=>{
 const s=new Section(),p=(i,y)=>{const a=-i/sides*TAU-y*twist;return [.98*sin(a),y,.98*cos(a)]};
 for(let i=0;i<sides;i++){s.face(['#4a2c4c','#9a7488','#f8d4c8'],p(i,0),p(i+1,0),p(i,1));s.face(i%2?0xfff4f0:0xe4d0dc,p(i+1,0),p(i+1,1),p(i,1))}
 return s;
};
// The hat, with its corners turned up.
const hat=()=>{const s=new Section(),brim=star(1.3,0,.72);for(let i=0;i<pleats;i++){const j=(i+1)%pleats,p=(q,n)=>[q[0],n%2?-.06:.3,q[2]];s.face(i%2?0xc9b0c4:0xfff4f0,p(brim[i],i),p(brim[j],j),[0,1.45,0])}return s};
// A pinwheel, where other streets have a tree.
const wheel=()=>{const s=new Section();for(let i=0;i<4;i++){const a=i*PI/2,p=(q,t,z=0)=>[q*cos(t),q*sin(t),z];s.face(0xffffff,p(0,0,.1),p(1,a),p(.72,a+.62));s.face([0xb090a8,0xffffff,0xffffff],p(0,0,.1),p(.72,a+.62),p(.3,a+1.2,.16))}return s};
// One of the small birds that live in the eaves.
const chick=()=>{const s=new Section();for(const d of [-1,1]){s.face(['#fff0e4','#a07c90','#d8a8a8'],[0,0,.5],[d*1.5,.12,-.35],[0,0,-.35]);s.face(['#fff0e4','#8a6478','#d8a8a8'],[0,0,1.1],[d*.2,-.2,.1],[0,0,-1.1])}return s};

// ── A bird as big as a boat ────────────────────────────────────────────────
// Its beak looks along +z. The lamp is in the keel, so the paper is brightest
// there. The wings are separate, because they have to beat.
const papers=[['#ffe8d0','#d0b0a8','#6c5478'],['#ffd4cc','#cc8c9c','#6c4068'],['#dcfff0','#8cbcb8','#405c78']];
function trunk(s,i){
 const [hot,pale,dim]=papers[i%3],p=(d,x,y,z)=>[d*x,y,z];
 for(const d of [-1,1]){
  s.face([pale,dim,pale],[0,.7,.4],p(d,1.8,.1,.2),[0,.4,4.2]);s.face([pale,dim,dim],[0,.7,.4],[0,.3,-5],p(d,1.8,.1,.2));
  s.face([pale,pale,hot],[0,.4,4.2],p(d,1.8,.1,.2),[0,-1.9,-.4]);s.face([hot,pale,dim],[0,-1.9,-.4],p(d,1.8,.1,.2),[0,.3,-5]);
  s.face(d>0?[pale,dim,dim,hot]:[dim,dim,dim,pale],p(d,.5,.3,3),[0,5.2,6.6],[0,4.4,7.3],[0,-.2,4.4]);s.face([dim,pale,pale],[0,5.2,6.6],[0,4.1,9.2],[0,4.4,7.3]);
  s.face(d>0?[pale,dim,hot]:[dim,dim,pale],p(d,.4,.3,-3.6),[0,4.6,-9.6],[0,-.3,-4.6]);
 }
}
const wing=d=>(s,i)=>{
 const [hot,pale,dim]=papers[i%3],p=(x,y,z)=>[d*x,y,z];
 s.face([hot,pale,dim,pale],p(0,0,2.8),p(6.6,.9,2),p(6.2,.9,-3.4),p(0,0,-3));s.face([pale,dim,dim],p(6.6,.9,2),p(13,0,-3.8),p(6.2,.9,-3.4));
};

export function paperlight({k,layer,course},folk){
 const road=beside(course),city=k.node(layer,0,0,0,'Paperlight');city.userData.dynamic=true;
 const s=new Section(),people=folk.paper,floorY=-1;
 const set=(q,x,y,yaw,draw)=>{const g=k.node(city,...road.at(q,x,y));g.rotation.y=road.yaw(q);put(s,k,g,[0,0,0],yaw,draw,{base:city});city.remove(g)};
 const strip=(q0,q1,near,far,options)=>verge(s,road,[q0,q1],[near,far],{y:floorY,tones:[0xb8a0b4,0xa48ca4],kerb:sheet,earth:0x8a6a8a,rock:0x5a4068,deep:0x24183a,down:15,step:10,ragged:1.6,...options});
 // The near street has its people while they are still as small as grains of rice, the
 // last one from the cut to it.
 const cut=2.487,on=(q,x,yaw,clip,beat,{lit=0,wear=[],from=q<.5?2.397:cut,to=2.58,y=floorY,size}={})=>people.stand(city,road.at(q,x,y),road.yaw(q)+yaw,(t,p,act,one)=>{act.look=lit;act.do(clip,one.phase+t/beat)},{wear,from,to,size});

 // ── The towers ──
 // Where, how wide, how many storeys, which paper. `opens` and `shuts` are the
 // distances at which each one is pulled up and folded away. Lilac and mint paper
 // is the kind that turns.
 const towers=[];
 const tower=(q,x,r,n,tint,{y=floorY,opens=2+q-.046-.012*wild(q*900,x),shuts=9,high=r*.86,door=false}={})=>{
  const [X,Y,Z]=road.at(q,x,y);towers.push({q,x,r,n,tint,kind:tint===2||tint===3?1:0,at:[X,Y,Z],opens,shuts,high,seed:wild(x,q*700),yaw:road.yaw(q)});
  if(!door)return;
  // Two leaning sheets and a light stand before the lowest fold.
  set(q,x,y,x>0?-.7:.7,h=>{const w=wall(h,0,0,r*.86);w.arch(plum,-1.6,0,1.6,5.2,.5,.5).quad('#ffd8c0',-.9,2.6,.9,4.1,.62);for(const d of [-1,1])h.face(d<0?sheet:0xf0c8c0,w.at(d*.1,6.3,.4),w.at(d*.1,6,3.4),w.at(d*2.6,0,2.9),w.at(d*2.6,0,.4))});
 };
 // Along the road before the dark tower.
 for(const [q,x,r,n,tint] of [[.4748,-37,6,4,1],[.4792,-46,7.5,6,2],[.4842,-35,5.4,4,0],[.4892,-48,8,7,1],[.4682,39,5.6,3,2],[.4728,50,7.6,6,1],[.4778,37.5,5.6,4,3],[.4826,53,8,7,4],[.4872,39,6,5,2]])tower(q,x,r,n,tint,{door:r<6.4,opens:2+q-.031-.008*wild(q*900,x)});
 // Around it. They go up while the lens looks at it, and some of them do not stay.
 for(const [q,x,r,n,tint,opens,shuts] of [
  [.5035,96,9,7,1,2.484,2.5195],[.5085,126,11,8,2,2.4875,9],[.5140,98,8,6,4,2.4895,2.5245],[.5190,140,12,9,1,2.4865,9],[.5245,96,9,7,3,2.4925,2.5155],[.5300,124,11,8,0,2.4905,9],[.5290,66,8,7,2,2.4935,2.5275],
  // These four stand in the outside of the bend, where a narrow screen looks.
  [.4958,-35,5.8,5,2,2.4465,9],[.4990,-46,7.4,7,1,2.4495,9],[.5055,-52,8.6,8,2,2.4530,9],[.5130,-42,7,6,3,2.4570,9],[.5205,-56,9,8,4,2.4885,2.5225],[.5275,-42,7,6,1,2.4915,9],[.5340,-54,8.6,7,2,2.4945,9]])tower(q,x,r,n,tint,{opens,shuts});
 // The last street. The far end of it leaves while we come up to it.
 const last=[[.5405,37.5,6,5,1],[.5408,-37,6,5,2],[.5446,-53,8,7,1],[.5448,52,8.4,8,2],[.5496,37,5.6,4,0],[.5522,-62,8.6,8,3],[.5545,50,8,6,4,2.5385],[.5575,-51,8,6,1,2.5415],[.5600,38,6,5,3,2.5445],[.5622,-38,6,5,2,2.5475]];
 for(const [q,x,r,n,tint,shuts=9] of last)tower(q,x,r,n,tint,{opens:2.497+(q-.54)*.35,shuts,door:r<6.4});
 // Far off they are as tall as hills.
 for(let i=0;i<16;i++){const q=[.482,.493,.506,.519,.532,.545,.556,.567][i%8]+.004*wild(i,3),side=i<8?-1:1,x=side*(side<0?118+92*wild(i,5):176+96*wild(i,5));tower(q,x,13+6*wild(i,7),7+floor(4*wild(i,9)),[1,2,4,2,1,3][i%6],{y:-34,opens:(q<.5?2.44:2.482)+.012*wild(i,11),high:11+4*wild(i,13)})}

 // ── Ground, folded once each way ──
 strip(.4735,.4915,-20.5,-56,{seed:81});strip(.4655,.4905,20.5,58,{seed:82});strip(.4945,.5365,-20.5,-62,{seed:83});strip(.5380,.5660,-20.5,-66,{seed:84,glow:'far'});strip(.5375,.5640,20.5,59,{seed:85,glow:'far'});strip(.4995,.5335,84,150,{seed:86,y:-6,step:18});
 for(const [q,x,yaw,w,h] of [[.4875,-112,.6,120,52],[.5085,-128,.7,140,66],[.5215,188,-.7,150,58],[.5450,-126,.6,130,48],[.5520,126,-.6,130,50]])set(q,x,-22,yaw,g=>{
  // A range of hills in the pattern of a folded map.
  const n=6,m=3,p=(i,j)=>[(i/n-.5)*w,h*[0,.72,1,.5][j]*(.55+.45*sin(PI*(.12+.76*i/n)))*(j===1?(i%2?1:.72):i%2?.8:1),26-j*20+(i%2?9:0)];
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)g.face((i+j)%2?[0x4e3c62,0x6a5478,0x6a5478,0x4e3c62]:[0x3c2e52,0x5a4668,0x5a4668,0x3c2e52],p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1));
 });

 // ── Pinwheels, stairs and strings of light ──
 const wheels=[];
 for(const [q,x,r,c] of [[.4695,24.6,2.6,rose],[.4762,-24.6,2.4,mint],[.4772,25,2.8,sheet],[.4838,-25,2.8,rose],[.4852,24.8,2.5,mint],[.4958,-26,2.8,sheet],[.5424,24.8,2.8,mint],[.5434,-24.8,2.6,sheet],[.5476,24.6,2.5,rose],[.5536,-24.8,2.8,mint],[.5562,25,2.7,sheet],[.5592,-25,2.5,rose]]){
  const a=road.at(q,x,floorY),b=road.at(q,x,7.4);s.beam(0x8a6a5a,a,b,.32);wheels.push({at:road.at(q,x,7.6,.5),r,color:new Color(c),yaw:road.yaw(q)+(x>0?-.45:.45),speed:1.1+.7*wild(q*800,1)});
 }
 // Stairs like fans. They are only there when somebody wants to come down.
 const fans=[[.4748,-37,6,1],[.4778,37.5,5.6,-1],[.5522,-62,8.6,1],[.5496,37,5.6,-1]].map(([q,x,r,d],i)=>({x:road.at(q,x,floorY),r,d,from:road.yaw(q)+(d>0?.95:-.95),shift:i*1.7}));
 const steps=9,fanOut=(f,t,i)=>f.from+f.d*i*(.07+.2*ease(.5+.62*sin(t*.42+f.shift)));
 const things=puppets(k,city,'Stairs, birds and wings');
 const stair=things.add((h,n)=>{const f=fans[floor(n/steps)],r=f.r*.86,R=f.r+5.4,p=(q,a,y)=>[q*sin(a),y,q*cos(a)];h.face(n%2?sheet:0xf0c0bc,p(r,-.13,0),p(R,-.13,0),p(R,.13,0),p(r,.13,0));h.face(0xa87a92,p(R,-.13,-.62),p(R,.13,-.62),p(R,.13,0),p(R,-.13,0))},fans.length*steps);
 for(const [i,f] of fans.entries())for(const [n,clip,beat,lit] of [[7,'aloft',4,1],[3,'wave',1.2,0]])people.stand(city,[0,0,0],0,(t,p,act,one)=>{const a=fanOut(f,t,n);act.at.position.set(f.x[0]+(f.r+3)*sin(a),f.x[1]+.66*(n+1),f.x[2]+(f.r+3)*cos(a));act.at.rotation.y=a;act.look=lit;act.do(clip,one.phase+t/beat)},{from:i<2?2.42:cut,to:i<2?cut:2.574,wear:lit?[1]:[],first:true});
 for(const [q,sag] of [[.4735,2.6],[.4818,2.8],[.5442,2.6],[.5512,2.8]]){
  for(const x of [-22.5,22.5]){s.beam(0x8a6a5a,road.at(q,x,floorY),road.at(q,x,17.4),.42);lamp(s,...road.at(q,x,18.3),.7,'#ffd4c4',1.2)}
  lampRope(s,road.at(q,-22.5,17.2),road.at(q,22.5,17.2),{sag,n:12,r:.72,colours:['#ffc4a8','#ff9cac','#c0a4ff','#98e8d4'],cord:0x6a5474,drop:.8});
 }
 // A pleated bridge in front of the dark tower. They carry their lamps across.
 {const a=[.5012,27,11.5],b=[.5058,74,13.5],n=16,at=(u,d,y)=>{const [x,,z]=road.at(mix(a[0],b[0],u),mix(a[1],b[1],u),0,d);const Y=mix(road.at(a[0],a[1],a[2])[1],road.at(b[0],b[1],b[2])[1],u)-3*4*u*(1-u)+y;return [x,Y,z]};
  for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,lift=i%2?.42:0,drop=i%2?0:.42;s.face(i%2?sheet:0xe0b8bc,at(u,-1.7,lift),at(v,-1.7,drop),at(v,1.7,drop),at(u,1.7,lift));for(const d of [-1.7,1.7])s.face(i%2?0xf0d8dc:0xc99aa8,at(u,d,lift-.8),at(v,d,drop-.8),at(v,d,drop),at(u,d,lift))}
  for(const d of [-1.7,1.7])rope(s,sheet,at(0,d,2.6),at(1,d,2.6),3,.16,8);
  // A folded house stands at either end. They come out of one and go into the other.
  for(const [i,[q,x,y]] of [a,b].entries()){
   const [X,Y,Z]=road.at(q,x,y),u=i?1:0,o=at(u,0,0),e=at(i?.94:.06,0,0),l=hypot(e[0]-o[0],e[2]-o[2]),fx=(e[0]-o[0])/l,fz=(e[2]-o[2])/l,h=(d,v,z)=>[o[0]+fx*z+fz*d,Y+v,o[2]+fz*z-fx*d];
   s.beam(plum,[X,Y-40,Z],[X,Y,Z],.9);
   s.hull([0xc99aa8,0xf0d8dc,0xf0d8dc,0xc99aa8],[h(-2.7,-1,-2.4),h(2.7,-1,-2.4),h(2.7,-1,3.2),h(-2.7,-1,3.2)],[h(-2.7,0,-2.4),h(2.7,0,-2.4),h(2.7,0,3.2),h(-2.7,0,3.2)]);
   for(const d of [-1,1]){
    s.face(d<0?[0xe0b8bc,0xe0b8bc,sheet,sheet]:[0xc99aa8,0xc99aa8,0xf0d8dc,0xf0d8dc],h(d*2.5,0,-2.2),h(d*2.5,0,3),h(d*2.5,4.8,3),h(d*2.5,4.8,-2.2));
    s.face(['#ffb890','#ffb890','#7a4660','#7a4660'],h(d*2.4,0,-2.2),h(d*2.4,0,3),h(d*2.4,4.8,3),h(d*2.4,4.8,-2.2));
    s.face([sheet,sheet,0xf0c8c0,0xf0c8c0],h(d*3.3,4.3,-2.9),h(d*3.3,4.3,3.7),h(0,7.8,3.2),h(0,7.8,-2.4));
   }
   s.face(['#ffb890','#ffb890','#7a4660','#7a4660'],h(-2.5,0,-2.2),h(2.5,0,-2.2),h(2.5,4.8,-2.2),h(-2.5,4.8,-2.2));
   lamp(s,...h(0,9,.4),.8,'#ffd4c4',1.2);
  }
  let long=0;for(let i=0;i<n;i++){const u=at(i/n,0,0),v=at((i+1)/n,0,0);long+=hypot(v[0]-u[0],v[1]-u[1],v[2]-u[2])}
  for(let i=0;i<6;i++)people.stand(city,[0,0,0],0,(t,p,act,one)=>{
   const back=i%3===2,u=(((back?-1:1)*(t*.045+(p-2.487)*5)+i*.171)%1+1)%1,[x,y,z]=at(u,back?-.7:.7,.36),[X,,Z]=at(min(1,u+.02),back?-.7:.7,0);
   act.at.position.set(x,y,z);act.at.rotation.y=atan2(X-x,Z-z)+(back?PI:0);act.look=1;act.do('walk',one.phase+(back?-1:1)*paces('walk',u*long,one.tall));
  },{from:2.42,to:2.54,wear:[1,...(i%2?[6]:[])],first:true});}

 // ── The birds ──
 // [way, first distance, size, riders]. They cover about their own length in a
 // second, so the last distance comes from the length of the way.
 const pace=4600;
 const born=(q,x,shuts,size,riders,way)=>({way:[[q,x,7],...way],from:shuts+.0032,size,riders,born:true});
 const flights=[
  // Two come up from behind the houses on the left and cross the road, before the cut
  // to the dark tower.
  ...[[0,0,0,1.35,2],[-9,8,.0036,1.1,0]].map(([dx,dy,lag,size,riders])=>({way:[[.5012,-50,6],[.5016,-49,25],[.5028,-33,37],[.5046,0,43],[.5060,40,47]].map(([q,x,y],i)=>i?[q+lag,x+dx,y+dy]:[q,x,y]),from:2.4585+lag*.6,to:cut,size,riders})),
  // Five of them come down the road, over the lens and the dark tower's street.
  ...[[0,0,0,1.3,3],[-25,3,.0052,1.1,1],[25,4,.0056,1.1,1],[-46,9,.0112,1,0],[48,10,.0118,1,1]].map(([dx,dy,lag,size,riders])=>({way:[[.5475,10,62],[.5380,6,70],[.5285,2,73],[.5190,-4,71],[.5095,-10,65],[.4990,-18,60]].map(([q,x,y])=>[q+lag,x+dx,y+dy]),from:cut,size,riders})),
  // Houses around the dark tower that fold up and go.
  born(.5245,96,2.5155,1.3,1,[[.5252,90,26],[.5262,70,48],[.5270,38,64],[.5265,2,74],[.5240,-36,80],[.5200,-80,84]]),
  born(.5035,96,2.5195,1.1,0,[[.5042,94,26],[.5062,104,46],[.5095,122,62],[.5140,150,76]]),
  born(.5205,-56,2.5225,1.2,1,[[.5212,-52,24],[.5228,-38,44],[.5250,-10,58],[.5275,22,66],[.5300,62,74],[.5320,112,84]]),
  born(.5140,98,2.5245,1.2,1,[[.5148,96,24],[.5165,84,44],[.5190,66,60],[.5215,40,72]]),
  born(.5290,66,2.5275,1.2,0,[[.5296,58,26],[.5306,40,44],[.5316,12,56],[.5322,-22,68]]),
  // One waits for its people in the last street. It climbs beside the road, crosses
  // over it and goes the way we go.
  {way:[[.5492,-38,1.6],[.5510,-39.5,8],[.5532,-38.5,20],[.5562,-28,31],[.5600,-6,37],[.5645,26,42],[.5705,78,56]],from:2.5335,to:2.566,size:1.4,riders:3,waits:true},
  // And the end of that street goes after it.
  born(.5545,50,2.5385,1.3,1,[[.5556,47,22],[.5576,33,37],[.5598,6,46],[.5612,-28,54],[.5612,-66,64],[.5600,-120,76]]),
  born(.5575,-51,2.5415,1.3,1,[[.5584,-48,22],[.5600,-33,37],[.5620,-4,47],[.5630,30,56],[.5628,72,66],[.5610,124,78]]),
  born(.5600,38,2.5445,1.1,0,[[.5608,42,18],[.5624,54,32],[.5642,74,46],[.5650,108,60]]),
  born(.5622,-38,2.5475,1.1,1,[[.5628,-42,18],[.5640,-54,32],[.5652,-74,46],[.5655,-108,60]])
 ].map((f,i)=>{const line=track(f.way.map(([q,x,y])=>road.at(q,x,y)),4),node=k.node(city,0,0,0,'Paper bird');node.rotation.order='YXZ';return {to:f.from+line.length/pace*(f.born?1.25:1),...f,line,node,shift:i*.37}});
 const bodies=things.add((h,i)=>trunk(h,i),flights.length),left=things.add(wing(1),flights.length),right=things.add(wing(-1),flights.length);
 // A house that becomes a bird is small at first, and so is whoever sits up on it.
 for(const f of flights)for(let i=0;i<f.riders;i++)people.stand(f.node,[0,1.1-.35*i,1.6-2.3*i],0,(t,p,act,one)=>{if(f.born)act.at.scale.multiplyScalar(ease((p-f.from-.0012-.0006*i)/.004));act.do('sit',0,i?'cheer':'wave',one.phase+t/1.2,.34)},{from:f.waits?cut:f.from,to:f.to,wear:[7],first:true,size:f.waits?2:2.2});
 // Somebody holds its neck before it takes off, and somebody else says goodbye.
 on(.5510,-29.6,-1.2,'talk',3.2,{to:2.574});on(.5484,-28,-.6,'beckon',1.25,{to:2.574});on(.5476,-30.4,-.7,'wave',1.2,{to:2.574});

 // ── Who lives here ──
 for(const [q,x,yaw,clip,beat,o] of [
  [.4708,27,-.7,'aloft',4,{lit:1}],[.4738,29,-.6,'wave',1.2],[.4744,30.6,-.7,'hug',3.2],[.4808,27.5,-.6,'aloft',4.2,{wear:[6]}],[.4822,29.4,-.8,'wave',1.25],[.4868,28,-.5,'point',2.6],
  [.4742,-27,.6,'wave',1.2],[.4776,-28.5,.7,'aloft',4.1,{wear:[6]}],[.4804,-27.4,.6,'talk',3.2],[.4810,-29,-2.5,'talk',3.1],[.4858,-28,.6,'wave',1.3],[.4884,-29.6,.5,'aloft',4,{lit:1}],
  [.5416,28,-.6,'wave',1.2],[.5438,27,-.7,'aloft',4,{lit:1}],[.5462,29.4,-.6,'point',2.6],[.5522,27.5,-.6,'aloft',4.1,{wear:[6]}],[.5532,29.6,-.7,'hug',3.2],[.5576,28,-.5,'wave',1.25],[.5606,27.4,-.6,'aloft',4,{lit:1}],
  [.5420,-28,.7,'aloft',4.3,{lit:1}],[.5446,-27.4,.6,'wave',1.25],[.5560,-28.6,.6,'aloft',4,{wear:[6]}],[.5586,-27.6,.5,'wave',1.2],[.5630,-28,.6,'aloft',4.2,{lit:1}]])on(q,x,yaw,clip,beat,o);

 k.faces(city,s);shadeless(city,false);things.build();
 const tally=kind=>towers.reduce((n,one)=>n+(one.kind===kind?one.n:0),0);
 const folds=[flock(k,city,pleated(),tally(0),'Storeys of Paperlight',{tinted:true}),flock(k,city,twisted(),tally(1),'Turning storeys of Paperlight',{tinted:true})];
 const hats=flock(k,city,hat(),towers.length,'Paper roofs',{tinted:true}),vanes=flock(k,city,wheel(),wheels.length,'Pinwheels',{tinted:true});
 const next=[0,0],shade=new Color();
 towers.forEach((one,i)=>{one.first=next[one.kind];next[one.kind]+=one.n;const far=one.r>12.5;for(let j=0;j<one.n;j++)folds[one.kind].tint(one.first+j,shade.copy(tints[j%4===3?0:one.tint]).multiplyScalar(far?.6:.95));hats.tint(i,shade.copy(tints[one.tint]).multiplyScalar(far?.6:.95))});
 wheels.forEach((one,i)=>vanes.tint(i,one.color));
 // The small birds: five to a tower, round and round its upper storeys.
 const eaves=towers.filter(one=>one.r>=7&&one.r<12.5&&one.shuts>8),chicks=flock(k,city,chick(),eaves.length*5,'Birds of the eaves');
 // How far a storey is pulled open: from the ground up, and shut again from the top.
 const pulled=(one,j,p)=>open((p-one.opens-j*.0012)/.0062)*(1-ease((p-one.shuts-(one.n-1-j)*.0004)/.0028));
 const glow=[spot('#ffb4b8',62,city),spot('#d0b0ff',62,city)];
 glow[0].position.set(...road.at(.4768,-14,13));glow[1].position.set(...road.at(.5475,10,14));
 const aim=new Vector3(),small=[...folds,hats,vanes,chicks].flatMap(set=>set.meshes);
 return {root:city,towers,pulled,flights,update(t,p){
  city.visible=p>=paperSpan[0]&&p<paperSpan[1];
  if(!city.visible)return;
  glow[0].power=.8*ease((p-2.446)/.012)*(1-ease((p-2.484)/.004));glow[1].power=.85*ease((p-2.536)/.004)*(1-ease((p-2.562)/.012));
  // From far away there is only the paper on the ground. Nothing is open yet.
  const near=p>=2.42;things.node.visible=near;for(const mesh of small)mesh.visible=near;
  if(!near)return;
  const b=hats.at;
  towers.forEach((one,i)=>{
   const {at:[x,y,z],r,n,high,seed,kind}=one,{at:a}=folds[kind],shut=(p-one.shuts)/.0052,gone=p<one.opens-.004||shut>1;
   // It unfolds from next to nothing, and folds up into next to nothing.
   const grow=(.05+.95*ease((p-one.opens+.004)/.006))*(1-.95*ease((shut-.5)/.5));
   let up=0,lx=0,lz=0,turn=one.yaw;
   for(let j=0;j<n;j++){
    const u=pulled(one,j,p),wide=r*(1-j*.055)*grow;
    // Paper leans with the wind, the upper storeys more than the lower ones.
    const bend=.016*r*(j+1)*sin(t*.7+seed*20-j*.35);
    a.position.set(x+lx,gone?-900:y+up,z+lz);a.rotation.set(0,kind?turn:turn+j*.16+(1-u)*1.5,0);a.scale.set(wide,max(.03,u)*high,wide);folds[kind].put(one.first+j);
    if(kind)turn-=twist+(1-u)*1.2;
    up+=max(.03,u)*high;lx+=bend*cos(seed*9);lz+=bend*sin(seed*9);
    if(j===n-1){const s=wide*1.02;b.position.set(x+lx,gone?-900:y+up,z+lz);b.rotation.set(0,a.rotation.y,0);b.scale.set(s,s*(.12+.88*u),s);hats.put(i)}
   }
   one.top=up;
  });
  folds[0].done();folds[1].done();hats.done();
  eaves.forEach((one,i)=>{for(let j=0;j<5;j++){
   const c=chicks.at,e=i*5+j,way=t*(.34+.1*wild(e,2))+wild(e,3)*TAU,q=one.r*(1.9+1.1*wild(e,4)),out=1.5*ease((p-one.opens-.004-.0016*j)/.005);
   c.position.set(one.at[0]+q*cos(way),out<=0?-900:one.at[1]+one.top*(.45+.6*wild(e,5))+1.6*sin(t*.8+e),one.at[2]+q*sin(way));c.rotation.set(0,-way,.3);
   const beat=.62+.38*sin(t*7+e*1.7);c.scale.set(max(.01,out*beat),max(.01,out),max(.01,out));chicks.put(e);
  }});chicks.done();
  wheels.forEach(({at,r,yaw,speed},i)=>{const v=vanes.at;v.position.set(...at);v.rotation.set(0,yaw,t*speed+i);v.scale.setScalar(r);vanes.put(i)});vanes.done();
  const {at}=things;
  fans.forEach((f,n)=>{for(let i=0;i<steps;i++){at.position.set(f.x[0],f.x[1]+.66*(i+1),f.x[2]);at.rotation.set(0,fanOut(f,t,i),0);at.scale.setScalar(1);things.put(stair+n*steps+i)}});
  flights.forEach((f,i)=>{
   const live=p>=(f.waits?cut:f.from)&&p<f.to;f.node.visible=live;
   if(!live){things.hide(bodies+i);things.hide(left+i);things.hide(right+i);return}
   const u=clamp((p-f.from)/(f.to-f.from)),go=f.waits?u*u*(1.6-.6*u):f.born?u*(.4+.6*u):u,d=go*f.line.length,{node}=f;
   node.position.copy(f.line.at(d));aim.copy(f.line.heading);
   // Into the turn, like everything that flies.
   const h=atan2(aim.x,aim.z);f.line.at(min(f.line.length,d+14));let turn=atan2(f.line.heading.x,f.line.heading.z)-h;turn-=TAU*floor((turn+PI)/TAU);
   const still=f.waits?1-ease(u/.12):0,spread=f.born?ease(u/.16):1-.8*still;
   node.rotation.set(-.8*atan2(aim.y,hypot(aim.x,aim.z))*(1-still),h-.45*still,-1.6*turn);
   node.position.y+=(1-still)*.6*sin(t*1.9+f.shift*9);
   node.scale.setScalar(f.size*(f.born?.08+.92*spread:1));node.updateWorldMatrix(true,false);
   things.follow(bodies+i,node);
   // Three slow beats, then a glide. A folded wing stands up beside the neck.
   const w=t*2.5+f.shift*11,beat=(.2+.8*ease(.5+.8*sin(w/7)))*sin(w)*(1-.8*still);
   for(const [n,d2] of [[left+i,1],[right+i,-1]]){at.position.set(d2*.9,.3,0);at.rotation.set(0,0,d2*(.16+.5*beat+1.25*(1-spread)));at.scale.setScalar(1);at.updateMatrix();at.matrix.premultiply(node.matrixWorld);at.matrix.decompose(at.position,at.quaternion,at.scale);things.put(n)}
  });
  things.done();
 }};
}

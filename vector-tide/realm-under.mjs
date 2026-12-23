// Undertow, 2.56–2.60. A city on the underside of a piece of rock. For the people
// up there it is the right way round, and we are the ones who hang from the
// ceiling: they look up at us from both banks of their river, and wave.
//
// The river lies right above the road and runs the other way. At the torn edge it
// falls, which is up. The houses let themselves down out of the rock in a wave
// that runs ahead of the rider. And while a sentry searches the last house that
// stands on the ground, two neighbours from the ceiling put a ladder on its roof.
import {Color,Object3D,Vector3} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {beside,crust,ease,flock,lamp,mix,puppets,put,ringOf,roof,shadeless,slab,stretch,wall} from './realm-kit.mjs';
import {stream} from './realm-air.mjs';
import {paces} from './realm-folk.mjs';
import {spot} from './spots.mjs';

const {sin,cos,min,max,floor,abs,PI}=Math;
export const underSpan=[2.487,2.624];
// Everybody is there from the cut on. After `gone` the whole city is behind the lens.
const cut=2.538,gone=2.601;
const [near,far]=[.566,.6],high=42;
const pale='#b8f4ff',lilac='#c5a6ff',night=0x2a1f4c,slate=0x4a3f78,bark=0x9d8fd0;
const wild=(i,j)=>{const v=sin(i*12.9898+j*78.233+5.1)*43758.5453;return v-floor(v)};
const tints=[[1,.92,1],[.78,.76,1],[1,.7,.92],[.62,.86,1]].map(c=>new Color(...c));

// Everything that belongs up there is drawn standing on its feet and then turned
// over. The front of a house looks along +x, because that is where its gable is.
function house(s){
 const w=4.4,d=3.6,h=10.5;
 s.hull([0x8a7fbc,0xe6dfff,0xe6dfff,0x8a7fbc],slab(-w,w,-d,d,-1),slab(-w,w,-d,d,h),false);
 roof(s,['#54448c','#33285c'],-w-.7,w+.7,-d-.8,d+.8,h,5.8,{edge:'#7a68bc'});
 // Two courses of slate on either side, and the ridge.
 for(const n of [-1,1])for(const u of [.3,.62]){const y=h+5.8*u,z=n*(d+.8)*(1-u);s.face(n>0?'#7a68bc':'#4c3e80',[-w-.7,y+.1,z+n*.1],[w+.7,y+.1,z+n*.1],[w+.7,y+.55,z-n*.32],[-w-.7,y+.55,z-n*.32])}
 s.beam('#9a88d8',[-w-.9,h+5.8,0],[w+.9,h+5.8,0],.34);
 s.hull(0xb8aee0,slab(-2.4,-1,-1.9,-.6,h+1),slab(-2.4,-1,-1.9,-.6,h+7.4));
 const f=wall(s,w,0,0,PI/2),b=wall(s,0,0,d),c=wall(s,0,0,-d,PI);
 f.arch(slate,-1.05,0,1.05,4.8,.12,.4).arch(pale,-.55,2.7,.55,4.2,.18,.5);
 for(const [u,v,q] of [[-2.2,6.4,lilac],[0,6.4,pale],[2.2,6.4,lilac],[0,10.4,pale]])f.arch(q,u-.62,v,u+.62,v+2.4,.12,.55);
 for(const g of [b,c]){g.arch(pale,-2.7,5.6,-1.3,8.4,.1,.55);g.arch(lilac,1.3,5.6,2.7,8.4,.1,.55)}
}
// The tall ones: a slim shaft, a gallery to stand on, a round room and a lamp.
export const gallery=18.2;
function tower(s){
 const ring=(y,r)=>ringOf(0,y,0,r,8),rows=[[-3,3.8],[3,2.9],[13.6,2.5],[17.4,5.2]].map(([y,r])=>ring(y,r));
 rows.forEach((b,i)=>{if(i)s.hull([[0x6a5c9c,0xc8bcf0,0xc8bcf0,0x6a5c9c],[0xc8bcf0,0xe6dfff,0xe6dfff,0xc8bcf0],['#5a4a92','#8a74c8','#8a74c8','#5a4a92']][i-1],rows[i-1],b,false)});
 s.hull('#8f7cd0',ring(17.4,7.1),ring(gallery,7.1),false);s.face('#4a3f78',...ring(gallery,7.1).slice(0,4));s.face('#4a3f78',ring(gallery,7.1)[0],ring(gallery,7.1)[3],ring(gallery,7.1)[4],ring(gallery,7.1)[7]);s.face('#4a3f78',...ring(gallery,7.1).slice(4));
 const rail=ring(gallery+2.4,6.9),foot=ring(gallery,6.9);
 for(let i=0;i<8;i++){const j=(i+1)%8,down=v=>[v[0],v[1]-.34,v[2]];s.face(0xf0eaff,down(rail[i]),down(rail[j]),rail[j],rail[i]);s.beam(0xf0eaff,foot[i],rail[i],.18)}
 // The wall behind the gallery is dark, so that whoever stands there can be seen.
 s.hull(['#3a2f66','#2c2354','#2c2354','#3a2f66'],ring(gallery,4.4),ring(23.4,4.1),false);
 s.hull(['#6a58a8','#54448c','#54448c','#6a58a8'],ring(23.4,5.1),ring(25.4,3.5),false);s.hull(['#54448c','#3a2e68','#3a2e68','#54448c'],ring(25.4,3.5),ring(27,.5),false);
 lamp(s,0,28.3,0,.86,pale,1.3);
 for(let i=0;i<8;i++){const a=(i+.5)*TAU/8,d=4.25*cos(PI/8);wall(s,d*sin(a),gallery,d*cos(a),a).arch(i%2?pale:lilac,-.85,1,.85,4.2,.1,.5);if(i%2){const e=2.62*cos(PI/8);for(const v of [4.6,9.2])wall(s,e*sin(a),0,e*cos(a),a).arch(lilac,-.5,v,.5,v+2.1,.16,.55)}}
}
// The house that the sentry searches. It stands in the frame of its bank, with its
// wall where the three lit windows are. Everything here points the usual way.
export function lastHouse(s,floorY){
 const x0=-27,x1=11,z0=34,z1=63,h=26,brick=0x5c5674,dark=0x24223a;
 s.hull([dark,brick,brick,dark],slab(x0,x1,z0,z1,-16),slab(x0,x1,z0,z1,h),false);s.face(0x4a4660,...slab(x0,x1,z0,z1,h));
 s.hull([0x15182a,0x2c2840,0x2c2840,0x15182a],slab(x0-2,x1+2,z0,z1+2,floorY),slab(x0-2,x1+2,z0,z1+2,-14),false);
 const f=wall(s,-8,0,z1),l=wall(s,x0,0,48.5,-PI/2);
 // Below the road there is another storey, with arches and a last few lamps.
 for(let i=0;i<4;i++){const u=-14.2+i*9.5;f.arch('#141628',u-2.9,-13,u+2.9,-3.6,.16,.4);f.hoop(0x8f889e,u,-2.4,.1,.9,4,.3);if(i%2)f.arch('#7a4a3c',u-1.3,-12.6,u+1.3,-7,.24,.4)}
 for(let i=0;i<3;i++){const u=-9.4+i*9.4;l.arch('#141628',u-2.7,-13,u+2.7,-3.6,.16,.4);if(i===1)l.arch('#7a4a3c',u-1.2,-12.6,u+1.2,-7,.24,.4)}
 f.box(0x8f889e,-19.4,-2,19.4,-1,0,1.2);l.box(0x8f889e,-14.9,-2,14.9,-1,0,1.2);
 for(const v of [8.6,16.6,25])f.box(0xa79fb4,-19.4,v,19.4,v+.9,0,.7);
 for(const v of [8.6,16.6,25])l.box(0xa79fb4,-14.9,v,14.9,v+.9,0,.7);
 // Shop fronts below, where people sit in the light; shutters above.
 for(const u of [-9,1,11]){f.quad(0xa79fb4,u-4.7,.3,u+4.7,7.7,.1);f.quad('#1a1d30',u-4,1,u+4,7,.16)}
 for(const [j,v] of [10.4,18.4].entries())for(let i=0;i<5;i++){const u=-15.2+i*7.6,on=(i*2+j*3)%5===1;f.quad(0x8f889e,u-1.9,v-.3,u+1.9,v+5,.1).quad(on?'#8a5f48':'#1e2036',u-1.35,v,u+1.35,v+4.6,.16);for(const d of [-1,1])f.quad(0x5f7a80,u+d*2.6-.75,v,u+d*2.6+.75,v+4.6,.22)}
 for(const [j,v] of [2,10.4,18.4].entries())for(let i=0;i<3;i++){const u=-9+i*9,on=(i+j)%3===1;l.quad(0x8f889e,u-1.9,v-.3,u+1.9,v+5,.1).quad(on?'#8a5f48':'#1e2036',u-1.35,v,u+1.35,v+4.6,.16)}
 // A stepped gable on the right, and beside it a terrace with a railing. That is
 // where the ladder comes down.
 for(const [w,v] of [[7,26],[4.7,29],[2.4,32]])f.box(brick,11.6-w,v,11.6+w,v+3,-1.4,.2);
 f.quad('#1e2036',10.4,28,12.8,31.6,.3);s.block(brick,8,31,40,3,10,3);s.block(0xa79fb4,8,36.4,40,3.8,.9,3.8);
 for(const y of [27.2,28.3])s.beam(0xa79fb4,[x0,y,z1],[-4,y,z1],.24);
 for(let i=0;i<8;i++)s.beam(0xa79fb4,[mix(x0,-4,i/7),26,z1],[mix(x0,-4,i/7),28.3,z1],.24);
}

export function undertow({k,layer,course},folk){
 const road=beside(course),city=k.node(layer,0,0,0,'Undertow');city.userData.dynamic=true;
 const s=new Section(),people=folk.under,at=(q,x,y=high,back=0)=>road.at(q,x,y,back);
 // Upside down: a place on the ceiling, drawn as if it were the ground.
 const under=(q,x,yaw,draw)=>put(s,k,city,at(q,x),road.yaw(q)+yaw,draw,{lean:PI,base:city});

 // ── The rock ──
 // Quays along the river, streets behind them, broken stone at the rim.
 const xs=[-94,-73,-53,-35,-17.5,-8.6,8.6,17.5,35,53,71,86],rows=10,last=xs.length-1;
 const P=(i,j)=>{
  const rim=j===0||j===last,out=j<2||j>last-2,end=i===0||i===rows,free=j<4||j>7;
  return at(mix(near,far,i/rows)+(end&&free?.0013*(wild(j,i+40)-.5):0),xs[j]+(rim?11*(wild(i,j)-.5):0),high-(rim?3+6*wild(i,j+20):out?2.4*wild(i,j+30):0));
 };
 // The bed of the river is cut into the ceiling, so it lies above the water.
 const bank=(i,x,y)=>at(mix(near,far,i/rows),x,high+y);
 for(let i=0;i<rows;i++)for(let j=0;j<last;j++){
  if(j===5){
   s.face('#0c1a32',bank(i,-8.6,1.7),bank(i+1,-8.6,1.7),bank(i+1,8.6,1.7),bank(i,8.6,1.7));
   // The kerb lies a hand's breadth in front of the paving, or the two would flicker.
   for(const x of [-8.6,8.6]){s.face('#2f3f7c',bank(i,x,-.18),bank(i+1,x,-.18),bank(i+1,x,1.7),bank(i,x,1.7));s.face('#8f86d8',bank(i,x,-.18),bank(i+1,x,-.18),bank(i+1,x*1.06,-.18),bank(i,x*1.06,-.18))}
   continue;
  }
  const lane=i%3===1;
  const c=j===4||j===6?(i%2?'#51467f':'#473c72'):j===3||j===7?(lane?'#40366a':'#241b46'):j===2||j===8?(lane?'#352c5a':'#1f1840'):'#181231';
  s.face(c,P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1));
 }
 // The front edge is a cliff. That is where it was torn off, and it still glows.
 const face=(j,row)=>at(near,xs[j]*[1,1.02,.97][row],high+[0,8+3*wild(j,51),17+7*wild(j,52)][row],[0,2.5*wild(j,53),-2-4*wild(j,54)][row]);
 for(let j=0;j<last;j++){
  const a=P(0,j),b=P(0,j+1),c=face(j+1,1),d=face(j,1),e=face(j+1,2),f=face(j,2),odd=j%2;
  s.face(odd?[slate,0x5a4c90,0x7a6ab4,0x5a4c90]:[0x3c3168,slate,0x5a4c90,0x6a5aa2],a,b,c,d);s.face(odd?[0x5a4c90,0x7a6ab4,0x4a3f78,0x3c3168]:[0x6a5aa2,0x5a4c90,0x3c3168,0x5a4c90],d,c,e,f);
  const up=(p,y,out)=>[p[0]+out*a0[0],p[1]+y,p[2]+out*a0[2]],a0=(()=>{const [x,,z]=at(near,0,0),[u,,v]=at(near,0,0,.3);return [u-x,0,v-z]})();
  s.face(['#c4a0ff','#c4a0ff','#4a3478','#4a3478'],up(a,-.2,1),up(b,-.2,1),up(b,1.1+1.6*wild(j+1,61),1),up(a,1.1+1.6*wild(j,61),1));
 }
 for(let i=0;i<rows;i++)for(const [j,d] of [[0,-1],[last,1]]){
  const lift=(n,x,y)=>at(mix(near,far,n/rows),xs[j]+d*x,high+y+4*wild(n,j+70));
  s.face([slate,0x5a4c90,0x3c3168,night],P(i,j),P(i+1,j),lift(i+1,-5,16),lift(i,-5,16));
 }
 // Stone teeth along the rim.
 for(let i=0;i<9;i++)for(const x of [-82+7*wild(i,80),77-6*wild(i,81)]){const r=2.4+2*wild(i,82),h=6+8*wild(i,83)*(x<0?1:.8),b=ringOf(0,0,0,r,5,wild(i,84));under(mix(near,far,(i+.5)/9),x,0,t=>{for(let j=0;j<5;j++)t.face(j%2?'#3a2f66':'#241b46',b[j],b[(j+1)%5],[r*.3,h,0])})}
 // Lamps and trees along the water.
 for(let i=0;i<17;i++)for(const d of [-1,1])under(near+.0014+i*.00203,d*10.2,0,t=>{t.beam(bark,[0,0,0],[0,4.8,0],.24);lamp(t,0,5.8,0,.66,(i+(d>0))%2?pale:lilac,1.3)});
 for(let i=0;i<8;i++)for(const d of [-1,1])under(near+.0026+i*.0042,d*15.6,i,t=>{t.beam('#4a3f78',[0,0,0],[0,4.4,0],.5);lamp(t,0,6.2,0,2.1,i%2?'#3f8f96':'#7a4fa8',1);lamp(t,.3,8.7,.2,1.35,i%2?'#5fb4b0':'#a06ac8',1.1)});

 // ── Houses and towers ──
 // Each starts to come down when the rider is about 160 metres before it, a little too
 // far at first and then back. The towers take their time.
 const fall=.011,rise=.013,out=u=>{if(u<=0)return 0;if(u>=1)return 1;const v=u**1.5-1;return 1+2.1*v*v*v+1.1*v*v};
 const towers=[[.5690,-27,.82,0],[.5742,-25.5,1.04,2],[.5795,-31,.9,3],[.5846,-25.5,1.05,1],[.5905,-31,.86,2],[.5962,-26,1,0],[.5684,42,.72,3],[.5738,49,.78,1],[.5796,31,.62,0],[.5880,25.5,1.05,3],[.5936,32,.88,2],[.5978,26,1,1]]
  .map(([q,x,size,tint])=>({q,x,size,tint,at:at(q,x),yaw:road.yaw(q),start:q===.5846?2.5435:q===.588?2.5445:2+q-.03}));
 const homes=[];
 for(const [x,step,first] of [[24.5,.00238,.5682],[43,.00262,.5676],[61,.0031,.5688]])for(const d of [-1,1])for(let q=first;q<far-.001;q+=step){
  // Room for a tower, and a free view of the ladder.
  if(towers.some(one=>one.x*d>0&&abs(one.q-q)*5453<11*one.size&&abs(abs(one.x)-x)<12)||d>0&&(x>30?q>.5715&&q<.5865:q>.5728&&q<.5845))continue;
  const n=homes.length,side=d*(x+3*(wild(n,1)-.5));
  homes.push({at:at(q,side),yaw:road.yaw(q)-d*(.75+.35*wild(n,2)),wide:.86+.34*wild(n,3),tall:(x<30?.95:1.1)+.55*wild(n,4),tint:floor(4*wild(n,5)),start:2+q-.0295+.0045*wild(n,6)});
 }

 // ── What moves ──
 const things=puppets(k,city,'Bridge, boats and ladder');
 // The bridge between two galleries is laid plank by plank, from the left.
 const [A,B]=[towers[3],towers[9]].map((one,i)=>{const v=new Vector3(...one.at);v.y-=gallery*one.size;return v});
 {const along=new Vector3().subVectors(B,A).setY(0).normalize().multiplyScalar(7.2);A.add(along);B.sub(along)}
 const planks=18,span=A.distanceTo(B),turn=Math.atan2(B.x-A.x,B.z-A.z),step=span/planks,over=(u,v)=>v.lerpVectors(A,B,u).setY(mix(A.y,B.y,u)+2.2*4*max(0,u*(1-u)));
 const plank=things.add((t,i)=>{const p=(x,y,z)=>[x,y,z];t.face(i%2?'#6a5aa2':'#7f6dbc',p(-1.8,0,0),p(1.8,0,0),p(1.8,0,step*.94),p(-1.8,0,step*.94));for(const d of [-1.8,1.8]){t.face(0xf0eaff,p(d,0,0),p(d,0,step),p(d,-.4,step),p(d,-.4,0));t.face(0xf0eaff,p(d,-2.3,0),p(d,-2.3,step),p(d,-2.6,step),p(d,-2.6,0));t.beam(0xf0eaff,p(d,0,0),p(d,-2.5,0),.16)}if(i%3===1)lamp(t,(i%2?1:-1)*1.8,-3.1,0,.4,i%2?pale:lilac,1.3)},planks);
 // Boats like a slice of moon. They go our way for a while.
 const boats=[0,1,2].map(i=>{const node=k.node(city,0,0,0,'Boat of Undertow');node.rotation.order='YXZ';return {node,i}});
 const hull=things.add((t,i)=>{
  const rib=(z,w,y)=>[[-w,y,z],[0,y-1.1,z],[w,y,z]],ribs=[[-5.2,.1,2.6],[-3.4,1.2,.9],[0,1.7,.5],[3.4,1.2,.9],[5.2,.1,2.6]].map(([z,w,y])=>rib(z,w,y)),c=[0xd8ccff,0x9fd8ea,0xf0b8dc][i%3];
  for(let j=1;j<5;j++)for(const n of [0,1])t.face(n?c:[c,c,slate,slate],ribs[j-1][n],ribs[j][n],ribs[j][n+1],ribs[j-1][n+1]);
  t.beam(bark,[0,2.4,5],[0,5,5.6],.16);lamp(t,0,5.4,5.7,.6,pale,1.3);t.face('#5a4c90',[-1.2,.7,-2.6],[1.2,.7,-2.6],[1.2,.7,2.6],[-1.2,.7,2.6]);
 },boats.length);
 for(const {node,i} of boats){
  people.stand(node,[0,.7,-2],0,(t,p,act,one)=>act.do('crank',one.phase+t/1.9),{flip:true,from:cut,to:gone,first:true});
  people.stand(node,[0,.7,1.4],PI,(t,p,act,one)=>{act.look=i%2;act.do(i%2?'aloft':'wave',one.phase+t/(i%2?4:1.2))},{flip:true,from:cut,to:gone,wear:i%2?[1]:[],first:true});
 }
 // The ladder. Its foot stands on the terrace of the last house, in the frame of
 // that house, and its head reaches the ceiling above it.
 // The house stands on the slope of the road, so its roof is a little lower than its number.
 const roof=26+course.point(.593,57).p.y-road.frame(.593).y,foot=road.at(.593,44,roof+.1,56),climb=at(.593-56/course.length,44)[1]-foot[1];
 const ladder=things.add(t=>{for(const d of [-1.1,1.1])t.beam('#c9bcf4',[d,0,0],[d,climb+1,0],.3);for(let y=.7;y<climb+.6;y+=1.05)t.beam('#c9bcf4',[-1.1,y,0],[1.1,y,0],.22);lamp(t,-1.8,1.6,.3,.5,'#ffd9a0',1.2)});
 const lay=road.yaw(.593),down=p=>1-ease((p-2.5445)/.0105);
 // The house does not drift, only what hangs above it.
 const firm=k.node(layer,0,0,0,'On the last roof');firm.userData.dynamic=true;
 folk.tidewall.stand(firm,foot,lay+PI,(t,p,act,one)=>{const u=ease((p-2.557)/.021),on=ease((p-2.555)/.002);act.at.position.y+=.4*on+(climb-4)*u;act.at.position.x+=.7*sin(lay);act.at.position.z+=.7*cos(lay);act.do('aloft',one.phase+t/4,'climb',one.phase+paces('climb',(climb-4)*u,one.tall),on)},{from:cut,to:2.602,first:true});
 folk.tidewall.stand(firm,road.at(.593,47.2,roof,57.5),lay-1.2,(t,p,act,one)=>act.do('aloft',one.phase+t/3.4),{from:cut,to:2.602,first:true});
 folk.tidewall.stand(firm,road.at(.593,40.2,roof,58.5),lay+.9,(t,p,act,one)=>act.do('beckon',one.phase+t/1.3),{from:cut,to:2.602,first:true});
 folk.tidewall.stand(firm,road.at(.593,37.6,roof,57),lay+.4,(t,p,act,one)=>act.do('hug',one.phase+t/3.2),{from:cut,to:2.602});
 for(const [d,clip,beat] of [[-2.7,'haul',2.2],[2.9,'lend',3]])people.stand(city,road.at(.593,44+d,roof+.1+climb,56.6),lay-d*.35,(t,p,act,one)=>act.do(clip,one.phase+t/beat),{flip:true,from:cut,to:2.602,first:true,size:3});

 // ── The people ──
 const quay=(q,x,yaw,clip,beat,{lit=0,wear=[],size=3}={})=>people.stand(city,at(q,x),road.yaw(q)+yaw,(t,p,act,one)=>{act.look=lit;act.do(clip,one.phase+t/beat)},{flip:true,wear,size,from:cut,to:2+q+.004});
 for(const [q,x,yaw,clip,beat,o] of [
  [.5674,-12.6,.3,'wave',1.2],[.5682,12.8,-.3,'aloft',4,{lit:1}],[.5700,-13.4,.4,'point',2.6],[.5706,-11.8,.1,'wave',1.25],[.5722,12.4,-.3,'cheer',1.4],[.5738,-12.8,.3,'aloft',4.2,{lit:1}],[.5752,13,-.2,'wave',1.2],[.5764,11.6,-.5,'beckon',1.3],
  [.5782,-12.6,.3,'cheer',1.35],[.5800,13,-.3,'wave',1.2],[.5814,-13.2,.2,'hug',3.2],[.5828,12.4,-.2,'aloft',4,{lit:1}],[.5850,-12.4,.3,'wave',1.25],[.5866,12.8,-.4,'point',2.5],[.5892,-13,.3,'aloft',4.1,{lit:1}],[.5910,12.6,-.3,'wave',1.2],[.5936,-12.6,.3,'cheer',1.4],[.5955,12.8,-.3,'wave',1.25]])quay(q,x,yaw,clip,beat,o);
 // On the galleries, close enough to see their faces. They stand in a ring on the
 // paving before there is a tower, and ride down on it.
 for(const [i,...list] of [[0,[.4,'wave',1.2],[1.3,'aloft',4]],[1,[.5,'cheer',1.35],[1.2,'wave',1.2],[-.3,'aloft',4.1]],[2,[.7,'wave',1.25]],[3,[.3,'wave',1.2],[-.5,'aloft',4]],[4,[.8,'cheer',1.4]],[5,[.6,'wave',1.2],[1.3,'aloft',4]],[8,[-.6,'wave',1.2]],[9,[-.4,'aloft',4],[.5,'wave',1.25]],[10,[-.8,'wave',1.2]],[11,[-.5,'cheer',1.4],[-1.3,'aloft',4.2]]]){
  const one=towers[i],{yaw,size}=one;
  for(const [a,clip,beat] of list){const w=yaw+a,r=5.7*size;people.stand(city,[one.at[0]+r*sin(w),one.at[1],one.at[2]+r*cos(w)],w,(t,p,act,me)=>{act.at.position.y-=(gallery+.05)*size*out((p-one.start)/rise);act.look=clip==='aloft'?1:0;act.do(clip,me.phase+t/beat)},{flip:true,from:cut,to:2+one.q+.004,wear:clip==='aloft'?[1]:[],first:true})}
 }
 // They come out of the round rooms at both ends and meet above the road.
 const spotOn=new Vector3();
 for(let i=0;i<6;i++)people.stand(city,[0,0,0],0,(t,p,act,one)=>{
  const left=i%2===0,arrive=.5+(left?-1:1)*(.045+.075*floor(i/2)),go=ease((p-2.5615-.0008*i)/.0125),u=mix(left?-.12:1.12,arrive,go);
  over(u,spotOn);act.at.position.set(spotOn.x+(i%3-1)*.7*cos(turn),spotOn.y,spotOn.z-(i%3-1)*.7*sin(turn));
  act.at.rotation.y=go<1?turn+(left?0:PI):road.yaw(.586)+(left?.35:-.35);
  if(go<1)act.do('jog',one.phase+(left?1:-1)*paces('jog',u*span,one.tall));else{act.look=i%3===0?1:0;act.do(i%3===0?'aloft':'wave',one.phase+t/(i%3===0?4:1.2))}
 },{flip:true,from:2.5615+.0008*i,to:2.592,wear:i%3===0?[1]:[],first:true});

 // ── The piece that broke off ──
 {const g=k.node(city,...at(.6168,-80,60));g.rotation.order='YXZ';g.rotation.set(.1,road.yaw(.6168)+.4,PI+.2);
  const bit=new Section();
  crust(bit,ringOf(0,0,0,27,9,.3,.8).map(([x,,z],i)=>[x*(1+.3*(wild(i,90)-.5)),z*(1+.3*(wild(i,91)-.5))]),0,{paving:['#51467f','#352c5a'],kerb:'#8f7cd0',earth:0x6a5aa2,rock:slate,deep:night,down:26,seed:7});
  for(const [x,z,yaw,size] of [[-13,-7,.5,1.1],[-3,-11,.2,1.35],[8,-9,-.3,1],[15,-1,-.8,1.15],[-15,5,1,.9]])put(bit,k,g,[x,0,z],yaw-PI/2,house,{scale:size});
  for(const [x,z] of [[-6,3],[5,5]])put(bit,k,g,[x,0,z],0,t=>{t.beam(bark,[0,0,0],[0,4.8,0],.24);lamp(t,0,5.8,0,.7,pale,1.3)});
  g.updateWorldMatrix(true,false);k.faces(g,bit);shadeless(g,true);
  for(const [x,z,clip,beat] of [[-1,6,'aloft',4],[4,9,'wave',1.2],[-9,8,'wave',1.25]])people.stand(g,[x,0,z],0,(t,p,act,one)=>{act.look=clip==='aloft'?1:0;act.do(clip,one.phase+t/beat)},{flip:true,wear:clip==='aloft'?[1]:[],from:cut,to:2.621,size:3});
 }

 k.faces(city,s);shadeless(city,true);things.build();
 const one=draw=>{const t=new Section();draw(t);return t};
 const rowsOf=flock(k,city,one(house),homes.length,'Houses of Undertow',{tinted:true}),tall=flock(k,city,one(tower),towers.length,'Towers of Undertow',{tinted:true});
 homes.forEach((h,i)=>rowsOf.tint(i,tints[h.tint]));towers.forEach((h,i)=>tall.tint(i,tints[h.tint]));
 // The river: along the ceiling towards us, over the edge, and up.
 const bed=[];
 for(let i=0;i<=16;i++){const q=mix(far-.0004,near+.0002,i/16);bed.push([at(q,-8.6,high+.6),at(q,8.6,high+.6),0])}
 for(const [back,y,w,wide] of [[1.6,.5,.25,8.7],[3.6,2.6,.7,8.9],[5.4,8,1,9.3],[6.7,16,1,9.8],[7.7,25,1,10.4],[8.5,35,1.35,11],[9.1,46,2,11.8]])bed.push([at(near,-wide,high+y,back),at(near,wide,high+y,back),w]);
 const river=stream(city,bed,'The river that falls up',{deep:0x174a72,glint:0x54c4e4,foam:0xccf2ff});
 const glow=[spot('#8fe4ff',70,city),spot('#b99cff',64,city)],shine=new Color(),lamps=[rowsOf,tall].map(set=>set.meshes[1]);
 glow[0].position.set(...road.at(.5765,-4,20));glow[1].position.set(...road.at(.5915,4,20));
 // It drifts in while the lens is busy with the dark tower.
 const drift=new Vector3().subVectors(new Vector3(...road.at(.583,-72,high+36,-40)),new Vector3(...road.at(.583,0,high))),pose=new Object3D();
 return {root:city,towers,river,update(t,p,haze){
  city.visible=p>=underSpan[0]&&p<underSpan[1];
  if(!city.visible)return;
  city.position.copy(drift).multiplyScalar(1-ease((p-2.487)/.056));
  const here=p>=cut&&p<gone;
  things.node.visible=here;river.mesh.visible=p<gone;
  for(const mesh of [...rowsOf.meshes,...tall.meshes])mesh.visible=here;
  river.set(t,(river.long+20)*ease((p-2.496)/.062));if(haze)river.uniforms.haze.value.copy(haze);
  if(here){
   homes.forEach((h,i)=>{
    const a=rowsOf.at,u=out((p-h.start)/fall);
    a.position.set(h.at[0],h.at[1]+.4,h.at[2]);a.rotation.set(0,h.yaw+PI/2,PI);a.scale.set(h.wide,max(.02,u)*h.tall,h.wide);rowsOf.put(i);
    lamps[0].setColorAt(i,shine.setScalar(.34+.66*ease((p-h.start-fall*.8)/.0024)));
   });
   towers.forEach((h,i)=>{
    const a=tall.at,u=out((p-h.start)/rise);
    a.position.set(...h.at);a.rotation.set(0,h.yaw,PI);a.scale.set(h.size,max(.01,u)*h.size,h.size);tall.put(i);
    lamps[1].setColorAt(i,shine.setScalar(.34+.66*ease((p-h.start-rise*.8)/.0024)));
   });
   rowsOf.done();tall.done();
  }
  if(things.node.visible){
   const {at:a}=things;
   for(let i=0;i<planks;i++){
    const v=ease((p-2.5575-.00026*i)/.0022);
    if(v<=0){things.hide(plank+i);continue}
    over(i/planks,pose.position);over((i+1)/planks,spotOn);
    a.position.copy(pose.position);a.rotation.set(-Math.asin((spotOn.y-pose.position.y)/step)+1.5*(1-v),turn,0);a.scale.setScalar(1);things.put(plank+i);
   }
   for(const {node,i} of boats){
    const q=.5702+i*.007+.28*(p-2.548),x=[-2.6,2.8,-1.4][i];
    road.set(node.position,road.frame(floor(q*2e4)/2e4),x,high+.5+.16*sin(t*1.1+i*2));
    // Between two steps of the table the boat keeps moving.
    {const e=(q-floor(q*2e4)/2e4)*course.length,f=road.frame(floor(q*2e4)/2e4);node.position.x+=f.fx*e;node.position.z+=f.fz*e}
    node.rotation.set(.04*sin(t*.9+i),road.yaw(floor(q*2e4)/2e4)+PI,PI+.05*sin(t*1.3+i*2));things.follow(hull+i,node);
   }
   a.position.set(foot[0],foot[1]+(climb+1.4)*down(p),foot[2]);a.rotation.set(0,lay,0);a.scale.setScalar(1);things.put(ladder);
   things.done();
  }
  glow[0].power=.95*ease((p-2.544)/.008)*(1-ease((p-2.583)/.008));glow[1].power=.95*ease((p-2.558)/.008)*(1-ease((p-2.6)/.008));
 }};
}

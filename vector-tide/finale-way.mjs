// The way to him.
//
// The Ferrylights have shown ferries where to go all their lives, and they know what somebody
// needs who comes in low and fast through smoke. Two rows of lamps run over the slope to the
// place where he has to come down, and they are lit just ahead of him, one after another.
// Beside them two walls keep the way open, in front of ditches that were dug this morning.
//
// All of it lies under the flight (finale-flight.mjs) and is seen from his height. So it has to
// read as a drawing: lines of light, lines of earth, and what the day has left between them.
import {Matrix4,Quaternion,Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {at} from './finale-blows.mjs';
import {along,passes,smokes} from './finale-flight.mjs';
import {stands} from './finale-ground.mjs';
import {script} from './finale-scenes.mjs';
import {rand} from './tracks.mjs';
import {drill} from './war-drill.mjs';
import {things} from './war-litter.mjs';

const {abs,cos,max,min,sin,PI}=Math,TAU=PI*2;
// How far from the centre line he is when he is over that lap.
const path=q=>passes(q).x;
export const row={from:1.7722,to:1.8390,pairs:34};

export function theWay(stage){
 const d=drill(stage),next=rand(931),{ground}=stage,on={};
 // --- the lamps ---
 // They look towards the smoke he comes out of. The lamp is dark until it is their turn, goes
 // up before he is there, and follows him. Where he leaves the road there is room for one row.
 for(let i=0;i<row.pairs*2;i++){
  const q=row.from+(row.to-row.from)*(i+.5*next())/row.pairs/2,side=i%2?1:-1,{S,x}=passes(q,on),out=x+side*(7.4+2.8*next());
  if(out<ground.edge(q)+5)continue;
  const p=stage.add('ferry',i%9===4?'leaders':'poles',i*5+2,q,out,[q-.009,path(q-.009)]),T=S-1.25+.3*next();
  p.idle(-99,i%3?'ready':'stand');p.lit=T+.15;
  p.act(T,'raise',{mix:.3,rate:1.3});
  p.idle(S+.4+.35*next(),i%4===1?'cheer':'held',{face:[q+.012,path(q+.012)],over:.8,mix:.4});
 }
 // --- who keeps it open ---
 for(const [q,x,n,seed,crash,shove] of [[1.8122,97,11,941,64.15,65],[1.8268,102,10,942,64.75,65.6]]){
  const wall=d.wall({at:[q,x],face:90,n,gap:3,bow:1.4,seed,leader:[-6.4,5]});
  d.charge(wall,{crash:i=>crash+.06*abs(i-(n-1)/2),shove,steps:2,far:34,seed:seed+10,flying:.5,over:[2]});
 }
 // Behind those who run at them more of them stand and ring. When he is over them they have
 // had enough.
 for(const [q,x,count,seed,T] of [[1.8142,130,15,951,65.7],[1.8308,132,14,952,66.2]]){
  const pack=d.mob({at:[q,x],face:-90,count,deep:9,wide:19,seed,leaders:2});
  for(const p of pack)p.go(T+.9*next(),next()<.7?'limp':'rush',...stage.from(p.q,p.x,p.yaw+PI+.7*(next()-.5),16+12*next()),{ease:1});
 }
 // One of the belfries didn't get any further than this.
 const tower=stage.add('cantor',1,0,1.8224,134,stage.facing(1.8224,134,-20),1.3);tower.act(-90,'topple');tower.dark=-99;
 stage.event('fire',40,1.8238,124,{until:90,size:1.5,bare:true});
 // --- who goes the same way on foot ---
 d.column({path:[[1.8000,77],[1.8170,80],[1.8330,78]],files:3,ranks:8,clip:'jogging',at:58.4,seed:953,ease:1,step:false,fan:1.2,role:r=>r%3?'poles':'haulers'});
 d.wagon(1,{path:[[1.8020,40],[1.8240,40]],at:57,crew:3,seed:955});
 d.carry({from:[1.8290,43],to:[1.8310,34],at:63.4,seed:954});d.aid({at:[1.8330,72],face:10,T:65,seed:956});
 // High up, where the slope ends, they have waited for this since the morning. On the stretch
 // before it the fight is over, and one company after another turns round to him.
 for(const [q,x,files,seed,rows=2] of [[1.8040,150,8,957],[1.8200,160,9,958],[1.8350,152,8,959],[1.7672,118,9,960,3],[1.7752,146,10,961],[1.7768,112,7,962,3],[1.7866,140,9,963]])
  d.watch({at:[q,x],face:-90,rows,files,gap:[4.2,4.6],seed,holes:.15,raise:(r,c,wild)=>passes(q).S-.5+.15*abs(c-files/2)+.3*wild()});
 // Nobody has told these that it is over. They stand where they were left, and wait for a note.
 for(const [q,x,count,seed] of [[1.7712,82,9,964],[1.7826,116,11,965]])d.mob({at:[q,x],face:200,count,deep:7,wide:12,seed,leaders:1});
 // What the smoke comes out of that he goes through (the first of these fires is older).
 for(const [q,x,,size] of smokes.slice(1))stage.event('fire',40,q,x,{until:90,size:1.25*size,clean:true});

 // --- what he does to the ground ---
 // He is fast enough to lift the dust off both sides of the road. It is thin and it lies low:
 // what counts is that it follows him.
 const thin=[.24,.17,.17];
 for(let S=60.1;S<63.8;S+=.09){
  along(S,on);
  for(const side of [-1,1])stage.event('fan',S+.1,on.q,side*(ground.edge(on.q)+3+2*next()),{yaw:stage.heading(on.q)-side*PI/2,arc:.8,n:2,clods:0,size:1+.5*next(),speed:13,life:1.2,rgb:thin,dense:.3});
 }
 // Then he comes down, and the closer the flames are to it, the more of it flies.
 for(let S=66.7,i=0;S<69.2;S+=.1,i++){
  const {q,x}=along(S,on),near=min(1,max(0,(S-66.7)/2)),side=i%2?1:-1;
  stage.event('fan',S+.05,q,x+3*side,{yaw:stage.heading(q)-side*(PI/2+.5),arc:.9,n:3,clods:i%5?0:2,size:.9+.4*near,speed:10+8*near,life:1.1,rgb:thin,dense:.34});
 }
 const {put}=script(stage,stands[7]);
 put('quake',at.suit,26.5,1.5,{n:11,size:.8,clods:9,life:1.1});put('ring',at.suit,26.5,1.5,{power:.8,n:4});
}

// --- what lies there ----------------------------------------------------------------------

// Each ditch from one end to the other, as [lap, metres from the centre line].
const ditches=[
 [[1.8046,86],[1.8066,89.6],[1.8086,86.4],[1.8106,89.8],[1.8126,86.6],[1.8146,89.8],[1.8162,87]],
 [[1.8206,91.6],[1.8226,95],[1.8246,91.8],[1.8266,95.2],[1.8286,92],[1.8302,95]],
 [[1.7946,104],[1.7962,108],[1.7982,105],[1.8000,109]],
 [[1.7634,98],[1.7650,102],[1.7668,98.4],[1.7686,102.4],[1.7702,99]],
 [[1.7738,94],[1.7756,98],[1.7774,95],[1.7792,99]]
];
// Where the rest lies: from, to, how far out, how much of it.
const beds=[[1.7620,1.7895,48,166,36],[1.7895,1.8400,26,148,46],[1.8400,1.8500,62,132,12]];
// Metres across, metres up: the earth they threw out lies on both sides of it.
const cut=[[-3.4,-.3],[-2.05,.95],[-1.2,.72],[-.95,.07],[.95,.07],[1.2,.85],[2.15,1.2],[3.7,-.3]];
const soil=[[0x4a3c47,0x53444f],[0x6d5a65,0x5f4e59],[0x352a34,0x2b202a],[0x1c141d,0x231a24],[0x352a34,0x2e232d],[0x77636b,0x67555f],[0x4a3c47,0x443641]];
const wicker=[0x7d6750,0x6b5442,0x8a7258,0x5b4538];
// A basket as high as a chest, full of earth.
function basket(s,next){
 const n=6,h=.7+.14*next(),turn=next()*TAU,ring=(y,r)=>Array.from({length:n},(_,i)=>{const a=turn+i/n*TAU;return [r*cos(a),y,r*sin(a)]}),low=ring(-.12,.33),mid=ring(h*.5,.4),top=ring(h,.37);
 for(let i=0;i<n;i++){const j=(i+1)%n;s.face(wicker[i%4],low[i],low[j],mid[j],mid[i]);s.face(wicker[(i+2)%4],mid[i],mid[j],top[j],top[i])}
 const heap=[.08*(next()-.5),h+.13,.08*(next()-.5)];for(let i=0;i<n;i++)s.face(i%2?0x5a4953:0x6d5a65,top[i],top[(i+1)%n],heap);
}
const lying={...things,
 // A hole that a shell has made a moment ago.
 ember(s,next){
  things.crater(s,next);
  for(let i=0;i<6;i++){const a=next()*TAU,r=.12+.42*next(),w=.07+.09*next(),x=r*cos(a),z=r*sin(a);s.face(['#ff7a2c','#ffb45a','#d8421c'][i%3],[x-w,.06,z-w*.6],[x+w,.07,z-w*.2],[x+w*.2,.13,z+w])}
 }
};
const sorts=['ember','bell','ember','crater','shard','fork','ember','shield','pole','bell','crater','wheel','ember','lamp','shard'];
// Drawn into the ground like everything in war-litter.mjs, but with a sequence of its own, so
// that nothing that lies elsewhere has to move.
export function spoil(store,stage){
 const {ground}=stage,next=rand(9311),up=new Vector3(0,1,0),p=new Vector3(),here=new Vector3(),turn=new Quaternion(),own=new Quaternion(),size=new Vector3(),matrix=new Matrix4(),dug=[];
 const lay=(s,q,x,scale,{sink=0,tip=0}={})=>{
  const normal=ground.place(q,x,here);here.y-=sink;
  turn.setFromUnitVectors(up,normal).multiply(own.setFromAxisAngle(up,next()*TAU));
  if(tip)turn.multiply(own.setFromAxisAngle(p.set(1,0,0),tip));
  store.stamp(q,s,matrix.compose(here,turn,size.setScalar(scale)));
 };
 for(const line of ditches){
  const rows=[];
  for(let i=0;i<line.length-1;i++)for(let k=0;k<(i===line.length-2?3:2);k++){
   const w=k/2,q=line[i][0]+(line[i+1][0]-line[i][0])*w,x=line[i][1]+(line[i+1][1]-line[i][1])*w;
   // Straight across in the middle of a leg, half way round at a corner.
   const a=k?line[i]:line[max(0,i-1)],b=line[i+1],yaw=stage.bearing(...a,...b),end=(i===0&&k===0)||(i===line.length-2&&k===2);
   dug.push([...stage.flat(q,x,p).toArray()]);
   rows.push({q,at:cut.map(([o,y])=>{
    const [cq,cx]=stage.from(q,x,yaw,0,-o*(.92+.16*next()));ground.place(cq,cx,p);
    return [p.x,p.y+(end?min(y,.05):y*(.8+.4*next())),p.z];
   })});
   // Baskets where it looks at the enemy. Some are missing, and one has rolled out.
   if(!end&&next()<.8){
    const s=new Section(),fallen=next()<.16,[bq,bx]=stage.from(q,x,yaw,(next()-.5)*1.4,-(fallen?5:2.5));
    basket(s,next);lay(s,bq,bx,3.4,fallen?{sink:-.9,tip:PI/2}:{sink:-.35});
   }
  }
  for(let i=1;i<rows.length;i++)for(let j=0;j<cut.length-1;j++){
   const a=rows[i-1],b=rows[i],tone=store.rgb(soil[j][(i+(next()<.3?1:0))%2]);
   store.face(a.q,a.at[j],b.at[j],b.at[j+1],tone);store.face(a.q,a.at[j],b.at[j+1],a.at[j+1],tone);
  }
 }
 // Nothing lies where somebody stands or runs, and the way itself is clear.
 const taken=[];
 for(const scene of stage.scenes)for(const part of scene.parts)if(part.list&&part.side>0)for(const a of part.list)for(const w of a.span>0?[0,.25,.5,.75,1]:[0]){
  const q=a.q+a.dq*w;if(q>1.758&&q<1.854){stage.flat(q,a.x+a.dx*w,p);taken.push([p.x,p.z,part.upright?9:part.kind==='cantor'?400:40])}
 }
 for(const [x,,z] of dug)taken.push([x,z,60]);
 const free=(q,x,room)=>{
  if(abs(x-path(q))<11.5+room&&q>1.77)return false;
  stage.flat(q,x,p);return taken.every(([a,b,r])=>(a-p.x)**2+(b-p.z)**2>r+room*room);
 };
 const drop=(name,q,x,scale)=>{const s=new Section();lying[name](s,next);lay(s,q,x,scale);stage.flat(q,x,p);taken.push([p.x,p.z,30])};
 for(const [name,q,x,scale] of [['wreck',1.8020,90,4.2],['wreck',1.8182,108,4.4],['wreck',1.8366,96,4.2],['bell',1.8186,96,4.6],['bell',1.8058,120,5],['wreck',1.7806,132,4.4],['wreck',1.7664,82,4]])if(free(q,x,2))drop(name,q,x,scale);
 for(const [from,to,near,far,count] of beds)for(let i=0,tries=0;i<count&&tries<count*20;tries++){
  const q=from+(to-from)*next(),x=near+(far-near)*next();
  if(x<ground.edge(q)+6||!free(q,x,1.6))continue;
  drop(sorts[i%sorts.length],q,x,3.2+1.3*next());i++;
 }
}

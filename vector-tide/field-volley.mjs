// Silt Union fire teams break for the next bit of cover. The machines
// unfold on the high ground and drop down in twos and threes. Leave a clear
// strip wherever a rescue or one of the big machines needs the foreground.
import {rand} from './tracks.mjs';

const blue=[.19,.75,1],red=[1,.15,.044];
export function exchange(stage,q,x,seed,{time=stage.clock.at(q)-2,width=24,depth=46,count=6}={}){
 const random=rand(seed),side=Math.sign(x),pair=stage.frame(q,x,90);
 const base=pair.at(4),high=pair.at(depth);
 (stage.scene.cover??=[]).push(base);
 for(let i=0;i<count;i++){
  const z=(i+.5-count*.5)*width/count,offset=(random()-.5)*2;
  const here=pair.at(-random()*5,z+offset),out=pair.at(depth+random()*14,z*1.5+offset);
  const delay=random()*1.6,T=time+delay;
  const guard=stage.add('ferry',i===1?'leaders':i%3?'poles':'wardens',i+seed,...pair.at(-random()*6,z-25),out);
  const skid=stage.add('choir','forks',seed+i,...out,here);
  guard.mate=skid;skid.mate=guard;
  guard.rank=skid.rank=guard.seed;
  guard.idle(-99);guard.arrive(T-1.2,'storm',...here,{ease:2});
  guard.idle(T-1.2,'ready',{face:out,mix:.28});
  skid.idle(-99);
  const end=pair.at(depth*.59+random()*9,z+random()*3);
  skid.arrive(T+.6,i%2?'rush':'swarm',...end,{ease:2});
  skid.idle(T+.6,'loom',{face:here});
  guard.idle(T+1,'brace',{mix:.17});
  guard.idle(T+1.88,'ready',{mix:.4});
  if(i%3===0){
   skid.act(T+2.44,'hurled',{span:1.34,to:pair.at(depth*.84,z+2)});
   stage.event('thud',T+3.74,...pair.at(depth*.84,z+2),{size:1,clods:4,n:5});
  }else{
   skid.act(T+2.43,'toll');
   skid.go(T+3.7,'limp',...pair.at(12+5*random(),z+1.5),{ease:3});
  }
  if(i%2===1)guard.go(T+3.38,'jogging',...pair.at(-2,z+28),{ease:1});
  // Use the actual position on the slope at either end of each shot.
  const ping=(at,from,to,colour,span)=>{
   const a=from.locate(at),b=to.locate(at+span);
   stage.event('pulse',at,a.q,a.x,{h:4.1,span,rgb:colour,to:[b.q,b.x,3.9],size:1.04});
  };
  if(i%2===0)ping(T-.8,guard,skid,blue,.56);
  ping(T+.65,skid,guard,red,.42);
  ping(T+2.04,guard,skid,blue,.4);
 }
 // The gun carrier comes over the rim, then brakes. Its muzzle points down
 // the slope towards the plates the defenders are sheltering behind.
 if(seed%2){
  const gun=stage.add('clapper',1,0,...pair.at(depth+40,-9),base,3.95);
  gun.idle(-99);gun.arrive(time,'prowl',...high,{ease:2});
  gun.idle(time,'paw',{face:base});
  stage.event('pulse',time+.1,...high,{h:4.65,span:.71,to:[...base,2.3],rgb:red,size:1.75});
  stage.event('quake',time+.81,...base,{size:.94,clods:7,n:9});
 }
 if(seed%2===0)stage.event('fire',time-8,q,x+side*17,{until:time+12,size:2.22});
}

// Several separate landing sites. Each group gets its own direction, speed
// and time to break cover, even where two groups are close to one another.
export function sector(stage,sites,seed){
 for(const [i,[q,x,count=6]] of sites.entries()){
  exchange(stage,q,x,seed+i,{count,width:count*4.6});
  // Spread the reserve around different pieces of high ground. A few break
  // away to carry the line to the next wreck while the others cover them.
  const random=rand(seed*719+i),side=Math.sign(x),up=93+24*random(),S=stage.clock.at(q)-5;
  const f=stage.frame(q,side*up,90);
  for(let k=0;k<4;k++){
   const enemy=k%2,centre=(enemy?38:-13)+random()*14,z=(k-1.5)*27+random()*12;
   for(let j=0;j<7;j++){
    const from=f.at(centre+random()*13,z+j*3.3),to=f.at(centre+(enemy?-28:25),z+j*3.7+3);
    const p=stage.add(enemy?'choir':'ferry',enemy?'forks':j%2?'haulers':'poles',j+i,...from,to,3.45+random()*.55);
    p.rank=p.seed;p.idle(-99);
    const start=S+random()*4,end=p.go(start,enemy?'rush':'storm',...to,{ease:3});
    p.idle(end,enemy?'loom':'ready');
    if(j%3===0){
     const target=f.at(centre+(enemy?-43:46),z+random()*22);
     stage.event('pulse',end+.1,...to,{h:4.5,span:.61,to:[...target,3],rgb:enemy?red:blue,size:1.5});
    }
   }
  }
  if(i%2===0){
   const entry=S-3,point=(delay,offset,out,h)=>[entry+delay,q+offset,side*out,h];
   stage.fly('rasp',i%2,6.4,[point(0,.025,125,112),point(4,.012,95,62),point(7,.004,93,26),point(10,-.008,129,36),point(14,-.03,164,79)],[[0,'glide'],[entry+3,'stoop'],[entry+8,'glide']]);
  }
 }
}

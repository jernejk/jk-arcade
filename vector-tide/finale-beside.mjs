// What happens right beside the road while the rider drives through the last battle, and up
// on the ridge while the storm gathers.
//
// An upright phone sees the ground beside the rail only from forty metres on, so the drives
// looked empty there although the hills were full. Scenes with `tall` are for that screen
// alone. They are small ones, two to five people each, and every one of them is finished
// before the rider has gone past.
import {drill} from './war-drill.mjs';
import {rand} from './tracks.mjs';

// --- the ridge, 1.549 to 1.606 -------------------------------------------------------------

// Above the lamps on the slope a wall holds, and what lets go on the crest breaks on it: the
// first shields before the hammer is home, and they throw it back just before the storm answers.
export function theRidge(stage){
 const d=drill(stage),ridge=d.wall({at:[1.5932,115],face:62,n:12,seed:271,gap:3.05,bow:1.8});
 d.charge(ridge,{crash:i=>39.3+.09*i,shove:41.2,steps:2,far:42,seed:272,flying:.45,holes:.1,over:[4,8]});
 for(const [k,v] of [11,0,-11].entries())stage.event('quake',39.35+.4*k,...ridge.f.at(6,v),{n:3,size:.7,clods:8});
}

// --- by the rail ------------------------------------------------------------------------------

// Whoever stands here looks after the ones who go on.
function lookout(stage,q,x,i,{role='poles',clip='ready',to,cheer}={}){
 const p=stage.add('ferry',role,i,q,x,to?stage.bearing(q,x,...to):stage.facing(q,x,20));
 p.idle(-99,clip);
 if(cheer!==undefined)p.idle(cheer,'cheer',{mix:.35,rate:.8});
 return p;
}
// 1.495 to 1.549: before and after the great belfry comes down.
export function byTheRailOne(stage){
 const d=drill(stage),next=rand(281);
 // Until the ground jumps they are at it on both sides.
 for(const [q,x,face,from,until,seed,role] of [[1.5078,21.5,160,28.6,32.6,282,'poles'],[1.5112,-21,200,29.4,32.8,283,'wardens'],[1.5146,22.5,150,30,32.9,284,'wardens'],[1.5196,-20.5,170,30.6,33,285,'poles'],[1.5204,21.5,190,30.8,33,286,'poles']])
  d.bout({at:[q,x],face,from,until,seed,role,far:13,open:.7});
 d.aid({at:[1.5172,-21.5],face:0,T:31.4,seed:287});
 // Three with a chain between them come round the end of a shield that nobody expected.
 const gate=d.wall({at:[1.5262,22.8],face:55,n:4,seed:288,gap:2.9,second:false,leader:false});
 d.charge(gate,{crash:i=>32+.12*i,shove:33.2,steps:2,far:20,seed:289,holes:0,flying:.8,reply:false});
 // It has come down. Those by the road stop, turn round to it, and can't keep quiet.
 for(const [i,[q,x]] of [[1.5300,20.5],[1.5312,24],[1.5342,-21.5],[1.5392,21],[1.5402,24.5],[1.5412,20.5],[1.5452,-20.5],[1.5462,-24],[1.5496,21],[1.5508,24.6]].entries())
  lookout(stage,q,x,i*5+2,{role:i%4===1?'wardens':i%4===3?'haulers':'poles',to:[1.5314,-50],cheer:33.6+.8*next()+.1*i});
 d.aid({at:[1.5368,20.5],face:0,T:34.2,seed:290,off:[1.5390,38]});
 // And the next ones are on their way, close behind each other along the rail.
 d.column({path:[[1.5380,-21],[1.5520,-21.5]],files:2,ranks:4,clip:'storm',at:33.9,seed:291,role:r=>r%2?'wardens':'poles',ease:1});
 d.column({path:[[1.5430,21],[1.5580,22]],files:2,ranks:3,clip:'storm',at:34.6,seed:292,role:r=>r%2?'poles':'haulers',ease:1});
}
// 1.674 to 1.721: the last push goes along with the rider.
export function byTheRailTwo(stage){
 const d=drill(stage);
 for(const [q,x,face,from,until,seed,role] of [[1.6962,21,160,55.4,58.6,295,'poles'],[1.6998,-21.5,190,55.8,59,296,'wardens'],[1.7034,21.5,150,56.4,59.4,297,'wardens'],[1.7060,-20.5,170,56.8,59.6,298,'poles'],[1.7226,-21,180,58.4,61.4,299,'poles'],[1.7262,21,170,58.8,61.6,300,'wardens']])
  d.bout({at:[q,x],face,from,until,seed,role,far:13,open:.7});
 // One stops for somebody who is down, in the middle of everything, and they go on together.
 d.aid({at:[1.6926,21.5],face:0,T:56,seed:301,off:[1.6980,30]});
 d.carry({from:[1.7100,-22],to:[1.7062,-26],at:57,seed:302});
}

export const beside=[
 ['The ridge in the storm',{from:1.5475,to:1.6135},theRidge],
 ['By the rail · where the belfry falls',{from:1.493,to:1.549,tall:true},byTheRailOne],
 ['By the rail · the last push',{from:1.674,to:1.7215,tall:true},byTheRailTwo]
];

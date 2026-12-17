(function(global){
'use strict';
// Physical longitudinal distance in world units. Beat indices are editorial stations, not metres.
const M=[[0,0],[135,1570],[260,3050],[520,5070],[710,5710],[978,8500],[1115,9840],[1200,10920]];
function interp(x, a,b){return a+(b-a)*x}
function map(x,src,dst){
 let i=1; while(i<M.length-1&&x>M[i][src])i++;
 const a=M[i-1],b=M[i];return interp((x-a[src])/(b[src]-a[src]),a[dst],b[dst]);
}
const route=p=>map(p,0,1), unroute=p=>map(p,1,0), L=route(1200);
const beats=[[
 [0,'assembly','Manhattan • The team assembles'],
 [46,'portal','New York • The sky opens'],
 [126,'bridges','New York • The streets clear'],
 [195,'sokovia','Sokovia • The city rises'],
 [293,'warning','Tony • A warning'],
 [362,'division','The team starts to fracture'],
 [445,'airport','Civil War • Airport divide'],
 [515,'forest','Wakanda • The last stand'],
 [582,'vision','Wakanda • Wanda holds Vision'],
 [595,'snap','Infinity War • The Snap'],
 [608,'dissolve','Wanda vanishes'],
 [633,'underpass','Drop under the suspended slab'],
 [675,'dust','The dust follows you'],
 [725,'chaos','The same city during the Snap'],
 [855,'city','Five years later • One train'],
 [1005,'dark','The dark straight'],
 [1135,'van','Endgame • Scott returns'],
 [1180,'hope','The time-heist idea is born']
]];
const WANDA={near:633,far:674,pose:655,top:69,depth:4,dissolveFrom:608,dissolveTo:631,halfWidth:.98};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const smooth=q=>{const x=clamp(q,0,1);return x*x*(3-2*x)};
const offset=()=>0;
const bend=world=>{const a=unroute(world);
 return 106*Math.sin(a*.011)+63*Math.sin(a*.018+.28)+26*Math.sin(world*.0033)+12*Math.sin(world*.0065+.46);
};
function track(world){const a=unroute(world);
 return {x:bend(world),h:11*Math.sin(world*.0014)+7*Math.sin(world*.0044)+12*Math.sin(a*.017)};
}
function grade(lap,world){const p=unroute(world);
 return -54*smooth((p-548)/140)+54*smooth((p-936)/190);
}
function slabNear(world){const p=unroute(world);return p>=WANDA.near&&p<WANDA.far;}
const pads=[[[1153,1156,0,.38],[1165,1169,-.42,.44],[1179,1183,.40,.56]].map(([a,b,x,w])=>({at:route(a),end:route(b),x,w,kind:'boost'}))];
function newRun(mode){return{mode,lap:0,pos:0,x:0,v:0,time:0,boostUntil:0,slow:false,done:false,steer:0,seen:new Set,events:[],cue:null,blocked:0};}
function fire(s,e,cb){if(s.seen.has(e[1]))return;s.seen.add(e[1]);s.cue=e;s.events.push({id:e[1],lap:0,pos:e[0],t:s.time});cb?.(e,s);}
function advance(s,dt,steer=0,cb){
 if(s.done)return;dt=clamp(dt,0,.045);s.time+=dt;const was=s.pos;
 if(was===0)fire(s,beats[0][0],cb);
 const p=unroute(was), scenic=s.mode!=='race';
 const hold=(p>=567&&p<693);
 const hit=pads[0].some(z=>z.at<=was&&was<z.end&&Math.abs(s.x-z.x)<=z.w);
 if(hit)s.boostUntil=s.time+1.32;
 const base=scenic?(hold?47:66):(hold?88:103);
 const target=(s.time<s.boostUntil?base*1.42:base);
 const before=s.x;
 s.steer+=(clamp(steer,-1,1)-s.steer)*Math.min(1,dt*11);
 s.x=clamp(s.x+s.steer*dt*(scenic?1.35:1.78),-.86,.86);
 if(Math.abs(s.x)>=.855&&Math.abs(s.steer)>.30){s.v*=Math.pow(.72,dt);if(Math.abs(before)<.855)s.blocked++;}
 s.v+=(target-s.v)*Math.min(1,dt*3.2);
 s.pos=Math.min(L,was+s.v*dt);
 for(const e of beats[0])if(route(e[0])>was&&route(e[0])<=s.pos)fire(s,e,cb);
 if(s.pos>=L){fire(s,[1200,'finish','A new hope • End of Lap 1'],cb);s.done=true;s.steer=0;s.v=0;}
}
const api={L,beats,stages:[[]],pads,clamp,track,grade,slabNear,WANDA,offset,newRun,advance,route,unroute};
if(typeof module!=='undefined')module.exports=api;global.Course=api;
})(globalThis);

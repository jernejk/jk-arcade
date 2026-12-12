// Pairs of forward route fraction and lane in metres. Each phrase closes on
// a harbour, stage or lookout. A reverse relay visits the same physical lights.
export const relayCities=['brisbane','maribor','celje','melbourne','sydney','asgard','atlantis','wakanda'];
export const relayNames=['River overture','Vineyard waltz','Crown of stars','Balloon glow','Whale song','Stag of stars','Golden spiral','Moonlit leap'];
const patterns={
 brisbane:[
  [.047,0],[.10,5],[.164,6],[.224,-4],[.285,0],
  [.365,6],[.431,4],[.491,-5],[.554,-6],[.619,4],
  [.687,6],[.75,-3],[.827,-6],[.882,-2],[.953,0]
 ],
 maribor:[
  [.044,0],[.096,-6],[.164,3],[.234,6],[.298,0],
  [.36,-6],[.433,4],[.506,6],[.569,-4],[.628,-5],
  [.685,5],[.765,-5],[.838,4],[.906,6],[.955,-4]
 ],
 celje:[
  [.045,0],[.108,5],[.179,-6],[.251,-4],[.309,6],
  [.372,-4],[.43,6],[.492,6],[.557,-5],[.619,5],
  [.686,-4],[.736,-6],[.819,6],[.879,-5],[.947,0]
 ],
 // Switch sides twice on the tram straight. Ride one sweeping line
 // around the stadium, then swap banks down at rowing height.
 melbourne:[
  [.038,0],[.084,-6],[.137,5],[.205,-5],[.272,-6],
  [.336,4],[.415,6],[.485,5],[.554,-6],[.612,-5],
  [.678,4],[.743,-6],[.815,6],[.888,5],[.951,-4]
 ],
 // Cross the bridge on the right, return under the same arch on
 // the left. A long slalom links the lighthouse and the surf flags.
 sydney:[
  [.039,5],[.093,6],[.153,-6],[.211,4],[.283,-6],
  [.352,5],[.426,-4],[.492,-6],[.554,4],[.618,6],
  [.681,-6],[.743,5],[.815,-5],[.879,6],[.952,0]
 ],
 // An ascending weave opens up into a long sweep around the tree.
 // Switch edges on the descent so the lower crossing plays differently.
 asgard:[
  [.042,0],[.097,6],[.155,-5],[.214,5],[.275,-6],
  [.339,-5],[.403,5],[.473,6],[.536,-6],[.601,5],
  [.677,-6],[.756,5],[.824,-5],[.893,-6],[.953,4]
 ],
 // Skim the inside of the three canal arcs and follow the low wall
 // before the cutbacks through the archive.
 atlantis:[
  [.041,-5],[.09,5],[.158,6],[.217,-4],[.286,5],
  [.355,-6],[.417,4],[.479,-6],[.545,5],[.617,-4],
  [.686,-6],[.753,5],[.818,-6],[.884,6],[.953,0]
 ],
 // Graze the water, climb to the high crossing, then track the kites.
 wakanda:[
  [.041,-5],[.099,5],[.167,-6],[.234,6],[.294,-5],
  [.351,4],[.415,6],[.477,-6],[.545,5],[.618,-6],
  [.676,6],[.749,-5],[.82,6],[.887,-5],[.951,5]
 ]
};

export function relayGates(c,level){
 const sign=c.reverse?-1:1;
 return patterns[c.id].map(([at,x])=>({
  s:(c.reverse?1-at:at)*c.length,
  x:x*sign*[.85,1,1.1][level],
  radius:[4.85,3.85,3.05][level],
  core:[2.05,1.55,1.18][level]
 })).sort((a,b)=>a.s-b.s);
}

export const medals=['Unlit','Bronze','Silver','Gold'];
export const goals=[0,6,11,15];
export const medal=hits=>hits>=15?3:hits>=11?2:hits>=6?1:0;

// Pace breaks a tie. Perfect centres decide between equal routes first.
// No clock bonuses or score lost to reloads, tab switches or frame skips.
export function betterRun(next,last){
 if(!last)return true;
 if(next.hits!==last.hits)return next.hits>last.hits;
 if(next.centres!==last.centres)return next.centres>last.centres;
 return next.time<last.time;
}
export function validRun(run,pilots){
 return run && Number.isInteger(run.hits)&&run.hits>=0&&run.hits<=15&&
   Number.isInteger(run.centres)&&run.centres>=0&&run.centres<=run.hits&&
   Number.isFinite(run.time)&&run.time>0&&
   Number.isInteger(run.pilot)&&run.pilot>=0&&run.pilot<pilots.length;
}
export function relayKey(id,level,reverse){
 return 'relay-v1-'+id+'-'+level+(reverse?'-reverse':'');
}

export class Relay{
 constructor(course,level){
  this.gates=relayGates(course,level);
  this.marks=[];this.hits=0;this.centres=0;this.streak=0;this.longest=0;
  this.clips=[];this.history=[];this.sampleAt=0;
 }
 get next(){return this.gates[this.marks.length]}
 // A bounded 30 Hz history keeps the final approach even if a pilot stops
 // before the gate. Save the exact interpolated crossing as the last sample.
 record(a,time,dt,before,previousX){
  const gate=this.next;
  if(!gate)return null;
  const mark=this.cross(before,previousX,a.s,a.x);
  if(mark===null&&time<this.sampleAt)return null;
  const {s,x,speed,steer,vx,drifting,boost,wall}=a;
  const sample={time,s,x,speed,steer,vx,drifting,boost,wall,pulse:0,guard:0};
  if(mark!==null){
   const u=(gate.s-before)/(s-before);
   sample.x=previousX+u*(x-previousX);
   sample.s=gate.s;sample.time-=dt*(1-u);
   this.clips.push([...this.history,sample]);
   this.history=[];
  }else{
   this.history.push(sample);
   if(this.history.length>26)this.history.shift();
   this.sampleAt=time+1/30-1e-8;
  }
  return mark;
 }
 // Read-only interpolation. Neither the race standings nor the cruising
 // pilot are moved when the camera cuts to a previous gate.
 review(index,phase){
  const clip=this.clips[index],last=clip.at(-1);
  const time=clip[0].time+(last.time-clip[0].time)*phase;
  let pilot=last;
  if(phase<1&&clip.length>1){
   let i=1;
   while(i<clip.length-1&&clip[i].time<time)i++;
   const a=clip[i-1],b=clip[i];
   const t=(time-a.time)/Math.max(.000001,b.time-a.time);
   pilot={...a,time};
   for(const key of ['s','x','speed','steer','vx','boost','wall'])pilot[key]+=t*(b[key]-a[key]);
  }
  return {kind:'review',pilot,index,gate:this.gates[index],mark:this.marks[index]};
 }
 // One crossing at most in a 120 Hz step. Interpolate the pilot centre to
 // the exact gate plane so very fast ships have the same tolerance.
 cross(s0,x0,s1,x1){
  const g=this.next;
  if(!g||s0>g.s||s1<g.s||s1<=s0)return null;
  const x=x0+(x1-x0)*(g.s-s0)/(s1-s0);
  const error=Math.abs(x-g.x);
  const mark=error<=g.core?2:error<=g.radius?1:0;
  this.marks.push(mark);
  this.streak=mark?this.streak+1:0;
  this.longest=Math.max(this.longest,this.streak);
  if(mark)this.hits++;
  if(mark===2)this.centres++;
  return mark;
 }
}

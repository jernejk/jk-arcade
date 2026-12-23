// Signal boxes, levers and semaphores of the Office of Otherwise. Every branch
// of time is a railway line to them, so this is where the points are set.
import {TAU} from './city-geometry.mjs';
import {lamp,roof,slab,wall} from './realm-kit.mjs';

const {hypot,atan2,round,max}=Math;
export const paint={cobalt:0x3c66ff,blue:'#1a3479',deep:'#0f1f52',navy:0x1a2c6e,porcelain:0xf4f1e8,rim:'#aebbd8',brass:0xd8a748,red:'#ff5636',ember:'#ffcf86'};
const c=paint;
const upper=['#86adff','#ff9470','#ffe2a6'];
const spines=['#d8c79c','#b8472f','#3f63c4','#e9dcc0','#8a5a34','#2c4a8f'];

// A glazed cabin with real depth: the panes are open, the lit wall is at the
// back, and whoever works in it stands in between. Its foot is at y; it faces +z.
export function signalBox(s,{x=0,y=0,z=0,yaw=0,w=28,d=12,bay=6,high=5,name='',size=1.3,ends=true}={}){
 const main=wall(s,x,y,z,yaw),{at}=main,put=ring=>ring.map(p=>at(...p)),h=d/2;
 const ledge=1,sill=2,head=sill+high,eave=head+1.1,out=bay?2.8:0;
 s.hull(c.navy,put(slab(-w/2-.7,w/2+.7,-h-.7,h+.7,0)),put(slab(-w/2-.7,w/2+.7,-h-.7,h+.7,ledge)));
 main.quad(c.rim,-w/2-.7,ledge-.3,w/2+.7,ledge,h+.74);
 const plan=[[-w/2,-h],[-w/2,h]];
 if(bay){
  plan.push([-bay-2.4,h],[-bay,h+out],[bay,h+out],[bay+2.4,h]);
  const ring=(v,g=0)=>[[-bay-2.4-g,v,h],[bay+2.4+g,v,h],[bay+g*.6,v,h+out+g],[-bay-g*.6,v,h+out+g]];
  s.hull(c.navy,put(ring(-.5)),put(ring(ledge,.3)));
  s.hull(c.porcelain,put(ring(eave-.55,1.1)),put(ring(eave,1.1)),false);
  s.hull(c.cobalt,put(ring(eave,1.1)),put([[-bay+2,eave+3.6,h-3.2],[bay-2,eave+3.6,h-3.2],[bay-2.6,eave+3.4,h-2.6],[-bay+2.6,eave+3.4,h-2.6]]),false);
 }
 plan.push([w/2,h],[w/2,-h]);
 let pane=0;
 plan.slice(1).forEach((b,i)=>{
  const a=plan[i],A=at(a[0],0,a[1]),B=at(b[0],0,b[1]),long=hypot(B[0]-A[0],B[2]-A[2]);
  const f=wall(s,A[0],A[1],A[2],atan2(A[2]-B[2],B[0]-A[0])),n=max(1,round(long/2.8)),u=j=>long*j/n;
  if(!ends&&(i===0||i===plan.length-2)){f.quad([c.deep,c.deep,c.blue,c.blue],0,ledge,long,eave,0);return}
  f.quad([c.deep,c.deep,c.blue,c.blue],0,ledge,long,sill,0);
  f.box(c.porcelain,-.1,sill-.3,long+.1,sill,0,.42);
  f.box(c.porcelain,0,head,long,head+.42,-.1,.3);
  f.quad([c.blue,c.blue,c.deep,c.deep],0,head+.42,long,eave,.1);
  f.quad(c.porcelain,0,head-1.5,long,head-1.3,.14);
  for(let j=0;j<=n;j++)f.box(c.porcelain,u(j)-.12,sill,u(j)+.12,head,-.2,.13);
  for(let j=0;j<n;j++)f.quad(upper[pane++%3],u(j)+.2,head-1.24,u(j+1)-.2,head-.1,.02);
 });
 // The room: a lit wall of folders, a warm ceiling and two hanging lamps. Its walls and
 // its ceiling keep a hand's breadth from the outer ones, or the two would flicker.
 const top=head+.14,side=w/2-.14;
 main.quad(['#7c421f','#7c421f','#eeb36a','#eeb36a'],-side,ledge,side,top,-h+.3);
 for(let i=0,u=-w/2+1.1;u<w/2-1.4;i++){
  const wide=.5+((i*7)%4)*.16;
  main.quad(spines[(i*5+(i>>2))%6],u,head-3.1,u+wide,head-1.5-((i*3)%3)*.2,-h+.36);u+=wide+(i%7===6?1.1:.12);
 }
 main.quad('#3a2030',-w/2+.6,head-3.35,w/2-.6,head-3.1,-h+.5);
 s.face(['#c98645','#c98645','#f0bd78','#f0bd78'],at(-side,top,-h),at(side,top,-h),at(side,top,h),at(-side,top,h));
 for(const x of [-side,side])s.face('#8d5128',at(x,ledge,-h),at(x,ledge,h),at(x,top,h),at(x,top,-h));
 for(const u of [-w*.3,0,w*.3])lamp(s,...at(u,head-1.1,0),.5,'#fff0c9',1);
 // Slate-blue roof, white gutter, brass finials.
 roof(s,[0x4a74ff,0x22409c],-w/2-1.7,w/2+1.7,-h-1.7,h+1.7,eave,4.6,{hip:d*.55,edge:c.porcelain,thick:.55,at});
 for(const side of [-1,1]){const p=at(side*(w/2+1.7-d*.55),eave+4.4,0);s.drum(c.brass,...p,.3,.06,2.6,5);lamp(s,p[0],p[1]+2.7,p[2],.34,c.ember,1)}
 if(name){
  const wide=name.length*size*.98+2.4;
  main.quad(c.rim,-wide/2-.18,-2.18,wide/2+.18,-.12,h+out+.2);
  main.quad(['#0c1a4a','#0c1a4a','#1b3a8c','#1b3a8c'],-wide/2,-2,wide/2,-.3,h+out+.26);
  main.text('#f3e9d2',name,0,-1.8,size,{out:h+out+.34,weight:.15});
 }
 return {at,floor:ledge,sill,head,eave,front:h+out};
}

// A lever stands up out of the floor frame. Its foot is the origin.
export function leverForm(s,grip=c.brass){
 s.beam(0xc9d2e6,[0,0,0],[0,2.6,0],.17,.24);
 s.beam(grip,[0,2.55,0],[0,3.45,0],.26,.26);
 s.beam(0xc9d2e6,[0,2.1,.18],[0,3.1,.18],.08);
}

// The post carries the arm at its head. The arm itself turns, so it is apart.
export function signalPost(s,x,y,z,high,{at=(a,b,d)=>[a,b,d]}={}){
 s.beam(c.porcelain,at(x,y,z),at(x,y+high,z),.42);
 for(const v of [.22,.5])s.beam('#c2432c',at(x,y+high*v,z),at(x,y+high*v+.8,z),.47);
 s.drum(c.brass,...at(x,y+high,z),.34,.05,1.3,5);
}
// Vermilion with a white bar and a notched end, as wide as a door is tall.
export function signalArm(s){
 for(const d of [.1,-.1]){
  s.face('#e2442b',[-.5,-.52,d],[4.3,-.62,d],[4.3,.62,d],[-.5,.52,d]);
  s.face('#f3efe4',[3.1,-.6,d*1.2],[3.65,-.62,d*1.2],[3.65,.62,d*1.2],[3.1,.6,d*1.2]);
 }
 s.block(0x20242f,-.95,0,0,.9,1.5,.34);
}
// The lamp beside the arm, a plate that faces the rider.
export function signalEye(s,colour){for(const d of [.12,-.12])s.face(colour,...[1,3,5,7].map(i=>[.46*Math.cos(i*TAU/8),.46*Math.sin(i*TAU/8),d]));for(const d of [.1,-.1])s.face(colour,...[0,2,4,6].map(i=>[.46*Math.cos(i*TAU/8),.46*Math.sin(i*TAU/8),d]))}

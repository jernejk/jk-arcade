// Slip Nine, in metres, facing +Z. The courier's nacelles and the split rings on
// the bench use the same section. Only the copper shoes are missing on the bench.
import {TAU} from './city-geometry.mjs';
import {ink,steel,turned} from './place-props.mjs';

const {cos,sin,PI}=Math;
const shell=0xb2c4c3,teal=0x286271,copper=0xc06c45,frame=0x47586a;
function band(s,r,start,count,colour){
 const at=(i,w,z)=>[cos(i*TAU/24)*w,sin(i*TAU/24)*w,z];
 for(let i=start;i<start+count;i++){
  const a=at(i,r,.42),b=at(i+1,r,.42),c=at(i+1,r-.54,.42),d=at(i,r-.54,.42);
  const k=at(i,r,-.42),l=at(i+1,r,-.42),m=at(i+1,r-.54,-.42),n=at(i,r-.54,-.42);
  s.face(i%6<2?copper:colour,a,b,c,d);s.face(frame,k,l,m,n);
  s.face(i%6<2?copper:teal,a,k,l,b);s.face(ink,c,d,n,m);
  if(i===start&&count<24)s.face(steel,a,d,n,k);
  if(i===start+count-1&&count<24)s.face(steel,b,c,m,l);
 }
}

// Diverbell, a river survey courier. A keel like a canoe, a stepped glass blister,
// two high transverse ducts on bent shoulders and a single swept steering vane.
export function diverbell(s){
 const section=(z,y,w,h)=>[[-w*.6,y-h,z],[w*.6,y-h,z],[w,y,z],[w*.65,y+h,z],[-w*.65,y+h,z],[-w,y,z]];
 const keel=[section(-8,4,.33,.45),section(-2,3.3,1.65,1.12),section(3,3.1,1.96,1.34),section(5.3,3.3,1.17,.74),section(6,3.56,.22,.24)];
 for(let i=1;i<keel.length;i++)for(let j=0;j<6;j++){
  const k=(j+1)%6,a=keel[i-1],b=keel[i];
  s.face([ink,teal,shell,shell,shell,teal][j],a[j],a[k],b[k],b[j]);
 }
 s.face(copper,...keel.at(-1));s.face(ink,...keel[0]);
 const hoop=(z,y,w,h)=>Array.from({length:9},(_,i)=>[w*cos(i*PI/8),y+h*sin(i*PI/8),z]);
 const hood=[hoop(-2.7,4.3,.74,.76),hoop(.36,4.28,1.57,2.09),hoop(3.1,4.37,1.5,1.67),hoop(5.72,3.76,.36,.22)];
 for(let i=1;i<hood.length;i++)for(let j=0;j<8;j++){
  const a=hood[i-1],b=hood[i],tint=i===1?teal:[0x14324a,0x1e5163,0x347581,0x83afb3,0x5797ac,0x367589,0x244858,0x122637][j];
  s.face(tint,a[j],a[j+1],b[j+1],b[j]);
  if(i<3)s.beam(i===1?copper:steel,b[j],b[j+1],.12);
 }
 for(const d of [-1,1]){
  s.beam(teal,[d*1.16,3.55,.3],[d*3.25,5.92,-.28],.77,1.12);
  s.beam(shell,[d*3,5.74,-.3],[d*6.1,5.32,-.4],.49,1.2);
  s.lean([d*5.84,5.46,.42],[-.34,d*.13,0],t=>{
   band(t,3.46,0,24,shell);
   t.lean([0,0,.48],[PI/2,0,0],u=>turned(u,[ink,copper,shell],0,0,0,[[.62,-1],[.75,0],[.53,.28],[0,.64]],10));
   for(let i=0;i<7;i++){
    const a=i*TAU/7,at=(w,b,z)=>[w*cos(a+b),w*sin(a+b),z];
    t.face(i%2?0x567889:0x758798,at(.51,0,.1),at(2.87,.39,0),at(2.87,.57,-.04),at(.53,.66,-.17));
   }
  });
  for(const z of [-2.44,2.52])s.beam(frame,[d,2.91,z],[d*2.11,.28,z],.29);
  s.beam(ink,[d*2.11,.22,-3.38],[d*2.11,.22,3.9],.42);
  s.beam(copper,[d*2.11,.22,3.8],[d*2.11,.78,4.78],.41);
  s.face(teal,[d*.15,4,-7.9],[d*.15,8.34,-8.5],[d*.15,8.1,-7.12],[d*.15,4,-3.4]);
  s.face(copper,[d*.2,7.09,-8.24],[d*.2,8.31,-8.5],[d*.2,8.06,-7.14],[d*.2,6.91,-6.1]);
 }
 s.beam(shell,[0,4.2,-7.9],[0,8.28,-8.5],.34);
}

export function reel(s){
 s.lean([0,1.34,0],[PI/2,0,0],t=>{
  turned(t,[frame,steel,frame,copper,frame,steel,frame],0,0,0,[[0,-1.07],[1.34,-1.07],[1.34,-.94],[1.05,-.94],[1.05,.94],[1.34,.94],[1.34,1.07],[0,1.07]],12);
  t.drum(ink,0,1.08,0,.4,.4,.08,8);
 });
}

export function hangar(s){
 // Two closed sliding panels and a single recessed bay to their right.
 s.block(0x334453,10,6,-7.5,36,12,.7);
 s.block(0x455460,-3,5.9,-3.5,10,11.8,7);
 s.block(frame,27,6,-3.5,2,12,7);
 s.cube(ink,10,12.33,-2.58,37,.7,11.4);
 s.block(0x889397,10,12.84,-2.65,37.46,.36,11.44);
 for(let i=4;i<6;i++){
  const x=-25.45+5*i;
  s.ledge(i%2?0x506470:0x445764,x,5.7,.12,4.8,11.44,.35);
  s.ledge(0x25364a,x,8.5,.33,4.21,1.32,.16);
  s.pane(steel,x,8.51,.45,.11,1.4);
  s.pane(0x9a5942,x,2.15,.35,4.81,.6);
 }
 for(let i=0;i<8;i++){
  const x=2.12+i*3;
  s.pane(['#784638','#744133','#d2965b','#d2965b'],x+1.47,6,-7.08,2.91,11.93);
  s.beam(ink,[x,0,-6.95],[x,11.9,-6.95],.25);
  if(i%2===0)s.beam(frame,[x,7.7,-6.8],[x+3,11.86,-6.8],.24);
 }
 for(const x of [2.25,25.8]){
  s.block(frame,x,5.96,.35,.74,11.92,.87);
  s.block(copper,x,2,.39,.89,4,.99);
  s.beam(steel,[x,8,.66],[x,11.9,2.8],.4);
 }
 s.block(0x829599,14,11.41,.3,23.2,1.1,1.3);
 s.block('#ffd08a',14,10.71,.71,22,.27,.55);
 s.block('#ffc07a',14,9.62,-6.46,23.4,.38,.49);
 s.face(['#8b593b','#815036','#34353d','#383943'],[2.6,.02,-7],[25.28,.02,-7],[27,.02,11],[-1,.02,11]);
 for(const [x,h,z] of [[7,3,-4],[10,2.8,-4],[10,5.65,-4],[21,3.2,-4.5],[18,3,-4.7]]){
  s.block(frame,x,h-1.4,z,2.88,2.8,2.73);
  s.pane(steel,x,h-.67,z+1.38,1.63,.24);
 }
 for(const [x,r,n] of [[17.1,4.45,18],[11,3.37,15]]){
  s.block(ink,x,.58,2.8,5,1.16,2.23);
  s.on(x,r+1,2.8,0,t=>band(t,r,10,n,steel));
  for(const d of [-1,1])s.beam(steel,[x+d*1.32,1,3.2],[x+d*2.1,2.15,3.2],.28);
 }
}

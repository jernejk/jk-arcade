// The same three shorelines on the curled horizon and in the closing plates.
// Their colours run right through the ground, so they can be read from below.
import {TAU} from './city-geometry.mjs';
import {can,ringOf,slab,wall} from './realm-kit.mjs';

const {sin,cos}=Math;
const black=0x171d29,coal=0x2a2329,brine=0x37505f,rust=0x74331f,root=0x293b39;
export const shores=[
 {name:'Saltmere',rim:0xb4c6cb,soil:0x597a8c,rock:brine,signal:0x93ddff,draw:saltmere},
 {name:'Cinderreach',rim:0xa3543a,soil:0x6d3021,rock:coal,signal:0xff8251,draw:cinderreach},
 {name:'Verdance',rim:0x83998a,soil:0x3c5f53,rock:root,signal:0x83d8ac,draw:verdance}
];

// Saltmere. The dry light stands on its tidal gauge. A blunt-ended dredger
// lies over on her port side, with the mast across the empty berth.
function saltmere(s){
 const salt=0xd6eced,ice=0x8db4c7,ring=(y,r)=>ringOf(-4,y,-2,r,9);
 const tower=[[-1,4.6],[4,4.1],[10,3.35],[13,3],[21,2.3],[23,4.2],[24,4.2],[24.2,2.5],[28,2.5],[28.6,3.4],[30,.55]];
 const tones=[brine,salt,brine,salt,ice,brine,ice,black,salt,brine];
 for(let i=0;i<tones.length;i++)s.hull(tones[i],ring(...tower[i]),ring(...tower[i+1]),false);
 for(let i=0;i<9;i++){
  const a=(i+1)*TAU/9;
  s.beam(ice,[-4+2.5*sin(a),24,-2+2.5*cos(a)],[-4+2.5*sin(a),28,-2+2.5*cos(a)],.26);
 }
 s.beam(black,[-4,29,-2],[-4,33,-2],.38);
 for(const z of [3.5,8]){
  s.block(ice,0,3,z,23,.65,1.3);
  for(let x=-10;x<=10;x+=5)s.block(brine,x,2,z,1.1,5.4,1.1);
 }
 const hull=(z,w,h)=>[[3,h,z],[3+.8*w,h-.6*w,z],[3+1.3*w,h+.14*w,z],[3+.2*w,h+1.08*w,z]];
 s.hull([brine,brine,ice,salt],hull(-10,2,2),hull(-6,4,.4));
 s.hull([brine,brine,ice,salt],hull(-6,4,.4),hull(4,4,.4),false);
 s.hull([brine,brine,ice,salt],hull(4,4,.4),hull(9,.3,4));
 s.beam(ice,[5,3,1],[-2,10,1],.45);
 s.beam(brine,[1,10,1],[-2,7,1],.32);
}

// Cinderreach. Two stacks split at the throat, with a buckled maintenance
// bridge and a cold furnace under a roof sheared off along the fault.
function cinderreach(s){
 const oxide=0xd77551;
 for(const d of [-1,1]){
  const x=d*5,z=d*2,h=d<0?33:24;
  const ring=(y,r)=>ringOf(x+.11*y*d,y,z,r,7);
  for(const [a,b,r,t,c] of [[0,7,4,4,coal],[7,h-7,3.5,2.3,black],[h-7,h-5,2.35,2.25,oxide],[h-5,h,2.25,2.15,coal],[h,h+.7,2.5,2.5,rust]])
   s.hull(c,ring(a,r),ring(b,t),false);
  s.hull(black,ring(h+.7,2.48),ring(h-2,1.65),false);
  const f=wall(s,x,0,9.1);
  s.hull([coal,rust,rust,coal],slab(x-4.7,x+4.7,-9,9,-.8),slab(x-4.6,x+4.6,-9,9,8+d*2));
  for(let i=-3;i<=3;i+=2)f.quad(black,i-.52,1,i+.52,6+d*2);
  f.box(oxide,-4.8,6.4+d*2,4.8,7+d*2,0,.55);
  s.beam(black,[x,8+d*2,7],[x*1.4,13+d*2,7],1);
  s.beam(oxide,[x*1.4,13+d*2,7],[x*1.9,11+d*2,7],.7);
  s.beam(rust,[6.6*d,16+d,2*d],[.55*d,14+d,0],.85,2.4);
  s.beam(coal,[5.6*d,11,2*d],[.55*d,14+d,0],.56);
 }
}

// Verdance. A stair of planted shelves winds around a dead crown. The last
// living leaves are low down and hang over the lip in uneven lengths.
function verdance(s){
 const ash=0xb7c6be;
 s.drum(root,0,-1,0,5,2.4,24,7);
 for(let i=0;i<4;i++){
  const x=i%2?2:-2,y=3+i*5,r=10-i*1.45;
  const ring=(v,w)=>ringOf(x,v,0,w,7,i*.27,.79);
  can(s,[root,0x668a7d,0x668a7d,root],ring(y-2,r*.68),ring(y,r));
  can(s,i<2?0x498871:0x849e90,ring(y,r),ring(y+1,r*.96));
  for(let j=0;j<7;j++){
   const [u,,v]=ring(y,r)[j],a=[u,y,v],b=[u*.8,y+2.6,v*.8];
   if(i<2){
    s.face([0x80ae88,0x497865,root],a,[u+1.8,y+.6,v+.9],[u+.7,y-1.7-(j%3),v]);
    s.face(0x457664,a,b,[u-1.8,y,v-.6]);
   }else s.beam(0x91a89e,a,b,.28);
  }
 }
 s.drum(ash,0,22,0,2,.52,9,6);
 for(let j=0;j<5;j++){
  const a=j*TAU/5,p=(r,y)=>[r*cos(a),y,r*sin(a)],h=25+(j%3)*2;
  s.beam(ash,p(0,21),p(6,h),1.15);
  s.beam(ash,p(6,h),p(7,h+5),.62);
  s.beam(ash,p(4,h-1),p(9,h+1.6),.44);
 }
}

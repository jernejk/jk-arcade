// The Lidbearers: six walking window frames of the Silt Union. Rockets come
// down through the clouds, and the six run together and close their panes into
// one roof. Everybody near by dives under it. The last one falls just outside
// and is pulled in by both arms before the slope goes white.
import {box} from './war-cast.mjs';
import {brass,ease,finish,hot,ice,ink,jade,join,oxide,point,salt,sea,set,slate,tag} from './field-rig.mjs';

// The first rocket lands at this second.
const beat=57.45,later=.55; // the script below is written for `beat`, and plays that much later
export const q=1.722,hit=beat+later;
const {PI,sin,cos,exp,max,min}=Math,cx=-44,slope=.42,big=1.33;
// [second, where it lands across, and along the road]
const falls=[[0,-24,-13],[.13,6,-2],[.27,-34,8],[.4,-6,-24],[.52,14,-34],[.66,-46,-16],[.8,-20,-40]];
const from=(k,u,out)=>{const [,x,z]=falls[k];return out.set(cx+x-78*(1-u),0,z-64*(1-u))};

export function salvo(stage){
 const origin=stage.flat(q,0),yaw=stage.heading(q)+PI,up=point(0,1,0),v=point(0,0,0),g=point(0,0,0);
 const place=()=>{v.applyAxisAngle(up,yaw).add(origin);const [at,out]=stage.back(v.x,v.z,q);stage.ground.place(at,out,g);return [at,out]};
 for(let k=0;k<falls.length;k++){
  const at=hit+falls[k][0],places=[];from(k,1,v);place();const ground=g.y+(k===1?17:0);
  for(let S=at-1.9;S<=at+.01;S+=.05){const u=(S-at+1.9)/1.9;from(k,u,v);place();places.push(v.x,ground+168*(1-u),v.z)}
  stage.event('wake',at-1.9,q,cx,{part:{at:at-1.9,places},until:at,scale:1.05,every:.035,clean:true});
  from(k,1,v);const [a,b]=place();
  stage.event('quake',at,a,b,{n:15,size:2.5,clods:5,life:3.4,h:k===1?17:0});
 }
 // One light for the whole salvo, not seven: the slope goes white, then brown.
 stage.event('burst',hit+.1,q,cx-16,{h:9,size:5,clods:0,rgb:[1,.95,.86]});
}

function lids(crew){
 const base=crew.floor(cx,0),all=[],a=point(0,0,0),b=point(0,0,0);
 for(let i=0;i<6;i++){
  const col=i%3-1,row=i<3?1:-1,x=cx+col*14.6,z=row*6.9,floor=crew.floor(x,z);
  const body=tag(crew.part(s=>{
   s.hull(ink,box(2.1,2.4,-1.5),box(2.7,2.9,.4));s.hull(jade,box(2.7,2.9,.4),box(1.9,2.1,2.3));
   s.block(ice,0,.55,2.95,3.3,.5,.25);s.drum(brass,0,2.2,0,1.25,1,1.1,8);
   for(const d of [-1,1])s.wheel(slate,d*2.8,-.5,0,1.25,1,8,'x',sea);
  },{shine:.35}),'Lidbearer '+(i+1));
  const pane=crew.part(s=>{
   // Glass in a salt frame. Dark bars on the side that the people see.
   s.block(0xf2cf8d,0,0,0,10,.35,9.8);
   for(const d of [-1,1]){s.block(salt,d*5.15,0,0,.7,1.1,10.9);s.block(salt,0,0,d*5.15,10.9,1.1,.7);s.block(ink,d*2.3,-.25,0,.3,.3,9.2)}
   s.block(ink,0,-.35,0,10,.5,.6);s.block(sea,0,.35,0,9.6,.2,.5);
  },{shine:.6});
  const mast=crew.part(s=>s.drum(slate,0,0,0,.55,.45,1,6)),legs=[];
  for(let j=0;j<4;j++)legs.push({dx:j&1?3.6:-3.6,dz:j&2?3:-3,phase:(j===0||j===3)?0:PI,node:crew.part(s=>{s.beam(slate,[0,0,0],[0,1,0],.85);s.beam(ink,[0,.5,0],[0,1,0],1.15)})});
  // They come from three sides, the back row first.
  const [sx,sz]=[[-34,16],[-6,-52],[-7,-46]][col+1];
  all.push({i,x,z,floor,body,pane,mast,legs,sx:sx+row*3,sz:sz-row*4,go:55.1+.09*i,col,row});
 }
 return S=>{
  const u=max(0,S-beat),jolt=u?2.3*exp(-3.2*u)*cos(7*u)*ease(u,0,.05):0,rise=ease(S,58.75,59.5);
  for(let k=0;k<6;k++){
   const {i,x,z,floor,body,pane,mast,legs,sx,sz,go,row}=all[k],end=go+1.35,near=ease(S,go,end),shut=ease(S,end-.38,end+.16);
   const moving=4*near*(1-near),stride=S*11+i,px=x+sx*(1-near),pz=z+sz*(1-near),ground=near<1?crew.floor(px,pz):floor;
   const open=i===1?rise:0;
   body.position.set(px,ground+7.4+.5*moving*sin(stride*2)-.55*jolt,pz);
   body.rotation.set(.12*moving,.1*sin(i*5),.05*sin(stride)*moving);
   pane.position.set(px,body.position.y+5.8+(base+16.5+row*3.1-ground-7.4-5.8)*shut-jolt,pz+4.2*(1-shut)-1.2*open);body.scale.setScalar(big);pane.scale.setScalar(big);
   pane.position.y+=3.4*open;
   pane.rotation.set(-1.4+(1.4-slope)*shut-.75*open,0,.02*sin(i*7+u*9)*exp(-2*u));
   a.copy(body.position);a.y+=3.1;join(mast,a,pane.position);
   for(let j=0;j<4;j++){
    const {dx,dz,phase,node}=legs[j],w=sin(stride+phase);
    a.set(px+dx*.8,body.position.y-.4,pz+dz*.8);
    b.set(px+dx*1.33+w*2*moving*Math.sign(-sx),0,pz+dz*1.33-w*2*moving*Math.sign(sz));
    b.y=(moving?crew.floor(b.x,b.z):floor)+max(0,cos(stride+phase))*1.6*moving-.1;
    join(node,b,a);
   }
  }
  return base;
 };
}

const coats=[0xc98b3c,0x7d3f5d,jade,0x38626c,0xb5533c,0xe2574c,0xd9b05a],skins=[0xe0ac84,0x7a4a35,0x9c6246,0xb87950];
function people(crew){
 const make=(k,size=1)=>{
  const coat=coats[k%7],skin=skins[k%4],body=crew.part(s=>{
   s.hull(coat,box(1.2,.8,0),box(1.6,.95,3.1));s.block(salt,0,2.1,.98,2.2,.45,.12);s.block(ink,0,.1,0,2.5,.6,1.7);
   s.ball(skin,0,4.3,.1,1,7,4);s.ball(k%3?0x2c2230:0xc7cbd1,0,4.7,-.25,1.07,7,3);
   s.block(slate,0,1.8,-1.25,2,2.3,.9);for(const d of [-1,1])s.block(ink,d*.4,4.4,1.05,.26,.34,.16);
  });
  body.scale.setScalar(1.7*size);
  const legs=[-1,1].map(d=>crew.part(s=>{s.beam(0x2a2d40,[0,0,0],[0,-3,0],.95);s.block(ink,0,-3.1,.3,1,.6,1.6)},{on:body,at:[d*.65,0,0]}));
  const arms=[-1,1].map(d=>crew.part(s=>{s.beam(coat,[0,0,0],[0,-1.7,0],.75);s.beam(skin,[0,-1.6,0],[0,-2.8,.1],.6)},{on:body,at:[d*1.75,2.8,0]}));
  return {body,legs,arms};
 };
 // [where they shelter, where they come from, when they are in]
 const runners=[[-12,3,-52,24,56.62],[-6,9,-20,46,56.78],[0,1,-46,40,56.55],[10,2,-4,46,56.95],[5,-6,8,-52,57.02]].map(([x,z,sx,sz,at],k)=>({x:cx+x*1.3,z:z*1.25,sx:cx+sx,sz,at,k,fig:make(k)}));
 const last=make(5,1.05),puller=make(6,1.1),a=point(0,0,0),b=point(0,0,0);
 const grips=[-1,1].map(d=>({d,node:crew.part(s=>{s.beam(coats[6],[0,0,0],[0,.5,0],1.05);s.beam(skins[2],[0,.45,0],[0,.62,0],.9);s.beam(coats[5],[0,.6,0],[0,1,0],1.05)})}));
 const hang=(fig,swing,wide=0)=>{for(let i=0;i<2;i++){const d=i*2-1;fig.legs[i].rotation.x=d*swing;fig.arms[i].rotation.set(-d*swing*1.1-wide,0,d*.2)}};
 return S=>{
  const after=ease(S,58.8,59.4);
  for(let j=0;j<runners.length;j++){
   const {x,z,sx,sz,at,k,fig}=runners[j],w=max(0,min(1,(S-at+2.1)/2.1)),dive=ease(S,at-.42,at-.12)*(1-ease(S,at+.02,at+.4)),px=sx+(x-sx)*w,pz=sz+(z-sz)*w,down=ease(S,at-.05,at+.35)*(1-after*(k===1?1:.4));
   fig.body.position.set(px,crew.floor(px,pz)+5.5+2.1*sin(PI*max(0,min(1,(S-at+.45)/.5)))-2*down,pz);
   // The face goes where they run. In the dive they are stretched out flat.
   fig.body.rotation.set(.28*(w<1?1:0)*(1-dive)+1.35*dive+.35*down,Math.atan2(x-sx,z-sz)*(1-down)+.2*down*(j-2),0);
   hang(fig,(w<1?.85*sin(S*15+j*2)*(1-dive):.7*down),2.7*dive+(k===1?2.8*after:0));
  }
  // The last one trips three steps short of the roof.
  const run=max(0,min(1,(S-55)/1.62)),trip=ease(S,56.6,56.86),pull=ease(S,57,57.36),up=ease(S,58.9,59.5),x=cx-46+38*run+10*pull,z=38-18*run-11*pull;
  last.body.position.set(x,crew.floor(x,z)+5.6-3.8*trip+3*up,z);
  last.body.rotation.set(.3+1.2*trip-1.2*up,PI*.5*(1-up),0);
  hang(last,run<1?.9*sin(S*15)*(1-trip):.16*(1-up));last.arms[0].scale.setScalar(1-.999*trip*(1-up));last.arms[1].scale.setScalar(1-.999*trip*(1-up));
  // Somebody goes back out for them, down on one knee, and throws all weight back.
  const out=ease(S,56.45,56.9),px=cx+12-4*out+6*pull,pz=5+14*out-11*pull;
  puller.body.position.set(px,crew.floor(px,pz)+5.6-1.9*out+1.1*up,pz);
  puller.body.rotation.set(.5*out-1*pull+.55*ease(S,57.5,58),-PI*.5*(1-up),0);
  hang(puller,.75*out);puller.arms[0].scale.setScalar(1-.999*out*(1-up));puller.arms[1].scale.setScalar(1-.999*out*(1-up));
  const hold=ease(S,56.72,56.92)*(1-up);
  puller.body.updateMatrix();last.body.updateMatrix();
  for(let i=0;i<2;i++){
   const {d,node}=grips[i];
   a.set(d*1.6,2.8,.4).applyMatrix4(puller.body.matrix);b.set(-d*1.6,2.9,0).applyMatrix4(last.body.matrix);
   // Until the hands meet, the reach ends halfway.
   b.lerpVectors(a,b,.35+.65*hold);join(node,a,b);
   if(out<.05||up>.95)node.scale.setScalar(.001);else node.scale.x=node.scale.z=1;
  }
 };
}

function rockets(crew){
 const all=falls.map(([late,x,z],k)=>({k,late,ground:crew.floor(cx+x,z)+(k===1?17:0),node:crew.part(s=>{
  s.drum(ink,0,0,0,1.5,1.5,7,7);s.drum(hot,0,-2.4,0,.2,1.5,2.4,7);s.drum(oxide,0,3.4,0,1.75,1.75,1.1,7);
  s.drum('#ff9a4a',0,7,0,1.7,.1,13,6);s.drum('#fff0c4',0,7,.5,.95,.1,7.5,6);
 })})),way=point(78,-168,64).normalize().negate(),up=point(0,1,0);
 for(const {node} of all)node.quaternion.setFromUnitVectors(up,way);
 return S=>{
  for(let i=0;i<all.length;i++){
   const {k,late,ground,node}=all[i],u=(S-beat-late+1.9)/1.9;
   if(u<0||u>=1){node.position.set(cx,0,0);node.scale.setScalar(.001);continue}
   from(k,u,node.position).y=ground+168*(1-u);node.scale.setScalar(1.25);
  }
 };
}

export function shelter(parent,stage){
 const crew=set(parent,stage,q,'The Lidbearers'),roof=lids(crew),run=people(crew),fall=rockets(crew);
 return finish(crew,1.674,1.721,hit-.3,S=>{const s=S-later;roof(s);run(s);fall(s)});
}

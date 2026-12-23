// The Office of Otherwise. Every branch of time is a railway line, and this is
// the night shift that sets the points: every "otherwise" that ever happened has
// a line, a lamp and a folder here. It stands around the tree of time, which
// nobody in the Office owns and everybody looks after.
//
// Distances are laps of the story. The distance decides what happens; the clock
// only turns wheels and swings lamps, so a pause or a jump shows the same frame.
import {Vector3} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {forms} from './moon-forms.mjs';
import {ease,fallen,lamp,pour,puppets,shadeless,slab,swell,track,vine,wall} from './realm-kit.mjs';
import {gripOf,keepers,keeperWear as wear} from './otherwise-people.mjs';
import {leverForm,paint as c,signalArm,signalBox,signalEye,signalPost} from './otherwise-boxes.mjs';
import {flapBoard} from './otherwise-board.mjs';
import {beamHigh,beamTilt,glassTubes,lightRails,nightTrain,pumpBeam,pumpCar,ride} from './otherwise-lines.mjs';
import {filing,gantries,officeTower,otherSide,postLines,trainLine,yardLines} from './otherwise-yard.mjs';
import {permitScene} from './otherwise-permit.mjs';

const {sin,cos,atan2,PI}=Math;
export const officeSpan=[1.9215,2.05];
const size=2.5;
// How a lever leans when the hands of the clip hold it. Its foot stands .41 of
// a figure in front of whoever pulls it.
const leanOf=u=>{const [,y,z]=gripOf('lever',u);return atan2((z-.41)*size,y*size)};

export function otherwise(shared,context){
 const {course}=context,layer=shared.node(context.group,0,0,0,'Office of Otherwise');
 layer.userData.dynamic=true;layer.visible=false;
 const k=forms({...context,group:layer}),cast=[],arms=[],eyes=[],levers=[];
 // Everything that stands still is poured into two places, everything small that
 // moves is a puppet: the whole Office is a dozen draws.
 const entrance=new Section(),ground=new Section(),props=puppets(k,layer,'Things that move');
 // Somebody at a place in one of the sites. `play(t,p,at)` returns the clip and
 // how far it is, and may move the figure.
 function stand(site,[x,y,z],yaw,from,to,play,carry=[],scale=size){
  site.updateWorldMatrix(true,false);
  cast.push({spot:site.localToWorld(new Vector3(x,y,z)),yaw:yaw+site.rotation.y,from,to,play,carry,scale});
 }
 // A lever with a number leans that way for good. The others are worked.
 function lever(into,site,[x,y,z],yaw,lean){
  const foot=k.node(site,x,y,z);foot.rotation.order='YXZ';foot.rotation.set(typeof lean==='number'?lean:0,yaw,0);
  if(typeof lean==='number'){const s=new Section();leverForm(s);pour(into,s,foot)}
  else{site.updateWorldMatrix(true,false);levers.push({spot:foot.getWorldPosition(new Vector3()),yaw:yaw+site.rotation.y,lean,id:props.add(leverForm)})}
  site.remove(foot);
 }
 const kit={k,layer,course,stand,lever,arms,eyes,cast,leanOf,props};
 const permit=permitScene({...kit,ground}),arrival=arrivalScene({...kit,ground:entrance}),board=boardScene({...kit,ground:entrance});
 const yard=k.node(layer,0,0,0,'Yard'),inYard={...kit,layer:yard,k:forms({...context,group:yard}),ground};
 officeTower(inYard);gantries(inYard);
 const platform=otherSide(inYard),files=filing(inYard);
 const fan=yardLines(),night=trainLine(),rails=lightRails(layer,[...arrival.lines,...fan,night]);
 const tubes=glassTubes(layer,props,postLines(course)),train=nightTrain(k,yard,night,5);
 // Two pump cars out on the fan, on their way to somebody's second chance.
 const routes=[[fan[3],.36,20],[fan[6],.3,62]],bodies=props.add(pumpCar,2),beams=props.add(pumpBeam,2);
 routes.forEach(([line,,start],i)=>{for(const end of [-1,1])stand(yard,[0,0,0],0,1.951,2.02,(t,_,at)=>{
  const h=hover(line,start,t);ride(at,line,h+end*2.3,1.45);if(end>0)at.rotation.y+=PI;at.rotation.x*=end>0?-1:1;
  return ['pump',t/.7+(end>0?.5:0)+i*.3];
 })});
 for(const arm of arms)arm.id=props.add(signalArm);
 for(const eye of eyes){eye.stop=props.add(s=>signalEye(s,'#ff3a1c'));eye.go=props.add(s=>signalEye(s,'#7dffd2'))}
 const front=k.node(layer,0,0,0,'Root junction and departure board');
 k.faces(front,entrance);k.faces(yard,ground);shadeless(front);shadeless(yard);
 props.build();
 const crew=keepers(layer,cast.length,{carry:cast.map(one=>one.carry)}),at=props.at;
 return (t,p)=>{
  layer.visible=p>=officeSpan[0]&&p<officeSpan[1];
  if(!layer.visible){permit.rest();return}
  front.visible=p<1.985;
  arrival.update(t,p,rails);board.update(t,p);permit.update(t,p);
  // From the tree the yard is only a cluster of lights at the end of the road.
  fan.forEach((_,i)=>{
   const n=3+i,from=1.944+.0034*((i*4)%9);
   rails.grow[n]=laid(t,p,from,.017);
   rails.hot[n]=.5*Math.max(0,sin(t*.9+i*2.3))**4;
  });
  rails.grow[12]=laid(t,p,1.972,.016);
  rails.update(t);
  // What stands out in the yard starts to move when it can be seen to.
  const open=yard.visible=p<2.047,near=p>1.95&&open;
  tubes.update(t,p<2.046);
  const running=p>1.988&&p<2.03;train.show(running);if(running)train.run(16+300*(p-1.99)/.038);
  platform.update(t,near);files.update(t,near);
  routes.forEach(([line,,start],i)=>{
   if(!near||p>2.02){props.hide(bodies+i);props.hide(beams+i);return}
   const h=hover(line,start,t);
   ride(at,line,h);at.scale.setScalar(1);props.put(bodies+i);
   ride(at,line,h,beamHigh);at.rotation.x+=beamTilt(t/.7+i*.3);props.put(beams+i);
  });
  for(const {spot,yaw,lean,id} of levers){at.position.copy(spot);at.rotation.set(lean(t,p),yaw,0);at.scale.setScalar(1);props.put(id)}
  for(const {spot,yaw,drop,quaternion,scale=1,id} of arms){
   at.position.copy(spot);at.scale.setScalar(scale);
   if(quaternion){at.quaternion.copy(quaternion);at.rotateZ(drop(t,p))}else at.rotation.set(0,yaw,drop(t,p));
   props.put(id);
  }
  for(const {spot,quaternion,clear,stop,go} of eyes){
   const free=clear(p);
   at.position.copy(spot);at.quaternion.copy(quaternion);at.scale.setScalar(1);
   props.put(free?go:stop);props.hide(free?stop:go);
  }
  props.done();
  crew.begin();
  cast.forEach(({spot,yaw,from,to,play,scale},i)=>{
   if(p<from||p>=to)return;
   crew.at.position.copy(spot);crew.at.rotation.set(0,yaw,0);crew.at.scale.setScalar(scale);
   const [clip,u,second,v,blend]=play(t,p,crew.at);
   crew.put(i,clip,u,second,v,blend);
  });
  crew.end();
 };
}
// How much of a line has been laid. A still has all of it or nothing.
const laid=(t,p,from,over)=>t===0?+(p>from):ease((p-from)/over);
// Out along a line and back again, without ever turning round.
const hover=(line,start,t)=>start+line.length*.17*(.5-.5*cos(t*.21));
const turning=(clip,seconds,phase=0)=>t=>[clip,phase+t/seconds];

// 1.93–1.966. The first signal box stands over the road in the roots of the
// tree. Three keepers work it, and every pull sends a line up into the sky.
export const pulls=[1.929,1.9358,1.9426];
const beat=.0204;
function arrivalScene({k,course,stand,lever,arms,ground}){
 const q=.962,g=k.site(q,0,0),s=new Section(),floor=14.6;
 g.name='Root junction';
 const box=signalBox(s,{y:floor,w:28,d:12,bay:6.5,name:'ROOT JUNCTION',size:1.42}),deck=floor+box.floor;
 // A gallery on either side, on four tall legs that stand in the sea.
 const sea=-g.position.y-8;
 for(const d of [-1,1]){
  s.hull(c.navy,slab(d*19.6-5,d*19.6+5,-4.6,4.6,floor),slab(d*19.6-5,d*19.6+5,-4.6,4.6,deck));
  s.face(c.rim,[d*19.6-5,deck-.3,4.66],[d*19.6+5,deck-.3,4.66],[d*19.6+5,deck,4.66],[d*19.6-5,deck,4.66]);
  for(const y of [1.1,2.3])s.block(c.porcelain,d*19.6,deck+y,4.4,10,.2,.2);
  for(const u of [-4.8,-1.6,1.6,4.8])s.block(c.porcelain,d*19.6+u,deck+1.15,4.4,.2,2.3,.2);
  s.block(c.porcelain,d*24.4,deck+2.3,0,.2,.2,8.8);
  for(const z of [-3.6,3.6])for(const x of [20.6,24]){
   s.beam(c.blue,[d*x,sea,z*1.5],[d*x,floor,z],1.05);
   for(const y of [-2,4,10])s.block('#c9d4ec',d*x,y,z,1.2,.5,1.2);
  }
  for(let i=0;i<3;i++){const y=-7+i*7;s.beam(c.navy,[d*20.6,y,3.7],[d*24,y+7,3.7],.42);s.beam(c.navy,[d*24,y,3.7],[d*20.6,y+7,3.7],.42)}
  // The roots took to the legs years ago. Nobody at the Office minds.
  vine(s,'#2c9366',Array.from({length:12},(_,i)=>{const u=i/11,a=u*7.4+d;return [d*(22.3+2.5*cos(a)),-20+u*36,4.4*sin(a)+.6]}),.62,4);
  lamp(s,d*24.4,deck+3.1,4.4,.8,d>0?'#ff5636':c.ember,1.1);
  for(let i=0;i<5;i++)lamp(s,d*(16+i*2),floor-.7,4.2,.28,c.ember,1);
 }
 s.beam(c.navy,[-24,floor+.5,0],[24,floor+.5,0],.8,7);
 // A bell for each neighbour, and the mast with the two home signals.
 for(const [i,u] of [-11.4,-9.6,9.6,11.4].entries()){s.beam(c.brass,[u,floor+7.6,8],[u,floor+8.3,8],.12);s.drum(c.brass,u,floor+6.6,8,.62-.06*(i%2),.24,1,7)}
 signalPost(s,-9.5,floor+box.eave+1.5,0,9);signalPost(s,9.5,floor+box.eave+1.5,0,7.4);
 // One wild shoot came through the ridge. It is being asked to leave.
 s.beam('#3fd28a',[2.2,floor+12.4,0],[2.9,floor+14.8,.4],.34);s.beam('#6df0a8',[2.9,floor+14.8,.4],[2.4,floor+16.6,.7],.24);
 for(const [x,y,d] of [[3.5,15.6,1],[1.7,16.4,-1],[2.9,17.4,1]])s.face('#8dffbd',[2.6,floor+y-.5,.6],[x,floor+y-.4,.9],[x+d*.5,floor+y+.5,.8],[2.7,floor+y+.2,.6]);
 pour(ground,s,g);
 for(const [i,[x,y]] of [[-9.5,floor+box.eave+9.3],[9.5,floor+box.eave+7.7]].entries())
  arms.push({spot:g.localToWorld(new Vector3(x,y,.4)),yaw:g.rotation.y,drop:(t,p)=>-.72*fallen(t,(p-1.9445-.006*i)/.0052)});
 // Nine levers along the bay. The three that move are the ones with a keeper.
 const cycle=(i,p)=>(p-pulls[i])/beat+.36,row=box.front-2.6,tall=2.85;
 for(let i=0;i<9;i++){
  const x=-6+i*1.5,mine=[1,4,7].indexOf(i);
  lever(ground,g,[x,deck,row],PI,mine<0?(i%2?.2:-.17):(t,p)=>leanOf(cycle(mine,p)));
  if(mine>=0)stand(g,[x,deck,row-.41*tall],0,1.9215,1.969,(t,p)=>['lever',cycle(mine,p)],[],tall);
 }
 stand(g,[-21,deck,2.6],.2,1.9215,1.969,turning('signal',2.6),[wear.lamp],2.7);
 stand(g,[17.6,deck,2.4],1.2,1.9215,1.969,turning('pour',4.4,.1),[wear.pot],2.7);
 stand(g,[20.4,deck,2.8],-1.2,1.9215,1.969,turning('talk',3.8,.2),[wear.cup],2.7);
 stand(g,[.6,floor+box.eave+4.3,.4],1.35,1.9215,1.969,turning('snip',1.5),[wear.shears]);

 // Three lines out of the roots: left, right and straight up over the road.
 const at=(p,x,y)=>course.point(p,x,y).p;
 const lines=[
  [at(.9615,-24,16),at(.9635,-27,17),at(.967,-34,24),at(.9715,-46,46),at(.9755,-60,84),at(.979,-72,136),at(.981,-80,205)],
  [at(.9615,24,16),at(.9635,28,17),at(.967,38,24),at(.9715,54,46),at(.9755,72,84),at(.979,86,136),at(.981,95,205)],
  [at(.9605,13,20),at(.9625,16,27),at(.9645,17,39),at(.967,14,62),at(.9695,8,98),at(.972,2,146),at(.974,-2,205)]
 ].map(points=>track(points,5));
 return {lines,update(t,p,rails){
  lines.forEach((_,i)=>{
   const from=pulls[i];
   rails.grow[i]=laid(t,p,from,.014);
   rails.hot[i]=swell(p,from,from+.0012,from+.003,from+.013);
  });
 }};
}

// 1.93–1.98. As wide as the road, and over it.
function boardScene({k,course,stand,ground}){
 const q=.978,g=k.site(q,0,0),s=new Section(),foot=14.6,top=26.9;
 g.name='Departure board';
 const sea=-g.position.y-8;
 s.hull(c.navy,slab(-18.6,18.6,-1.3,-.1,foot),slab(-18.6,18.6,-1.3,-.1,top));
 s.block(c.porcelain,0,foot+.12,-.3,37.6,.36,1.7);s.block(c.porcelain,0,top,-.3,37.6,.4,1.7);
 for(const d of [-1,1]){
  s.block(c.porcelain,d*18.4,(foot+top)/2,-.3,.5,top-foot,1.7);
  for(const z of [-2.2,1])s.beam(c.blue,[d*22.2,sea,z*1.6-.5],[d*21.4,top+2.4,z-.5],1);
  for(const y of [3,9,15,21])s.block('#c9d4ec',d*21.6,y,-1.1,1.3,.5,4.4);
  s.block(c.navy,d*20,foot+1.4,-.9,3.6,1.1,1.1);s.block(c.navy,d*20,top-.6,-.9,3.6,1.1,1.1);
  s.drum(c.brass,d*21.4,top+2.4,-1,.7,.1,2.4,6);lamp(s,d*18.6,foot-.05,.4,.55,'#ff5636',1);
 }
 // A walk along the top, for whoever oils the letters.
 s.block(c.navy,0,top+.5,-1.1,42,.6,3);for(const y of [1.6,2.9])s.block(c.porcelain,0,top+y,-2.4,42,.16,.16);
 for(let i=-7;i<=7;i++)s.block(c.porcelain,i*3,top+1.9,-2.4,.16,2.2,.16);
 for(let i=-6;i<=6;i++)lamp(s,i*2.9,foot-.42,.3,.26,c.ember,1);
 wall(s,0,0,0).text('#ffe9c4','OFFICE OF OTHERWISE',0,top-2.62,1.62,{out:.02,weight:.15});
 pour(ground,s,g);
 const turn=flapBoard(g,{width:35.6,height:8.9,y:foot+4.8,z:.12}),spare=new Vector3();
 // Late for something, with the long ladder, along the top and back.
 stand(g,[0,top+.8,-1],0,1.9215,1.984,(t,p,at)=>{
  const span=15,run=t*9.5+4,u=(run/(4*span))%1,back=u>.5,x=(back?2-2*u:2*u)*2*span-span;
  at.position.copy(g.localToWorld(spare.set(x,top+.8,-1)));at.rotation.y=g.rotation.y+(back?-PI/2:PI/2);
  return ['ladder',run/(2.17*size)];
 },[wear.ladder]);
 return {update(t,p){g.visible=p<1.985;if(g.visible)turn(p,t)}};
}

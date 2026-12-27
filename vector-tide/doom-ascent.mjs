import {hydraFort} from './doom-hydra.mjs';
import {doomMarks,fall,hydraAt} from './route-doom.mjs';
import {Section,sides,TAU,coats} from './city-geometry.mjs';
import {v,point} from './moon-forms.mjs';
import {hero} from './doom-characters.mjs';
import {carve,limb,disc} from './doom-cast-forms.mjs';
import {jets,pool} from './jets.mjs';
import {spot} from './spots.mjs';
import {breach} from './breach.mjs';
import {flex} from './place-flex.mjs';
import {deck as deckHeight,clashFrame,held,shoved,slid,thrown} from './place-clash.mjs';
import {bind} from './place-bind.mjs';
import {runwayLight} from './doom-power.mjs';

const ink=0x172337,slate=0x384961,blue=0x436081,metal=0xa1adc7,pearl=0xe9ddcb;
const brass=0xc08754,clay=0xc25e45,wine=0x773b50,teal=0x27818c;
const ice='#82e7ff',sun='#ffd797',burn='#ff784a',snow='#f3fdff';
// What the warning is made of (see coats() in city-geometry.mjs): the crest is rock,
// the gallery steel with brass, the halves of the shield steel behind their paint.
const crest=coats({stone:[0x494356,0x655567,0x3f394e,0x51475b,0x44374e,0x362e44,0x4d4155,0x454058,0x504655,0x494355,0x414053,0x55495d,0x3a374c,ink,slate],
 steel:[metal],brass:[brass]});
const shieldBack=coats({steel:[ink,metal]});
// The five who fell: suits of cloth, Thor in plate with a cloth cape, the Hulk bare.
const fallen={
 'Captain America':coats({cloth:[0x416cb4,0xc44653,0x202e50],leather:[0x383242],skin:[0xc08a81]}),
 'Black Widow':coats({cloth:[0x39334d,0x55374c],leather:[0x383242],skin:[0xc89488,0xc08a81,0xcc7764]}),
 'Hawkeye':coats({cloth:[0x63517e,0xad91ba,0x55374c],leather:[0x383242,0x806688],skin:[0xc89488,0xc08a81]}),
 'Hulk':coats({skin:[0x79a763,0x304845],cloth:[0x625172]}),
 'Thor':coats({steel:[0x6b819d,0xaeb3c1,0x474d63],cloth:[0xb64a57],leather:[0x383242,0x775e4f],skin:[0xb5adc0,0xc08a81]})};
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const polar=(r,a,y)=>[r*Math.cos(a),y,r*Math.sin(a)];

// How far the city has come out of the ground, 0 to 1.
export const risen=p=>ease((p-doomMarks.sokovia+.025)/.032);
// How it flies. It goes on climbing while nobody looks. Then its engines go out one after the other, those in front first.
// So it sinks, tips over to that side, falls back into the hole that it came from, hits it with its edge and slams down.
// y: metres above the road there. lean and roll: how far it tips. spent: how many of the engines are out, 0 to 1.
export function flown(p){
 const from=fall.out+.0055,drop=Math.min(1,Math.max(0,(p-from)/(fall.land-from))),s=(p-fall.land)*161;
 const spent=Math.min(1,Math.max(0,(p-fall.out)/(fall.dead-fall.out))),high=-14+67*risen(p)+44*ease((p-.2225)/.08),slam=ease(s/.26);
 const lean=.24*ease(drop/.94)*(1-.66*slam),roll=-.1*ease(drop)*(1-.6*slam),hop=s>0?1.7*Math.exp(-3.4*s)*Math.abs(Math.sin(5.2*s)):0;
 return {y:high-(high+17)*drop**2.3+hop,lean,roll,turn:.09*risen(p)+.17*drop,drop,spent,slam};
}
// A peaked roof and its gable share the ridge. Window shapes are drawn
// directly on the two street elevations: the front, and the side `out` that
// looks at the road.
function house(s,x,y,z,w,h,d,n,out=1){
 const wall=[0xb9867c,0xe3c2ac,0xbc947b,0x8589a4][n%4],roof=[wine,clay,0x365268][n%3];
 const a=x-w/2,b=x+w/2,f=z+d/2,k=z-d/2,e=y+h,r=e+w*.39;
 // The ground closes the base and the gable closes the top.
 const floor=h=>[[a,h,k],[b,h,k],[b,h,f],[a,h,f]];
 s.hull(wall,floor(y),floor(e),false);
 s.face(wall,[a,e,f],[b,e,f],[x,r,f]);
 s.face(wall,[b,e,k],[a,e,k],[x,r,k]);
 for(const u of [a,b]){
  s.face(roof,[u,e,k-.3],[u,e,f+.3],[x,r,f+.3],[x,r,k-.3]);
  // Fold the fascia across the exposed lip of the roof. The two
  // returns meet the roof, with no internal back or end plates.
  const scale=.105/Math.hypot(x-u,r-e),dx=(e-r)*scale,dy=(x-u)*scale;
  const edge=(l,h)=>[[l-dx,h-dy,f+.195],[l-dx,h-dy,f+.405],
   [l+dx,h+dy,f+.405],[l+dx,h+dy,f+.195]];
  const from=edge(u,e),to=edge(x,r);
  for(let i=0;i<3;i++)s.face(brass,from[i],to[i],to[i+1],from[i+1]);
 }
 if(n%3!==1)s.block(wine,x-w*.31,e+w*.235,z-.17*d,w*.15,w*.43,w*.17);
 s.face(brass,[a,e-.5,f+.04],[b,e-.5,f+.04],[b,e,f+.04],[a,e,f+.04]);
 s.face(wine,[x-w*.09,e+.4,f+.04],[x,e+w*.24,f+.04],[x+w*.09,e+.4,f+.04]);
 s.face(0x835765,[a,y,f+.04],[b,y,f+.04],[b,y+h*.10,f+.04],[a,y+h*.10,f+.04]);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){
  const c=(i+3*j+n)%5?(n%4?sun:burn):ink;
  const u=x+(i-1)*w*.29,l=y+(.14+j*.43)*h,t=l+.25*h;
  const plane=(u,v)=>[u,v,f+.03];
  if(i===1&&!j){
   s.face(ink,[u-w*.09,y,f+.08],[u+w*.09,y,f+.08],[u+w*.09,t,f+.08],[u-w*.09,t,f+.08]);
   s.face(sun,plane(u-w*.09,t),plane(u+w*.09,t),plane(u,t+h*.093));
  }else{
   s.face(c,plane(u-w*.064,l),plane(u+w*.064,l),plane(u+w*.064,t),plane(u-w*.064,t));
  }
  const side=(u,v)=>[out<0?a-.03:b+.03,v,z+u*d];
  s.face(c,side((i-1)*.3-.065,l),side((i-1)*.3+.065,l),side((i-1)*.3+.065,t),side((i-1)*.3-.065,t));
 }
}

function basilica(s){
 s.drum(0x725967,0,-.5,-3,24,21,7,12);
 s.drum(brass,0,5,-3,22,22,1.3,12);
 s.block(pearl,0,13,-3,23,14,20);
 // Copper cupolas over a clerestory of warm arched openings.
 for(const [x,z,y,r,h] of [[0,-3,19,10,13],[-14,5,4,5.1,18],[14,5,4,5.1,18]]){
  const n=10;
  s.drum(0xe9be94,x,y,z,r,r*.94,h,n);
  for(let i=0;i<n;i++){
   const a=TAU*(i+.5)/n;
   const p=(u,l,d=.95)=>[x+r*(d*Math.cos(a)-u*Math.sin(a)),y+h*l,z+r*(d*Math.sin(a)+u*Math.cos(a))];
   for(const side of sides){
    s.face(wine,p(0,.90,.973),p(.19*side,.72,.973),p(.19*side,.23,.973),p(0,.23,.973));
    s.face(sun,p(0,.82,.98),p(.11*side,.69,.98),p(.11*side,.27,.98),p(0,.27,.98));
   }
  }
  const cap=y+h;
  s.drum(brass,x,cap-1,z,r*1.08,r*1.08,1.35,n);
  s.drum(teal,x,cap,z,r*.98,r*.91,r*.57,n);
  s.drum(0x4fa2a6,x,cap+r*.57,z,r*.91,r*.45,r*.52,n);
  s.drum(brass,x,cap+r*1.09,z,r*.45,r*.13,r*.24,n);
  s.drum(sun,x,cap+r*1.33,z,r*.13,0,r*.86,6);
  for(let i=0;i<n;i++){
   const a=i*TAU/n;
   // The feet of each raised rib sit on the adjoining decagon
   // facets. Both sections meet on the same shoulder of the dome.
   const rib=(d,u)=>[-.11,0,.11].map(t=>{
    const radius=r*d+(t===0?.11:-Math.abs(t)*Math.tan(Math.PI/n));
    return [x+radius*Math.cos(a)-t*Math.sin(a),cap+u*r,z+radius*Math.sin(a)+t*Math.cos(a)];
   });
   const foot=rib(.98,0),shoulder=rib(.91,.57),tip=rib(.45,1.09);
   for(const [lo,hi] of [[foot,shoulder],[shoulder,tip]]){
    for(let j=0;j<2;j++)s.face('#eeae68',lo[j],hi[j],hi[j+1],lo[j+1]);
   }
  }
 }
 for(const side of sides){
  s.face(wine,[side*9,19,7.1],[0,27,7.1],[0,19,7.1]);
  s.beam(brass,[side*9,19,7.4],[0,27,7.4],.76);
 }
 for(let i=-1;i<=1;i++)s.block(sun,i*4.4,12,7,2.55,9,.3);
}

function valley(k){
 // Two rows of folded peaks. Keep the saddle behind the airborne town low.
 for(const side of sides)for(let j=0;j<10;j++){
  const t=.139+.023*j,high=j%4===0||j===5;
  const g=k.site(t,side*(high?353:248));
  g.position.y=-10;
  const range=new Section(),h=side<0&&j>=3&&j<=5?102+j*4:high?272:123+j%4*21;
  const tip=[0,h,0];
  const ridge=Array.from({length:9},(_,i)=>{
   const a=i*TAU/9,r=135+22*Math.cos(a*3+j);
   return [polar(r,a,0),polar(r*.58,a+.15,h*(.28+.06*(i%3))),polar(r*.25,a,h*(.64+.16*(i%2)))];
  });
  for(let i=0;i<ridge.length;i++){
   const [a,b,c]=ridge[i],[d,e,f]=ridge[(i+1)%ridge.length];
   range.face(0x3e466a,a,d,b);range.face(0x444669,b,d,e);
   range.face(high?0x77728d:0x495072,b,e,c);range.face(high?0x9b8fa7:0x685b7b,c,e,f);
   range.face(high?0xc6afbb:0x8a7896,c,f,tip);
  }
  k.faces(g,range);
 }
 // The same gabled neighbourhood that will break away from its foundations.
 for(const [i,t] of [.15,.159,.168,.181,.195,.211,.224,.236].entries()){
  for(const side of sides){
   if(side<0&&i>=2&&i<6)continue;
   // Set the nearest roofs back from the forward edge of the keep.
   const g=k.site(t,side*(side<0&&i===1?101:53+(i%3)*7),side<0?-23:-8);
   const town=new Section();
   town.drum(0x53495a,0,-125,0,43,31,125,8);
   town.drum(0x806363,0,-3,0,32,31,3,8);
   for(let j=0;j<4;j++){
    const x=side*(j%2?9:-9),z=j<2?-9:9;
    house(town,x,0,z,12+(i+j)%4,10+(3*i+5*j)%14,14,i+j,-side);
   }
   k.faces(g,town);
  }
 }
}

function sokovia(k,m){
 const site=k.site(m.sokovia,-90);
 site.name='Sokovia · crater';
 const chunk=new Section(),crater=new Section(),shards=new Section(),ring=[];
 // The rim, the matching socket below and the underside of the rock share
 // an irregular perimeter. The moving mass starts nested inside the socket.
 const cliff=Array.from({length:32},(_,i)=>{
  const a=TAU*i/32,w=1-Math.max(0,Math.cos(a));
  return [polar(59,a,-14),polar(67+8*w*Math.sin(i*4),a,-13-i%4),
    polar(68+24*w,a+.03,-32-i%3*5),polar(64+(65+22*Math.sin(i*4))*w,a,-117)];
 });
 const lip=Array.from({length:32},(_,i)=>{
  const a=TAU*i/32,r=54+3*Math.sin(i*2.4);
  return [polar(r,a,0),polar(r*.98,a,-5-i%3),polar(r*.78,a+.03,-15-i%4*2),
   polar(r*.31,a,-28-(i*7)%10)];
 });
 for(const [i,row] of lip.entries()){
  const j=(i+1)%lip.length,next=lip[j],a=TAU*i/32,b=TAU*j/32;
  chunk.face(0x9c7765,[0,0,0],row[0],next[0]);
  for(let l=0;l<3;l++){
   const c=[0x69525a,0x594153,0x393149][l];
   chunk.face(c,row[l],row[l+1],next[l]);
   chunk.face([0x876255,0x735460,0x4a3a50][l],row[l+1],next[l+1],next[l]);
  }
  chunk.face(ink,row[3],[0,-37,0],next[3]);
  const [rim,crown,ledge,root]=cliff[i],[rimB,crownB,ledgeB,rootB]=cliff[j];
  crater.face(0x856572,rim,crown,crownB,rimB);
  crater.face(0x51435a,crown,ledge,ledgeB);
  crater.face(0x6e566b,crown,crownB,ledgeB);
  crater.face(0x3d344a,ledge,ledgeB,root);
  crater.face(0x534259,ledgeB,rootB,root);
  if(i%3===0){
   crater.beam('#b57362',rim,crown,.84);
   crater.beam('#b57362',crown,ledge,.73);
  }
  crater.face(ink,polar(59,a,-14),polar(34,a,-54),polar(34,b,-54),polar(59,b,-14));
  if(i%2===0){
   const nozzle=polar(39,a,-18);
   chunk.drum(ink,nozzle[0],-21,nozzle[2],3.6,3.9,10,7);
   chunk.drum(ice,nozzle[0],-22,nozzle[2],3,3.7,1.8,7);
   // Those in front go out first, and never two at once.
   ring.push({from:polar(39,a,-21.6),to:polar(41,a,-51-(i*11)%17),radius:3.1,out:.3+.6*(.5-.5*Math.sin(a))+.09*((i*5)%7)/7});
  }
  // Small outcrops split away from the slower skirt of the city.
  const r=49+8*Math.sin(i*1.2),x=r*Math.cos(a),z=r*Math.sin(a);
  const h=-17-i%7*3,w=.86+(i*5)%7*.33;
  const top=[x+w,h+w,z],base=[x-w,h-w*1.37,z+w*.81];
  const points=[[x-w,h+w*.6,z],[x+w*.2,h,z+w],[x+w,h-.43*w,z-w],[x-w*.8,h,z-w]];
  for(let l=0;l<4;l++){
   const a=points[l],b=points[(l+1)%4];
   shards.face(i%3?0x956a68:0x755f76,a,b,top);
   shards.face(0x493951,b,a,base);
  }
 }
 // What the town was torn out of the ground with: roots that hang down, and
 // the ends of its old water pipes.
 for(let i=0;i<16;i++){
  const a=TAU*(i+.3)/16,w=.62+.2*(i%3),to=[polar(47,a,-8),polar(49+i%3,a+.05,-15-i%4),polar(46+i%4,a+.13,-22-(i*7)%11)];
  const ring=([x,y,z],q)=>[0,1,2].map(k=>[x+q*Math.cos(k*TAU/3+a),y,z+q*Math.sin(k*TAU/3+a)]);
  const top=ring(to[0],w*1.5),mid=ring(to[1],w);
  for(let k=0;k<3;k++){const l=(k+1)%3;chunk.face(0x4a3038,top[k],top[l],mid[l],mid[k]);chunk.face(0x6b4742,mid[k],mid[l],to[2])}
  if(i%4===1)chunk.beam(0x8f6a5a,polar(44,a+.2,-7),polar(57,a+.2,-7.6),1.9);
 }
 crater.drum(ink,0,-108,0,35,36,55,12);
 k.faces(site,crater);
 chunk.drum(ink,0,-38,0,11,20,15,12);
 chunk.drum(ice,0,-39,0,10,11,2.3,12);
 chunk.drum(teal,0,-40,0,7,10,1.6,12);
 basilica(chunk);
 for(let i=0;i<15;i++){
  const a=i*TAU/15,[x,y,z]=polar(i%3===0?36:41,a,-.2);
  house(chunk,x,y,z,10+i%4,7+(i*7)%12*(i<5?.62:1),10+i%5,i);
  const [u,,w]=polar(43,a+TAU/30,0);
  chunk.drum(0x235457,u,0,w,2.55,0,6+i%8,5);
 }
 const city=k.actor(site,'Sokovia · a city torn from its foundations',0,-14,0,chunk);
 city.rotation.order='YXZ';
 // Its windows and lamps go dark with the engines.
 const windows=city.children.find(o=>o.material.isMeshBasicMaterial),lamps=windows.material=windows.material.clone();
 const rock=k.actor(city,'Falling masonry',0,0,0,shards);
 // Sixteen small engines hold the rim. The big one in the middle reaches down
 // to the crater floor, where its plasma spreads out in a pool.
 const rim=jets(ring,{name:'Lift engines'}),main=jets([{from:[0,-40,0],to:[0,-112,0],radius:11}],{name:'Main lift engine'});
 const floor=pool(35,{name:'Crater glow'});
 floor.mesh.position.y=-52.5;
 city.add(rim.mesh,main.mesh);site.add(floor.mesh);
 const under=spot('#74dcff',104,city),below=spot('#4fc4ff',88,city);
 site.updateWorldMatrix(true,false);
 return (t,p)=>{
  // Nothing of it shows over the roofs of the first streets.
  city.visible=p>.06&&p<.446;
  const lift=risen(p),{y,lean,roll,turn,drop,spent,slam}=flown(p);
  city.position.y=y;
  city.rotation.set(lean,turn,roll);
  // The loose stones hang under it. When it falls, they are slower, and rain down after it.
  rock.position.y=-34*lift+52*ease(drop/.8)-18*slam;
  rock.rotation.y=-.12*lift;
  // The engines light well before the town breaks free, then settle.
  const fire=city.visible?ease((p-m.sokovia+.034)/.014)*(1-.24*ease((p-m.sokovia)/.03)):0;
  const breath=1+.05*Math.sin(t*1.9)+.03*Math.sin(t*4.7);
  // The big one is the last to go: it coughs, burns once more, and is out.
  const last=1-.75*ease((spent-.62)/.08)+.55*ease((spent-.74)/.07)-.8*ease((spent-.86)/.14);
  lamps.color.setScalar(1-.5*bump(spent,.46,.52,.62)-.93*ease((spent-.7)/.3));
  rim.set(t,fire*breath,spent);main.set(t,fire*breath*last);floor.set(t,fire*breath*(1-.35*lift)*last*(1-.4*spent));
  under.position.set(0,city.position.y-47,0).applyMatrix4(site.matrixWorld);
  below.position.set(0,-43,0).applyMatrix4(site.matrixWorld);
  const left=(1-.7*spent)*last;
  under.power=2.3*fire*breath*left;below.power=1.7*fire*breath*left;
 };
}

// A sequence of iron viaducts carries the eye from the intact arch to the
// fractured one. Upper and lower chords share the same springing points.
function pass(k,{course,group}){
 const span=new Section();
 for(let i=0;i<4;i++){
  const t=.23+i*.011,root=k.site(t,0,0,true),s=new Section();
  root.name='High pass';
  for(const side of sides){
   const x=side*23;
   s.block(slate,x,-58,0,7,126,8);
   s.block(blue,x,9,0,5.8,20,6);
   for(const y of [0,16]){
    s.block(brass,x,y,0,7.14,2.5,7);
    s.block(sun,x,y,0,7.3,.4,7.1);
   }
   s.block(ink,x,8,3,3,11,1.1);
   s.block(ice,x,8,3.61,.7,9,.22);
   const end=i===3?5:i===2?7:8;
   const arch=(j,r)=>[side*23*Math.cos(j*Math.PI/16),17+r*Math.sin(j*Math.PI/16),0];
   for(let j=1;j<=end;j++){
    const from=arch(j-1,16),to=arch(j,16),a=arch(j-1,12),b=arch(j,12);
    s.beam(metal,from,to,1.5,4.6);s.beam(brass,a,b,1.15,4.4);
    s.beam(blue,j%2?from:a,j%2?b:to,.82,3);
    s.beam(sun,[a[0],a[1],2.25],[b[0],b[1],2.25],.34);
   }
   if(end<8)s.beam(burn,arch(end,12),arch(end,16),.8,4.7);
   if(i){
    const pin=u=>point(course.point(t-.011+.011*u),x,16-24*u*(1-u)).toArray();
    let a=pin(0);
    for(let j=1;j<=12;j++){
     const b=pin(j/12);
     span.beam(i===3?burn:sun,a,b,.42);
     if(j%3===0&&j!==12){
      const f=course.point(t-.011+.011*j/12),foot=point(f,side*18,-1.89);
      span.beam(brass,b,foot.toArray(),.33);
      span.beam(slate,point(f,side*f.width*.5,-1.89).toArray(),foot.toArray(),.61);
     }
     a=b;
    }
   }
  }
  if(i<2){
   s.drum(brass,0,27,0,1.2,3,6,6);
   s.drum(sun,0,26,0,2,1.6,1.8,6);
   s.drum(ice,0,21,0,.04,1.77,5,6);
  }
  k.faces(root,s);
 }
 k.faces(group,span);
}

// Cut the five rings of the supplied shield along one lightning-shaped
// seam. Both pieces use the same cut and retain their own exposed edges.
function brokenShield(k,holder){
 const plate=k.node(holder,0,7.70,5.25,'Broken shield omen');
 plate.rotation.set(-.04,-.12,.015);
 plate.scale.setScalar(.36);
 const chips=[];
 for(const side of sides){
  const s=new Section(shieldBack);
  const bands=[[0,0],[.424,.15],[.631,-.15],[.792,.085],[.965,-.13],[1,-.13]];
  const colors=['#295da1','#ee3741','#e7f2ff','#e33c44','#ffae63'];
  const p=(j,i,d=0)=>{
   const [r,w]=bands[j],a=i*Math.PI/20*side+w;
   return [10*r*Math.sin(a),10*r*Math.cos(a),.8-1.75*r*r-d];
  };
  for(let i=0;i<20;i++){
   for(let j=0;j<5;j++){
    if(!j)s.face(colors[0],p(0,i),p(1,i),p(1,i+1));
    else s.face(colors[j],p(j,i),p(j+1,i),p(j+1,i+1),p(j,i+1));
    if(!j)s.face(ink,p(0,i,.76),p(1,i+1,.76),p(1,i,.76));
    else s.face(ink,p(j,i,.76),p(j,i+1,.76),p(j+1,i+1,.76),p(j+1,i,.76));
   }
   s.face(metal,p(5,i),p(5,i+1),p(5,i+1,.76),p(5,i,.76));
  }
  for(const edge of [0,20])for(let j=0;j<5;j++){
   s.face(burn,p(j,edge),p(j+1,edge),p(j+1,edge,.76),p(j,edge,.76));
   s.beam(sun,p(j,edge),p(j+1,edge),.14);
  }
  const star=i=>{
   const r=i%2?1.66:3.8,a=i*TAU/10*side+.15;
   return [r*Math.sin(a),r*Math.cos(a),.92];
  };
  for(let i=0;i<5;i++)s.face(snow,[0,0,.94],star(i),star(i+1));
  chips.push(k.actor(plate,'Fracture',0,0,0,s));
 }
 return p=>{
  // Keep daylight between the two held shards even before the cue. The
  // impulse and tilt make the fracture read without reassembling Steve’s shield.
  plate.visible=p>-.053&&p<.055;
  const split=.13*ease((p+.013)/.008)+ease((p+.005)/.0028)-.13*ease((p+.0022)/.004);
  for(let i=0;i<2;i++){
   const sign=sides[i],piece=chips[i];
   piece.position.set(sign*(3.82+.24*split),-sign*(1.75+.21*split),sign*(.26+.11*split));
   piece.rotation.set(sign*.06,sign*(.04+split*.09),-sign*(.092+split*.036));
  }
 };
}

function shadow(s,x,z,w,d){
 for(let i=0;i<14;i++){
  const p=j=>[x+Math.cos(TAU*j/14)*w,.03,z+Math.sin(TAU*j/14)*d];
  s.face(0x1e263b,[x,.03,z],p(i),p(i+1));
 }
}

// The silhouette and its local anchors are independent of track distance:
// another lap can plant the same monument in its own road frame.
// Both timelines use the same ridge profile, down to its faceted outline.
export function warningMountainProfile(rubble){
 const profiles=[[43,0,0,22,16],[44,4,0,20,15],[43,9,-.6,18,13],
  [42,15,-2.2,15,11],[46,22,-4,13,9],[44,29,-6.5,10,7],[44,36,-7,7,4.8],[43,40,-8,3.8,2.6]];
 const shades=[0x343046,0x42435c,0x333448,0x494355,0x41364c,0x474057,0x51495e];
 const variance=[1,.91,1.04,.87,1.13,.97,.93,1.08,1.02];
 const rim=(profile,i,side)=>{
  const [x,y,z,w,d]=profiles[profile],a=TAU*(i+.33)/variance.length,r=variance[(i+side)%variance.length];
  return [x+Math.cos(a)*w*r,y+((i*3+profile)%5-2)*.49,z+Math.sin(a)*d*r];
 };
 for(let j=0;j<profiles.length-1;j++)for(let i=0;i<variance.length;i++){
  const n=(i+1)%variance.length,a=rim(j,i,j%2),b=rim(j,n,j%2);
  const c=rim(j+1,n,(j+1)%2),d=rim(j+1,i,(j+1)%2);
  rubble.face(shades[(i+j)%shades.length],a,d,b);
  rubble.face(shades[(i*2+j+1)%shades.length],b,d,c);
  if(j===profiles.length-2)rubble.face(0x51495e,[43,41,-8],d,c);
 }
}

function fallenAvengers(k,stage){
 const bodies=k.node(stage,0,0,0,'Fallen Avengers on the crest');
 bodies.userData.dynamic=true;
 const rubble=new Section(crest);
 warningMountainProfile(rubble);
 for(let i=0;i<19;i++){
  const a=i*2.39,x=43+(10+i%6)*Math.cos(a),z=(6+i%5)*Math.sin(a);
  rubble.drum(i%3?0x494356:0x655567,x,.02,z,.9+i%4*.47,.55,.5+i%5*.32,5,a);
 }
 for(const [x,y,z,w,d] of [[41,11,12,12,4],[33,21,5,9,4],[52,23,6,8,4],[44,31,1,11,4],[45,36,-3,8,4]]){
  // Each resting ledge has a rock spur running back into the slope.
  // The undersides are particularly exposed on the two return passes.
  const root=[43,y-6,-4],toe=[x,y-2,z+d*.48];
  const a=[x-w*.45,y+.3,z],b=[x+w*.45,y+.3,z];
  const lip=[x,y+.32,z+d*.8];
  rubble.face(0x3f394e,a,lip,toe);rubble.face(0x51475b,b,toe,lip);
  rubble.face(0x44374e,root,a,toe);rubble.face(0x362e44,root,toe,b);
  rubble.face(0x4d4155,root,b,a);
  rubble.drum(0x454058,x,y,z,w*.51,w*.42,2,6,.28);
  rubble.face(0x504655,[x-w/2,y+1.5,z-d],[x+w/2,y+1.5,z-d],[x+w/3,y+1.5,z+d],[x-w/3,y+1.5,z+d]);
 }
 k.faces(bodies,rubble);
 const cast=[
  ['Captain America',41,14.3,13.2,.83,-1.39,-.49,0x416cb4,0xc44653],
  ['Black Widow',32.8,24.5,7.3,.73,-1.38,-.71,0x39334d,0xcc7764],
  ['Hawkeye',51.7,26.7,7.4,.82,-1.48,.43,0x63517e,0xad91ba],
  ['Hulk',44,34.6,2.3,1.08,-1.44,-.64,0x79a763,0x625172],
  ['Thor',45,39.4,-2.2,.86,-1.41,1.02,0x6b819d,0xb64a57]
 ];
 for(const [name,x,y,z,scale,pitch,yaw,body,accent] of cast){
  const g=k.node(bodies,x,y,z,name),form=new Section(fallen[name]);
  const hulk=name==='Hulk',captain=name==='Captain America',thor=name==='Thor';
  const w=hulk?1.20: name==='Black Widow'?.81:1;
  g.rotation.order='YXZ';
  g.rotation.set(pitch,yaw,0);
  g.scale.setScalar(scale);
  // Folded silhouettes keep the actual shoulder/hip contact and identities
  // apparent from a distance; no facial or injury detail is needed.
  form.block(hulk?accent:body,0,5.25,0,3.35*w,2.10,2.3);
  carve(form,body,[[5.90,1.48*w,1.12],[7,1.68*w,1.26],[9.63,2.45*w,1.31],[10.19,1.88*w,1.12]],6);
  carve(form,captain?body:thor?0xb5adc0:hulk?body:0xc89488,[[10.1,.84*w,.82,.10],[10.8,1.25*w,1.10,.16],[11.89,1.29*w,1.06,.08],[12.42,.88*w,.83,0]],6);
  form.block(captain?0x202e50:hulk?0x304845:thor?0x474d63:0x55374c,0,12.12,-.12,2.64*w,.64,2.4);
  for(const d of sides){
   const knee=[d*(1.65+(d>0?.42:0)),2.92,d*.35], boot=[d*1.72,.54,d*.32+.26];
   const upper=[d*2.23*w,9.71,0],elbow=[d*(3.55*w+(d>0?.72:0)),7.23,.45],hand=[d*(4.14*w-(d>0?.11:.65)),6.6,1.13];
   limb(form,hulk?accent:body,[d*1.17*w,5.93,0],knee,1.05*w,.81*w,5);
   limb(form,hulk?body:accent,knee,boot,.76*w,.64*w,5);
   form.block(hulk?body:0x383242,boot[0],.54,boot[2]+.34,w*1.44,1,1.72);
   limb(form,body,upper,elbow,1.12*w,.78*w,5);
   limb(form,hulk?body:accent,elbow,hand,.78*w,.61*w,5);
   form.block(hulk?body:0xc08a81,hand[0],hand[1],hand[2],w*1.42,1.26,1.17);
   if(thor)for(let i=0;i<3;i++)disc(form,'#b8c5d4',d*1.08,9.44-i*1.10,1.36,.39,.39,6);
  }
  if(captain){
   const shape=i=>[Math.sin(i*TAU/10)*(i%2?.43:1),9.2+Math.cos(i*TAU/10)*(i%2?.43:1),1.36];
   for(let i=0;i<10;i++)form.face('#f6f2ee',[0,9.2,1.36],shape(i),shape(i+1));
   form.block(accent,0,7.02,1.32,2.85,.55,.20);
  }
  if(thor){
   form.face(accent,[-2.1,10.3,-1.25],[2.1,10.3,-1.25],[3.15,1,-2.6],[-2.92,1,-2.33]);
   form.beam(0x775e4f,[3.9,6.6,1.12],[4.74,10.4,.92],.43);
   form.block(0xaeb3c1,4.77,10.39,.95,3,1.66,1.31);
  }
  if(name==='Hawkeye'){
   form.beam(0x806688,[-2.7,9.6,1.53],[1.4,6.1,1.42],.46,.3);
   form.beam('#c6acca',[-4.4,5.5,.77],[-4.86,8.1,.94],.14);
   form.beam('#c6acca',[-4.86,8.1,.94],[-3.8,10.24,1.08],.14);
  }
  k.faces(g,form);
 }
 return bodies;
}

function visionPortal(k,stage){
 // The warning breach is smaller, tilted and jagged. Its bruise-orange
 // inner rim and dark centre distinguish it from the earlier blue sky portal.
 const gate=k.node(stage,49,58,-24,'Ominous vision breach');
 gate.userData.dynamic=true;
 gate.rotation.y=-.27;
 const storm=breach(24,{mouth:.56,turn:-1,arcs:.8,core:'#ffe9cf',body:'#ff7a45',edge:'#8e2a5c',deep:'#160a1a',name:'Bruised storm'});
 storm.mesh.scale.y=.8;
 gate.add(storm.mesh);
 const glare=spot('#ff6a40',120,gate);
 const fleet=[],hull=new Section();
 for(const d of sides){
  const q=(x,y,z)=>[d*x,y,z];
  const tip=q(11,.05,-3.2),shoulder=q(3.9,.65,1),root=q(1.02,.18,3.6),tail=q(3,-.2,-4.4);
  hull.face(0x302a46,tip,shoulder,root,tail);
  hull.face('#6e4a63',tip,shoulder,root);
  hull.face('#42374f',tail,tip,q(3.8,-.52,-.92),root);
  hull.beam('#dc8190',q(2.5,.18,-3.9),q(8,.11,-2.8),.18);
  hull.beam('#b477a3',q(1.1,.44,2.4),q(3.3,.56,.55),.13);
 }
 hull.drum(0x26253c,0,-.6,0,1.74,1.27,1.52,7);
 hull.face('#f6b591',[-.55,.84,-.4],[0,.88,1.5],[.55,.84,-.4]);
 for(let n=0;n<4;n++){
  const ship=k.actor(stage,'Ship crossing the vision breach '+(n+1),0,0,0,hull);
  const spawn=[[-.004,-.84,.72],[.002,.77,.82],[.010,.94,.58],[.017,-.60,.58]][n];
  fleet.push({ship,spawn});
 }
 return (d,t)=>{
  // Ground the invasion in distance so skips and reduced motion use the
  // same silhouettes, births and departure paths as a continuous watch.
  // It is a separate light cue. The mountain can rise under a clear sky
  // before the breach gradually comes into focus; neither cue needs a clock.
  const clarity=ease((d+.034)/.020)*(1-ease((d-.025)/.014));
  storm.set(t,clarity,(d+.012)/.02);
  gate.visible=clarity>.001;
  gate.localToWorld(glare.position.set(0,-2,16));
  glare.power=1.7*clarity;
  for(const {ship,spawn:[begin,side,scale]} of fleet){
   const u=(d-begin+.019)/.032;
   ship.visible=clarity>.54&&u>=0&&u<1.44;
   // Always park out-of-shot meshes next to the breach, never on the road.
   const spread=ease(u);
   ship.position.copy(gate.position);
   ship.position.x+=side*(4+24*spread);
   ship.position.y+=side*3+(4+5*side)*spread;
   ship.position.z+=48*Math.min(1.44,Math.max(0,u));
   ship.rotation.set(-.12-side*.16,-.22+side*.56*spread,-side*.21);
   ship.scale.setScalar(scale*(.71+.28*spread));
  }
 };
}

export function warningMonument(k,at){
 const stage=k.site(at),ground=new Section(crest);
 stage.name='Tony’s warning';
 // Keep this complete tableau as one moving set. Static batching would
 // otherwise leave its stone base behind while the sculpted actors rise.
 stage.userData.dynamic=true;
 const stageHome=stage.position.y;
 const skyMark=k.site(at);
 skyMark.name='Tony’s warning sky cues';
 skyMark.userData.dynamic=true;
 ground.block(ink,40,-58,4,35,113,35);
 ground.block(slate,40,-1.7,4,39,3.4,39);
 ground.block(brass,40,-1.6,4,39.5,.42,39.5);
 shadow(ground,29,3,8,5);
 shadow(ground,47,10,8.6,8.6);
 // An exposed spur of the same rock links his seated silhouette to the
 // mountain. Its slanted face supports the armor rather than hiding it.
 const a=[46.4,.04,9.3],b=[54.0,.04,9.4],c=[53.2,7.7,11.1],d=[46.9,9.9,7.3],e=[54.5,.04,12.0],f=[47.3,.04,14.9];
 ground.face(0x494355,a,b,c,d);ground.face(0x414053,c,b,e);ground.face(0x55495d,d,c,e,f);ground.face(0x3a374c,a,d,f);
 shadow(ground,51.6,16.7,6.0,4.3);
 // Leaving only half the gallery standing lets the sky show through
 // behind the first separation. The projector is seated in the stone.
 for(const [x,z,h] of [[24,-13,10],[32,-13,7],[55,-13,22],[57,0,13],[56,19,6]]){
  ground.block(blue,x,h*.47,z,5,h,5);
  ground.block(metal,x,h-.8,z,5.4,1.15,5.4);
  if(h<12)ground.beam(brass,[x-1,h-1,z],[x-1.5,h+3,z],.41);
 }
 k.faces(stage,ground);
 const figure=k.node(stage,51.1,-5.68,14.1,'Tony beneath the mountain');
 figure.rotation.order='YXZ';
 figure.rotation.set(-.195,-.12,-.059);
 const holder=hero(k,figure,'warning',1.20);
 const bodies=fallenAvengers(k,stage),split=brokenShield(k,holder),omen=visionPortal(k,skyMark);
 return (t,p)=>{
  const d=p-at;
  // Switch visibility only while the crest is well below the horizon; all
  // geometry in the readable approach is physically lifted, not toggled.
  // Distance binding also makes direct chapters and Reduce Motion agree.
  const lift=ease((d+.053)/.044)*(1-ease((d-.031)/.024));
  stage.position.y=stageHome-156*(1-lift);
  figure.visible=bodies.visible=stage.visible=d>-.053&&d<.055;
  split(d);omen(d,t);
 };
}

function warning(k,m){
 const monument=warningMonument(k,m.warning);
 // Pairs of masonry vaults along the failing causeway. Copper lining
 // continues up the broken edges and gives way to the runway lights.
 for(const side of sides)for(let j=0;j<5;j++){
  if(side>0&&j===3)continue;
  const g=k.site(.27+j*.012,side*(42+6*(j%3)),-8);
  const s=new Section(),h=[29,23,15,9,6][j],x=-side*7;
  s.block(ink,0,-56,0,28,110,46);
  s.block(slate,0,-1,0,31,2,49);
  for(const z of [-17,0,17]){
   s.block(blue,x,h*.5,z,5,h,5);
   s.block(brass,x,h-.5,z,6,2.2,6);
   s.block(sun,x,h-.2,z,6.3,.31,6.2);
   if(z<17){
    const a=[x,h,z],b=[x,h,z+17],c=[x,h+4,z+8.5];
    s.beam(metal,a,c,1.2);s.beam(metal,b,c,1.2);
    s.beam(brass,a,b,.58);
   }
  }
  k.faces(g,s);
 }
 return monument;
}

// Cross sections of the fuselage and nacelles, nose along +X. The wing
// box enters the fuselage and the pylons start inside their wing panels.
function airliner(){
 const s=new Section(),n=16;
 const section=(x,h,r,z=0)=>Array.from({length:n},(_,i)=>[x,h+r*Math.cos(i*TAU/n),z+r*Math.sin(i*TAU/n)]);
 const rows=[[-34,3,.35],[-23,1.4,2.7],[-17,.5,4],[20,.5,4],[25,.36,3.72],[28,-.24,2.93],[31,-.57,1.48],[32,-.6,.13]];
 let last;
 for(const [j,row] of rows.entries()){
  const ring=section(...row);
  if(j)for(let i=0;i<n;i++){
   const band=Math.min(i,n-1-i),window=j===5&&band<4;
   const color=window?ink:band>=5?blue:band===4?teal:pearl;
   const a=(i+1)%n;
   s.face(color,last[i],last[a],ring[a],ring[i]);
  }
  last=ring;
 }
 for(const side of sides){
  for(let i=0;i<19;i++){
   const x=i*1.98-16;
   s.face(ink,[x,1.1,side*3.93],[x+.94,1.1,side*3.93],[x+.94,2.21,side*3.7],[x,2.21,side*3.7]);
  }
  const arrow=(a,b,c,d,r,y,dy)=>{
   const wing=h=>[[a,h,0],[b,h,0],[c,h+dy,side*r],[d,h+dy,side*r]];
   s.hull(metal,wing(y-.56),wing(y+.25));
   s.beam(teal,wing(y)[3],wing(y)[0],.68);
   s.beam(side<0?burn:ice,wing(y)[3],wing(y)[2],.78);
  };
  arrow(-9,10,-12,-17,32,-.7,2.5);
  arrow(-31,-22,-30,-34,11,2.15,1.3);
  const z=side*13;
  s.beam(blue,[-.5,.23,z],[4,-3.15,z],2);
  const rear=section(-2,-3.2,1.62,z),front=section(6,-3.2,2.46,z),rim=section(6.24,-3.2,2.1,z);
  s.hull(pearl,rear,front,false);s.hull(teal,front,rim,false);
  for(let i=0;i<n;i++){
   s.face(ink,[6.26,-3.2,z],rim[i],rim[(i+1)%n]);
   s.face(ink,[-2,-3.2,z],rear[i],rear[(i+1)%n]);
  }
  s.beam(metal,[6,-3.2,z],[6.6,-3.2,z],.88);
 }
 const tail=z=>[[-21,3,z],[-31,3,z],[-34,16,z],[-30,16,z]];
 s.hull(teal,tail(-.57),tail(.57));
 for(const d of sides)s.face(sun,[-30.7,11,d*.6],[-31,14,d*.6],[-26.8,10.7,d*.6],[-25.7,8.9,d*.6]);
 return s;
}

// The bridge screens the far runway during the warning. Its first floor
// continues over the carriageway. Crossing it reveals the waiting pair.
function airbridge(k){
 const g=k.site(.325,0,0,true),s=new Section();
 g.name='Transfer hall';
 s.block(ink,0,24,0,154,20,23);
 s.block(slate,0,14,0,158,1.3,24.2);
 s.block(blue,0,34,0,158,2,24);
 s.block(brass,0,32,11.6,154,.6,.4);
 for(const side of sides){
  s.block(ink,side*50,-41,0,56,110,23);
  s.block(blue,side*24,7,0,4.5,16,24);
  s.block(brass,side*21.78,6,0,.48,14,24.24);
  s.block(ice,side*19,13.3,0,.77,.3,23);
  s.block(sun,side*24,11,0,5.3,.46,24.5);
  for(let i=0;i<8;i++){
   const x=side*i*9;
   s.block(0x254461,x+side*4.5,23,11.6,8.52,13,.38);
   s.beam(slate,[x,i%2?16:30,11.9],[x+side*9,i%2?30:16,11.9],1);
   s.block(i%2?ice:sun,x+side*4.5,15.35,11.65,6,.38,.4);
  }
  for(let j=-8;j<=8;j+=4)s.beam(j===0?ice:metal,[0,13.28,j],[side*22,13.28,j],.5);
 }
 k.faces(g,s);
}

function runway(k,course,site,m){
 // Sweep the inner kerbs along the real spline. The outer hardstands are
 // straight. They meet halfway across the apron in each cross section.
 site.updateWorldMatrix(true,false);
 for(const side of sides){
  const s=new Section();
  let prev;
  for(let i=0;i<=60;i++){
   const t=m.airport+(i-34)*.0019;
   const f=course.point(t);
   const curb=site.worldToLocal(point(f,side*(f.width/2+3.5),-1.2));
   const z=curb.z,y=deckHeight(z);
   const p=(u,h=0)=>[curb.x+side*u,y+h,z];
   if(prev){
    const join=(c,u,w,h)=>s.face(c,prev(u,h),p(u,h),p(w,h),prev(w,h));
    const end=[side*196,y,z],far=[side*196,...prev(0).slice(1)];
    s.face(0x364156,prev(0),p(0),end,far);
    s.face(ink,p(0),prev(0),prev(0,-112),p(0,-112));
    s.face(slate,far,end,[side*196,y-112,z],[side*196,far[1]-112,far[2]]);
    join('#f3bd69',.7,1.24,.035);
    join(0x928666,15,15.74,.035);
    if(i%3===0)join(metal,9,10.3,.035);
    if(i===13||i===46)for(let j=0;j<5;j++)join(pearl,1.8+j*2.7,3.52+j*2.7,.036);
   }
   if(i%2===0){
    s.block(slate,...p(.5,.2),1,.62,1);
    s.block(i%8===0?burn:ice,...p(.5,.66),.9,.47,.94);
   }
   if(i%3===0&&(i<13||i>46)){
    // Approach bars step down to the painted runway thresholds.
    const h=2.5+.16*Math.abs(i<13?i-13:i-46);
    s.block(slate,...p(8,h*.5),.6,h,.8);
    s.block(brass,...p(8,h),5,.5,.5);
    for(const dx of [-1.85,0,1.85])s.block(i%2?sun:burn,...p(8+dx,h+.52),.87,.62,.6);
   }
   if(i===0||i===60)s.face(slate,p(0),p(0,-112),[side*196,y-112,z],[side*196,y,z]);
   prev=p;
  }
  k.faces(site,s);
 }
}

function terminal(k,site,side){
 const g=k.node(site,side*113,0,3,'Terminal concourse');
 const s=new Section(),cool=side<0;
 const x=u=>side*u;
 const bay=24;
 s.block(ink,x(25),4,0,50,25,10*bay);
 s.block(slate,x(25),20,0,50.4,9,10*bay+.4);
 s.block(brass,x(22),11,0,59,1.2,10*bay+.8);
 for(let j=0;j<10;j++){
  const z=(j-5)*bay;
  const panel=(u,h,t)=>[x(u),h,z+t*bay];
  // Sloping blue glass, a bright mullion and one diagonal reflection.
  const glass=(h,t)=>panel(-.8-3.2*(h-11)/14,h,t);
  const top=t=>glass(25,t),bottom=t=>glass(11,t);
  s.face(cool?'#2a6388':'#886462',top(0),top(1),bottom(1),bottom(0));
  s.face(cool?'#3c82a2':'#ad8267',panel(-4.12,25,0),panel(-4.12,25,.38),panel(-.92,11,.79),panel(-.92,11,.56));
  for(let a=0;a<4;a++){
   const t=a/4;
   s.beam(blue,bottom(t),top(t),.45);
   // Inlay the light at the glass slope with the same bright ridge
   // and the same gap either side of each mullion.
   const strip=u=>[glass(12.71,u),panel(-1.81,12.71,u),panel(-1.81,13.29,u),glass(13.29,u)];
   const left=strip(t+.025),right=strip(t+.21);
   for(let j=0;j<3;j++)s.face(cool?ice:sun,left[j],right[j],right[j+1],left[j+1]);
  }
  const color=j%2?pearl:metal;
  const tooth=(t,y)=>[panel(-14,y,t),panel(51,y+4,t)];
  const [a,b]=tooth(0,25),[c,d]=tooth(.5,30),[e,f]=tooth(1,25);
  s.face(color,a,b,d,c);s.face(0x7187a4,c,d,f,e);
  s.beam(metal,a,c,1.08);s.beam(metal,c,e,1.08);
  const foot=panel(-9,-9,.5),fork=panel(-9,15,.5);
  s.beam(slate,foot,fork,2.2);s.beam(brass,fork,a,1.4);s.beam(brass,fork,e,1.4);
  s.beam(snow,panel(-14,24.6,0),panel(-14,24.6,1),.48);
  if(j%3===0){
   s.block(blue,x(-15),8,z+12,31,5,5);
   s.block(metal,x(-15),10.6,z+12,32,.5,5.6);
   s.block(slate,x(-29),2,z+12,2,12,3.7);
   s.block(ice,x(-15),8,z+14.6,29,1.05,.26);
  }
 }
 k.faces(g,s);
}

function tower(k,site){
 const g=k.node(site,-45,deckHeight(175),175,'Air traffic control');
 const s=new Section();
 s.drum(blue,0,-4,0,14,8,10,10);
 s.drum(metal,0,5,0,7,4.1,39,10);
 for(let i=0;i<10;i++){
  const a=TAU*i/10,b=TAU*(i+1)/10;
  s.beam(blue,polar(7,a,5),polar(4.4,a,43),1.24);
  s.face(i%3?'#366b91':'#59b6ce',polar(10,a,47),polar(10,b,47),polar(14,b,55),polar(14,a,55));
  s.beam(metal,polar(10,a,47),polar(14,a,55),.6);
 }
 s.drum(blue,0,39,0,5.9,12,7,10);
 s.drum(sun,0,45.9,0,12,12,1.2,10);
 s.drum(ink,0,47,0,9,9,9,10);
 s.drum(metal,0,55,0,15,13,2.5,10);
 s.drum(ink,0,57.5,0,10,8,1.5,10);
 s.drum(blue,0,59,0,1.7,.84,7,8);
 s.drum(burn,0,63,0,2,2,.86,8);
 k.faces(g,s);
 const radar=new Section();
 radar.block(ink,0,0,0,15,3,1.4);
 radar.block(ice,0,0,.73,14.7,1.45,.18);
 radar.block(burn,0,0,-.73,14.7,1.45,.18);
 return k.actor(g,'Sweep radar',0,66,0,radar);
}

// Up to `b` and back again, over by `c`.
const bump=(x,a,b,c)=>ease((x-a)/(b-a))*(1-ease((x-b)/(c-b)));
function confrontation(k,site){
 const armor=k.node(site,-44,12,0,'Runway · repulsors');
 const cap=k.node(site,32,0,0,'Runway · shield');
 armor.userData.dynamic=cap.userData.dynamic=true;
 const charge=hero(k,armor,'charge',3);
 const defend=hero(k,cap,'defend',3);
 // Both have knees, a waist and a neck now, so weight can go through them.
 const suit=flex(charge,{arm:1,stance:[-1.25,1.25]}),guard=flex(defend,{arm:-1,stance:[1.25,-1.25]});
 const shades=[['the armour',12],['the shield',13.2]].map(([name,w])=>{const s=new Section();shadow(s,0,0,w,w*.58);return k.actor(site,'Shade of '+name,0,0,0,s)});
 // The two boot jets run directly down from the soles in figure space.
 const ray=new Section(),flare=new Section();
 const boots=jets(sides.map(side=>({from:[side*7.8,.6,side*3.75],to:[side*7.8,-15,side*3.75],radius:2.1})),{name:'Boot jets'});
 armor.add(boots.mesh);
 const wash=pool(15,{name:'Wash of the boots'});
 site.add(wash.mesh);
 // The clash lights both armours and the tarmac.
 const clash=spot('#a9e4ff',95,site);
 ray.drum(snow,0,0,0,.91,1.31,1,9);
 for(let j=0;j<15;j++){
  const a=TAU*j/15;
  const p=(r,h)=>[r*Math.cos(a),r*Math.sin(a),h];
  const l=5+((j*7)%10);
  flare.face(j%2?sun:ice,p(0,0),p(l,2.3),[2.5*Math.cos(a+.58),2.5*Math.sin(a+.58),.56]);
  if(j%3===0)ray.beam(ice,polar(1.33,a,0),polar(1.8,a,1),.25,.2);
 }
 const bolt=k.actor(site,'Palm to shield',0,0,0,ray);
 const impact=k.actor(site,'Shield flare',0,0,0,flare);
 // What the shield throws away again.
 const spent=new Section();
 spent.drum(snow,0,0,0,.62,.34,1,6);
 for(let j=0;j<3;j++)spent.beam(ice,polar(.85,TAU*j/3,0),polar(.85,TAU*j/3,1),.24,.16);
 const glance=k.actor(site,'Ray off the shield',0,0,0,spent);
 // It goes out over the whole field, and no haze takes its light.
 glance.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.fog=false}});
 const palm=v(0,0),shield=v(0,0),axis=v(0,0),up=v(0,1),chest=v(0,0);
 const lit=runwayLight(site),glow={palm,chest,shield,wind:0};
 const {sin,PI}=Math,one=x=>Math.min(1,Math.max(0,x));
 return (t,d)=>{
  const approach=ease((d+.075)/.046),rush=ease((d+.029)/.024);
  const strike=d+.005,contact=ease(strike/.0007),release=1-ease((d-.002)/.006);
  const reach=ease((strike+.001)/.001),fire=contact*release,beam=reach*release;
  const peak=bump(d,-.005,-.0025,.001);
  // The armour drops the last fifteen metres, takes them with its knees, and slides on
  // until it stands where it wants to stand. Then it winds up.
  const fall=one((d+.0225)/.0115),air=1-ease((d+.0145)/.0035),grip=slid(d+doomMarks.airport);
  const dent=bump(d,-.0112,-.0097,-.0052),wind=ease((d+.0088)/.0032)*(1-contact),after=ease((d-.004)/.004);
  armor.rotation.set(.12*approach*air,.44+.47*ease((d+.029)/.018),-.15*ease((d+.029)/.01)*air,'ZXY');
  armor.position.set(-68+24*approach+4*fall+7*grip-1.6*fire,(24-9*approach)*(1-fall**2.4)+.63*sin(t*2.6)*air,-54+48*approach+.5*fall+5.5*grip);
  const trail=[0,.45*air,-1.2*air],slide=bump(d,-.011,-.0085,-.0055);
  suit.set({lean:[.08+.025*sin(t*1.3)*air+.36*dent+.13*grip+.1*wind-.2*fire+.12*after,.24*wind-.2*fire+.1*after,0],
   head:[.16*air-.26*dent-.1*grip+.05*fire,.34-.12*grip-.2*wind+.16*fire,0],hip:[0,-2.05*dent-.5*grip-.3*wind-.15*fire,.15*grip],
   arm:[0,.16*fire-.2*wind-1.5*after,-1.25*wind+.4*fire+.04*sin(t*17)*fire-1.7*after],feet:[trail,[0,trail[1],trail[2]+.9*slide]]});
  // He sees it coming, jumps, and takes the ray with his whole body. It pushes him back
  // over the concrete. Then he throws it over his shoulder and takes the step back.
  const ready=ease((d+.0255)/.007),sink=bump(d,-.0207,-.0181,-.0166),hop=one((d+.0178)/.0056),tuck=sin(PI*hop),thump=bump(d,-.0124,-.0108,-.0062);
  const brace=ease((d+.0085)/.003),shove=shoved(d+doomMarks.airport),swat=ease((d+.0027)/.0034)*(1-.75*ease((d-.0035)/.0035));
  const step=one((d-.0035)/.0035),far=1.1*ease(step),first=one(2*step),last=one(2*step-1),calm=1-ready;
  cap.rotation.y=-.6-.34*rush+.06*fire;
  cap.position.set(36.5-4.5*hop+5.4*shove+3*far*sin(cap.rotation.y),18.4*hop*(1-hop),-4.5+4.5*hop-.4*shove+3*far*Math.cos(cap.rotation.y));
  guard.set({lean:[.03+.02*sin(t*1.1)+.1*ready+.16*thump+.14*brace+.18*fire*(1-swat)-.14*swat,.05*sin(t*.5)*calm-.08*brace-.72*swat,0],
   head:[-.2*calm-.05*ready+.12*brace-.2*swat,-.34+.1*brace+.3*swat,0],hip:[.13*sin(t*.8)*calm,-.35*ready-sink-.55*thump-.45*brace-.4*fire*(1-swat)+.35*swat,0],
   arm:[0,.5*ready+.9*brace+.4*swat,.3*ready-.8*fire*(1-swat)+.7*swat],
   feet:[[0,1*tuck+.75*sin(PI*first),-.3*tuck+1.1*ease(first)-far],[.25*brace*(1-last),1.4*tuck+.5*sin(PI*last),-.9*tuck-1.2*brace*(1-ease(last))+1.1*ease(last)-far]]});
  // Sample the white disc and the raised centre of the star on the
  // supplied sculptures after the lunge and recoil. Both are expressed
  // in the runway frame so no camera or road banking enters the beam.
  suit.reach(palm.set(2.8,11,6.58)).multiply(charge.scale).applyQuaternion(armor.quaternion).add(armor.position);
  guard.reach(shield.set(-1.7,9.4,5.41)).multiply(defend.scale).applyQuaternion(cap.quaternion).add(cap.position);
  axis.subVectors(shield,palm);
  bolt.visible=beam>.001;
  impact.visible=fire>.001;
  bolt.position.copy(palm);
  bolt.scale.set(beam*(1+.5*peak),axis.length()*reach,beam*(1+.5*peak));
  bolt.quaternion.setFromUnitVectors(up,axis.normalize());
  impact.position.copy(shield);
  impact.rotation.set(0,cap.rotation.y*.6,t*1.2);
  // It stops flickering while the blow is held. The sparks round it are in place-airfield.
  impact.scale.setScalar(.72*fire*(.81+.16*(peak+(1-peak)*sin(t*14))));
  const off=ease((d+.0029)/.0006)*release;
  glance.visible=off>.001;
  glance.position.copy(shield);
  glance.scale.set(off*2,430*off,off*2);
  glance.quaternion.setFromUnitVectors(up,thrown(d+doomMarks.airport,shield,axis));
  const [under,below]=shades,low=1-.6*one(armor.position.y/24);
  under.position.set(armor.position.x,0,armor.position.z);under.scale.setScalar(low);
  below.position.set(cap.position.x+1,0,cap.position.z-1);below.scale.setScalar(1-.25*tuck);
  boots.mesh.position.set(0,3*trail[1],3*trail[2]);
  boots.set(t,air*(.58+.42*Math.max(1-approach,bump(d,-.022,-.0125,-.0105))));
  wash.mesh.position.set(armor.position.x,.12,armor.position.z-2);
  wash.set(t,air*ease((13-armor.position.y)/9));
  // Before the shot the light is in his hand.
  site.localToWorld(clash.position.copy(palm).lerp(shield,contact)).y+=3*contact;
  clash.power=1.2*wind+2.6*fire*(1+.3*peak);
  // The chest and the palm light up with the blow (doom-power.mjs).
  suit.reach(chest.set(0,10,1.9)).multiply(charge.scale).applyQuaternion(armor.quaternion).add(armor.position);
  glow.wind=wind;lit(t,d,glow);
 };
}

function airport(k,{course,scene},m){
 const site=k.site(m.airport);
 site.name='Airport · two teams';
 airbridge(k);
 runway(k,course,site,m);
 const plane=airliner(),gear=new Section();
 for(const [x,z] of [[21,0],[-5,4],[-5,-4]]){
  gear.beam(blue,[x,-2,z*.68],[x,-7,z],.8);
  gear.block(ink,x,-7.03,z,2.81,2.54,1.63);
 }
 for(const side of sides){
  terminal(k,site,side);
  const stand=k.node(site,side*67,deckHeight(side*67),side*67);
  stand.rotation.x=-Math.atan(.037);
  const parked=k.node(stand,0,.69*8.3,0,'Parked jet');
  parked.rotation.y=side>0?2.63:.42;
  parked.scale.setScalar(.69);
  k.faces(parked,plane);
  k.faces(parked,gear);
  const shade=new Section();
  shadow(shade,0,0,20,6);
  k.faces(stand,shade);
 }
 const radar=tower(k,site);
 const jet=k.actor(site,'Crossing transport plane',0,0,0,plane);
 jet.scale.setScalar(1.21);
 const duel=confrontation(k,site);
 // What moves here cannot be seen from the first half of the way, and the plane is miles away
 // before and after it crosses.
 const moving=[radar,...site.children.filter(o=>o.userData.dynamic&&o!==jet)];
 if(scene)bind(scene,site);
 return (t,p)=>{
  const near=p>.2&&p<.42;
  for(const o of moving)o.visible=near;
  radar.rotation.y=t*1.45;
  const d=p-m.airport,u=(d+.040)/.024;
  jet.visible=near&&Math.abs(u)<1.6;
  jet.position.set(470*u,59+44*Math.max(-.5,u),108-33*u);
  jet.rotation.set(-.17*Math.sin(u*3),.08,.14);
  duel(t,held(clashFrame(p,t))-m.airport);
 };
}

export function ascent(k,context,m){
 valley(k);pass(k,context);
 const hydra=hydraFort(k,hydraAt,context.scene);
 const lift=sokovia(k,m),vision=warning(k,m),teams=airport(k,context,m);
 // The mountain itself goes along into the second lap and is joined there.
 if(context.scene)bind(context.scene,context.group.getObjectByName('Tony’s warning sky cues'));
 return (t,p)=>{hydra(t,p);lift(t,p);vision(t,p);teams(t,p)};
}

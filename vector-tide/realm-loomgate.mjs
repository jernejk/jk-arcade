// Loomgate, 2.13–2.24. The weavers' city: every house is a loom as tall as itself
// and wears what its people make. Cloth hangs from roof to roof, also over the
// road, until the sky breaks and pulls all of it up by its threads.
//
// The tearing happens here. A house goes up to the breaking globes by its own
// threads. The street on the left lets go and its people jump the gap; the last
// one falls short and is caught by the hand. Then a rope bridge slips, and holds.
// The distance decides all of it, the clock only moves cloth and shuttles.
import {Quaternion,Vector3} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {beside,can,crust,ease,lamp,lampRope,mix,pour,puppets,put,roof,rope,settle,shadeless,slab,still,stretch,swell,verge,wall} from './realm-kit.mjs';
import {cloths,skeins} from './realm-air.mjs';
import {body,busy,handOf,troupe} from './realm-folk.mjs';
import {rand} from './tracks.mjs';

const {sin,cos,abs,floor,max,min,PI}=Math;
// The city, its people and its pieces start on a cut of the camera (2.028, 2.063,
// 2.143, 2.184), so that nothing appears while the rider looks at it.
export const loomgateSpan=[2.028,2.262];
// What a still shows: everybody at the brink or everybody over; the bridge before the
// knot slips, or after they have caught it.
const leaps=[2.184,2.2175],knots=[2.2166,2.2245];
const plaster=0xc4acab,shade=0x7a6276,wood=0x7a4a3a,dark=0x2c2030,crimson=0xd23a50,saffron=0xf2ac38,ivory=0xf6eddc,indigo=0x4650b0,rose=0xe88a98,teal=0x2f9f8f,wine=0x7a2a48;
const slit=['#c9506e','#c9506e','#ffc98a','#ffc98a'],shop=['#c9704a','#c9704a','#ffd898','#ffd898'];

// ── What is on the looms ───────────────────────────────────────────────────
const chevron=(...c)=>(i,j)=>c[(floor(abs(i-3.5))+j)%c.length];
const diamond=(a,b,d)=>(i,j)=>{const m=abs((i%8)-3.5)+abs((j%8)-3.5);return m<2?d:m<4?a:b};
const bands=(...c)=>(i,j)=>c[j%c.length];
const steps=(...c)=>(i,j)=>c[(j+(i>>1))%c.length];
// The largest cloth tells what is happening right now, a row at a time: a road
// through the night and a small ship on it. What comes next is not woven yet.
const tale=['...==......==.','...=o==..==...','....==ow==....','.....=WWW=....','....rrWWWrr...','.....=WWW=....','......o=o.....','......==......','.....==.......','....==.....*..','.*..==........','....===.......','......==..o...','.......==ooo..','..*.....==o...'];
const inks={'.':0x27306e,'=':0x7fd4e4,W:0xffffff,r:0x4a7bff,o:0xffce6a,w:0x9ff0ff,'*':0xf6eddc};
const told=(i,j)=>inks[tale[j]?.[i]??'.'];

// Two posts, two rollers, the warp, and what has been woven so far.
function frame(s,{w,low,high,z,nu=8,nv=9,done=.6,paint,threads=11}){
 const top=low+(high-low)*done,roll=(y,r,c)=>{const ring=x=>Array.from({length:6},(_,i)=>[x,y+r*cos(i*TAU/6),z+r*sin(i*TAU/6)]);can(s,c,ring(-w/2-.9),ring(w/2+.9))};
 for(const d of [-1,1]){s.beam(wood,[d*(w/2+.5),low-1.6,z],[d*(w/2+.5),high+1.8,z],.75);s.drum(saffron,d*(w/2+.5),high+1.8,z,.6,.1,1.5,6);s.beam(wood,[d*(w/2+.5),high*.7,z],[d*(w/2-.6),high*.7,z-2.4],.4)}
 roll(high+.9,.62,wood);roll(low-.5,.85,paint(3,0));
 for(let i=0;i<threads;i++){const x=mix(-w/2+.3,w/2-.3,i/(threads-1));s.face(ivory,[x-.1,top,z],[x+.1,top,z],[x+.1,high+.6,z],[x-.1,high+.6,z])}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)s.face(paint(i,j),[mix(-w/2,w/2,i/nu),mix(low,top,j/nv),z+.1],[mix(-w/2,w/2,(i+1)/nu),mix(low,top,j/nv),z+.1],[mix(-w/2,w/2,(i+1)/nu),mix(low,top,(j+1)/nv),z+.1],[mix(-w/2,w/2,i/nu),mix(low,top,(j+1)/nv),z+.1]);
 return top;
}
// A pair of slits, as if somebody had left two threads out of the wall.
const slits=(f,u,v,h=3.4)=>{for(const d of [-.5,.5])f.quad(slit,u+d-.3,v,u+d+.3,v+h,.1)};
// A house. Its foot goes four metres down, so it can stand on a slope.
function tower(s,seed,{w=12,d=9,h=24,done=.6,paint=chevron(crimson,saffron,ivory,indigo),nu=8,nv=9,name='',tiles=[0x5a62c8,0x343c8c]}={}){
 const r=rand(seed*41+3),foot=7,f=wall(s,0,0,d/2),k=w*.44;
 s.hull([dark,shade,shade,dark],slab(-w/2-.4,w/2+.4,-d/2-.4,d/2+.4,-4.5),slab(-w/2-.4,w/2+.4,-d/2-.4,d/2+.4,.2),false);
 s.hull([shade,plaster,plaster,shade],slab(-w/2,w/2,-d/2,d/2,.2),slab(-w/2,w/2,-d/2,d/2,foot),false);
 s.block(wood,0,foot+.1,0,w+1.2,.5,d+1.2);
 f.door(-w*.3,.1,2.8,4.7,[crimson,indigo,teal][seed%3],{frame:ivory,light:'#ffcf86',arch:.42});
 // A window full of bolts, with everything the house can dye.
 f.quad(shop,-w*.08,1.1,w*.44,5.2,.1);
 for(let i=0;i<6;i++)f.quad([crimson,saffron,ivory,indigo,rose,teal][(i+seed)%6],-w*.06+i*w*.083,1.3,-w*.06+i*w*.083+w*.05,2.4+1.6*r(),.22);
 f.awning(-w*.12,w*.48,6.4,2.8,1.4,[crimson,ivory],5);
 // The house behind its loom, thin and tall.
 s.hull([shade,plaster,plaster,shade],slab(-k,k,-d/2+.4,d/2-1.5,foot),slab(-k*.9,k*.9,-d/2+.9,d/2-2,h-1),false);
 const g=wall(s,0,0,d/2-1.55);for(let v=foot+2;v<h-5;v+=5.6)for(const u of [-w*.24,w*.12])slits(g,u,v);
 for(const side of [-1,1]){const q=wall(s,side*k*.96,0,-.6,side*PI/2);for(let v=foot+1.6;v<h-5;v+=5.6)slits(q,(r()-.5)*2.4,v)}
 roof(s,tiles,-k-.9,k+.9,-d/2-.4,d/2-.9,h-1,5.4,{hip:1.6,edge:ivory});
 const top=frame(s,{w:w-1,low:foot+2,high:h+1,z:d/2+.5,nu,nv,done,paint});
 // Whoever weaves stands on a board hung from the frame.
 s.block(wood,0,foot+1.1,d/2+1.7,w-.4,.4,2.2);for(const u of [-1,1])s.beam(ivory,[u*(w/2-.4),foot+1.2,d/2+2.6],[u*(w/2-.4),foot+5.4,d/2+.6],.16);
 for(const u of [-.42,.42])lamp(s,u*w,h+2.9,d/2+.5,.42,'#ffd08a',1.2);
 if(name){f.quad(wine,-w*.46,foot-.9,w*.46,foot+.75,.72);f.text('#ffe6cf',name,0,foot-.6,1,{out:.82,weight:.17})}
 return {top,foot,front:d/2+.5};
}
// A bobbin as tall as a door, with a lamp on it. Loomgate has no other street lamps.
function bobbin(s,x,y,z,tone,high=5,r=.95){
 s.drum(wood,x,y-1,z,r*1.5,r*1.5,1.4,8);s.drum(tone,x,y+.4,z,r,r*1.12,high*.42,8);s.drum(tone,x,y+.4+high*.42,z,r*1.12,r,high*.42,8);
 s.drum(wood,x,y+.4+high*.84,z,r*1.5,r*1.5,.4,8);s.beam(ivory,[x,y+high,z],[x,y+high+1.3,z],.2);lamp(s,x,y+high+1.9,z,.5,'#ffc98a',1.15);
}
// The hall at either end of the rope bridge: arches below, a roof to stand on.
function hall(s,{w=22,d=17,h=15.6,paint,seed=1}){
 s.hull([dark,shade,plaster,dark],slab(-w/2,w/2,-d/2,d/2,-6),slab(-w/2,w/2,-d/2,d/2,h-.6),false);
 s.block(ivory,0,h-.3,0,w+1.2,.6,d+1.2);
 for(const [yaw,off,span] of [[0,d/2,w],[PI/2,w/2,d],[-PI/2,w/2,d]]){
  const f=wall(s,sin(yaw)*off,0,cos(yaw)*off,yaw),n=max(2,floor(span/5.4));
  for(let i=0;i<n;i++){const u=(i-(n-1)/2)*span/n;f.arch(shop,u-1.7,.6,u+1.7,5.6,.1,.4);if(yaw||abs(u)>5.6)for(const v of [7.4])slits(f,u,v,4)}
  for(let i=0;i<=n;i++){const u=(i-n/2)*span/n;f.box(ivory,u-.35,-2,u+.35,h-.8,0,.45)}
 }
 const f=wall(s,0,0,d/2);for(let i=0;i<8;i++)for(let j=0;j<7;j++)f.quad(paint(i,j),-5+i*1.25,5.8+j*1.2,-5+(i+1)*1.25,5.8+(j+1)*1.2,.6);
 for(const x of [-w/2,w/2])for(const z of [-d/2,0,d/2])if(!(abs(x)===w/2&&z===0))s.block(ivory,x,h+1.2,z,.4,2.6,.4);
 for(const z of [-d/2,d/2])for(const y of [1.2,2.4])s.block(ivory,0,h+y,z,w,.2,.2);
}

export function loomgate({k,layer,course}){
 const road=beside(course),city=k.node(layer,0,0,0,'Loomgate');city.userData.dynamic=true;
 const s=new Section(),people=troupe(city,'loomgate',{name:'Weavers',seed:31}),things=puppets(k,city,'Shuttles, bars and planks');
 const cloth=cloths(city,'Cloth of Loomgate',{wind:[1.3,.3,.8],ripple:.4,own:.1,through:.7}),threads=[];
 // Set something down at (q, x), upright, and pour it into the city or a piece.
 const set=(q,x,y,yaw,draw,{into=s,base=city,...options}={})=>{const g=k.node(city,...road.at(q,x,y));g.rotation.y=road.yaw(q);put(into,k,g,[0,0,0],yaw,draw,{base,...options});city.remove(g)};
 const bars=[];
 // A loom with its beater bar and, if anybody is at work, a weaver on the board.
 const house=(q,x,yaw,seed,options={},work=true)=>{
  set(q,x,0,yaw,h=>{const {top,front}=tower(h,seed,options);house.top=top;house.front=front});
  const turn=(out,up,side=0)=>road.at(q,x+sin(yaw)*out+cos(yaw)*side,up,cos(yaw)*out-sin(yaw)*side);
  bars.push({at:new Vector3(...turn(house.front+.25,house.top+.5)),yaw:road.yaw(q)+yaw,w:(options.w??12)-.6});
  if(work)for(const side of work===2?[-2.6,2.4]:[.6])people.stand(city,turn(house.front+1.2,8.3,side),road.yaw(q)+yaw+PI,busy('weave',1.9),{wear:[7]});
  for(const side of q<.19&&x<0?[-.36,0,.36]:[-.3,.34])threads.push({at:turn(0,(options.h??24)+3,side*(options.w??12)),q,up:x>0});
 };
 const strip=(q0,q1,near,far,options)=>verge(s,road,[q0,q1],[near,far],{y:-1,kerb:ivory,...options});
 const sheet=(q,[xa,ya],[xd,yd],deep,options)=>cloth.sheet({a:road.at(q,xa,ya),b:road.at(q+deep,xa,ya),c:road.at(q+deep,xd,yd),d:road.at(q,xd,yd),...options});

 // ── Left, 2.153–2.187. The slope under the breaking globes. ──
 people.when(2.063,2.187);
 strip(.1515,.187,-21,-53,{seed:3,down:26});
 house(.1555,-37,.75,1,{h:20,paint:diamond(crimson,ivory,saffron)});house(.1625,-41,.7,2,{h:17,w:11,paint:bands(indigo,ivory,saffron,ivory,crimson)});
 house(.1692,-35,.8,3,{h:21,paint:steps(saffron,crimson,ivory)});house(.1815,-36,.6,4,{h:26,paint:chevron(crimson,ivory,indigo,ivory)});
 for(const [q,x,c] of [[.1535,-23,crimson],[.1585,-23,saffron],[.1645,-23,indigo],[.171,-23,rose],[.1785,-23,teal],[.1845,-23,crimson]])set(q,x,-1,0,h=>bobbin(h,0,0,0,c));
 for(const [q,ya,yd,tones] of [[.158,17,15,[crimson,ivory]],[.165,15,16,[saffron,rose]],[.175,18,20,[indigo,ivory]]])cloth.sheet({a:road.at(q-.0022,-30,ya),b:road.at(q-.0022,-44,ya+1),c:road.at(q+.0032,-42,yd+1),d:road.at(q+.0032,-29,yd),sag:2.4,nu:6,nv:6,loose:[.1,.1,.1,.1],paint:(i,j)=>tones[i%2]});
 // One house goes up by its own threads, with everybody who was at home.
 const lost=road.at(.1645,-114,-10),kite=k.node(city,...lost);kite.name='A house on its way up';kite.userData.dynamic=true;kite.rotation.order='YXZ';
 {const own=new Section(),b=k.node(kite,0,0,0),rim=[[-13,-9],[-3,-14],[10,-11],[14,1],[8,12],[-6,13],[-14,4]];
  crust(own,rim,0,{paving:[0x8a7a86,0x776874],kerb:ivory,earth:0x5a4453,rock:0x3f3448,deep:0x1d1828,down:19,point:.14,seed:6});
  rim.forEach((a,i)=>{const c=rim[(i+1)%7],p=([x,z],y,m=1.012)=>[x*m,y,z*m];own.face(['#ff8a5a','#ff8a5a','#7a2c44','#7a2c44'],p(a,-1.1),p(c,-1.1),p(c,-2.6),p(a,-2.6))});
  put(own,k,b,[0,0,-3],.2,h=>tower(h,5,{h:19,w:11,paint:steps(ivory,crimson,saffron,crimson)}),{base:b});
  put(own,k,b,[8,0,6],0,h=>bobbin(h,0,0,0,saffron),{base:b});kite.remove(b);k.faces(kite,own)}
 const kiteYaw=road.yaw(.152);
 for(const [x,y] of [[-5.4,24],[-1.6,26],[2,26],[5.4,24]])threads.push({at:[lost[0]+x*cos(kiteYaw),lost[1]+y,lost[2]-x*sin(kiteYaw)],q:.1545});
 for(const [x,z,yaw,clip,beat,wear] of [[-3,10,.2,'aloft',4,[1]],[-.6,10.6,-.3,'hug',3.2,[]],[.9,10.4,-1.9,'hug',3.2,[]],[4.6,9.4,-.2,'wave',1.3,[]],[-8,8.6,.4,'aloft',4.4,[1]]])people.stand(kite,[x,0,z],yaw,busy(clip,beat),{wear,first:true});
 for(const [q,x] of [[.157,-26],[.1605,-28],[.1668,-26],[.1745,-28],[.1795,-26]])people.stand(city,road.at(q,x,-1),road.yaw(q)+.4,(t,p,act,one)=>act.do('stagger',one.phase+t/1.5,'aloft',one.phase+t/4,p<2.13?1:1-swell(p,2.13,2.134,2.146,2.156)),{wear:[1]});
 people.stand(city,road.at(.1633,-26,-1),road.yaw(.1633)+1.4,busy('hug',3.2));people.stand(city,road.at(.1633,-24.6,-1),road.yaw(.1633)-1.7,busy('hug',3.2),{size:2.3});

 // ── Right, 2.150–2.172. Only two houses and a market, before the bend. ──
 people.when(2.063,2.143);
 strip(.1505,.172,21,58,{seed:8,down:22});
 house(.1548,38,-.8,6,{h:25,paint:diamond(saffron,crimson,ivory),name:'WARP & SONS'});house(.1635,41,-.75,7,{h:19,paint:bands(ivory,rose,crimson,rose)});
 for(const [q,c] of [[.152,saffron],[.158,crimson],[.1635,ivory],[.169,indigo]])set(q,23,-1,0,h=>bobbin(h,0,0,0,c));
 cloth.sheet({a:road.at(.1558,30,19),b:road.at(.1558,46,20),c:road.at(.1615,48,17),d:road.at(.1615,32,16),sag:2.6,nu:7,nv:6,loose:[.1,.1,.1,.1],paint:i=>[saffron,ivory,crimson][i%3]});
 people.walk(city,[[.1515,27],[.157,26],[.163,27],[.1705,26]].map(([q,x])=>road.at(q,x,-1)),{count:5,clip:'lug',wear:[8],lane:1.4});
 for(const [q,yaw,clip,beat] of [[.1525,-.6,'wave',1.2],[.1565,-.8,'aloft',4],[.161,-.7,'wave',1.3]])people.stand(city,road.at(q,24.6,-1),road.yaw(q)+yaw,busy(clip,beat),{wear:clip==='aloft'?[1]:[]});

 // ── Left, 2.194–2.221. The street that lets go. ──
 people.when(2.184,2.224,leaps);
 const rim=-29.5,outer=[.1955,.2215],Q=.2085;
 strip(.1925,.2245,-20.5,rim,{seed:11,glow:'far',ragged:.9,step:6});
 const gone=k.node(city,...road.at(Q,rim-.4,-1));gone.name='The street that lets go';gone.userData.dynamic=true;
 const own=new Section(),flat=k.node(city,0,0,0),away={into:own,base:gone};
 {const e=new Section();verge(e,road,outer,[rim-.5,-84],{y:-1,kerb:0x6a5058,seed:14,glow:'near',ragged:1,down:24,step:6});gone.updateWorldMatrix(true,false);pour(own,e,flat,gone)}
 const drift=(q,x,yaw,seed,options)=>set(q,x,0,yaw,h=>tower(h,seed,options),away);
 drift(.199,-54,.75,8,{h:23,paint:chevron(saffron,crimson,saffron,ivory)});drift(.2075,-57,.7,9,{h:29,w:13,nu:14,nv:15,done:.8,paint:told});drift(.2162,-53,.8,10,{h:22,paint:steps(crimson,ivory,indigo,ivory)});
 for(const [q,c] of [[.2035,crimson],[.2118,indigo],[.2198,saffron]])set(q,-41,-1,0,h=>bobbin(h,0,0,0,c),away);
 k.faces(gone,own);city.remove(flat);
 for(const q of [.199,.2075,.2162])for(const d of [-4,4])threads.push({at:road.at(q,-54+d,q===.2075?31:25),q});
 const root=gone.position.clone(),axis=new Vector3(...road.at(outer[1],0)).sub(new Vector3(...road.at(outer[0],0))).normalize(),turn=new Quaternion();
 const gap=p=>2+13.5*ease((p-2.17)/.06),rise=p=>7*ease((p-2.176)/.06);
 // Where a spot on that street has got to: its own frame carries it.
 const carried=new Vector3(),place=(v,f,x)=>road.set(v,f,x,-1).sub(root).applyQuaternion(turn).add(gone.position);
 const speed=700,span=.0112,edge=rim-1.1;
 function jump(q,take,{land=-26.9,from=-62,tall=2.6,twin=0}={}){
  const f=road.frame(q),stride=body('loomgate').rig.clips.run.stride*tall,jog=body('loomgate').rig.clips.jog.stride*tall;
  people.stand(city,[0,0,0],0,(t,p,act,one)=>{
   const {at}=act,u=(p-take)/span+.3;
   at.rotation.y=f.yaw+PI/2;
   if(u<0){
    const x=max(from,edge-1.2+(p-take+.3*span)*speed);
    place(at.position,f,x);
    if(t&&x>from+.4)act.do('run',x/stride);else act.do('stagger',one.phase+t/1.5,'beckon',one.phase+t/1.25,.5+.5*sin(one.phase*40));
   }else if(u<1){
    if(u<.3)place(at.position,f,edge-1.2+1.1*u/.3);
    else if(u<.82){const w=(u-.3)/.52;place(at.position,f,edge-.1);road.set(carried,f,land,-1);at.position.lerp(carried,w);at.position.y+=6.2*w*(1-w)}
    else road.set(at.position,f,land+(u-.82)*3,-1);
    act.do('leap',u);
   }else{
    const x=min(-23.6-twin*1.2,land+.54+(p-take-.7*span)*speed*.8);
    road.set(at.position,f,x,-1);
    if(x<-23.7-twin*1.2)act.do('jog',x/jog);else{at.rotation.y=f.yaw+.8-twin;act.do(twin?'hug':'cheer',one.phase+t/(twin?3.2:1.1))}
   }
  },{size:tall,first:true});
 }
 jump(.2,2.1893);jump(.2032,2.1914,{twin:.2});jump(.2037,2.1917,{tall:1.9,twin:.9});jump(.207,2.1936);jump(.2102,2.1954,{tall:2.4});jump(.2137,2.197);
 // The last one. A slab still sticks out of the street, and somebody is on it.
 const lastQ=.2184,F=road.frame(lastQ),yawIn=F.yaw+PI/2,yawOut=F.yaw-PI/2,big=2.6,brink=rim-1.6;
 set(lastQ,brink+2.6,-1.25,0,h=>{h.block(0xb9a6ac,0,0,0,5.2,.5,4.6);h.block('#ffb27a',-2.64,0,0,.08,.4,4.4)});
 const pull=2.2046,took=.0088,grip=[0,0,0],held=[0,0,0],helper=brink+1.1;
 // One hand in somebody else's: that is where the whole figure hangs from.
 const hangBy=(v,clip,u,clipB,w)=>{handOf(clip,u,13,grip);handOf(clipB,w,13,held);return road.set(v,F,helper-grip[2]*big-held[2]*big,-1+(grip[1]-held[1])*big)};
 const hang=new Vector3(),safe=new Vector3(...road.at(lastQ,brink+1,-1));
 people.stand(city,[0,0,0],0,(t,p,act)=>{
  const {at}=act,take=2.1986,u=(p-take)/span+.3,stride=body('loomgate').rig.clips.run.stride*big,h=(p-pull)/took,c=(h-.34)/.66;
  at.rotation.y=yawIn;
  if(u<0){const x=max(-60,edge-1.2+(p-take+.3*span)*speed);place(at.position,F,x);if(t)act.do('run',x/stride);else act.do('stagger',.3)}
  else if(u<.3){place(at.position,F,edge-1.2+1.1*u/.3);act.do('leap',u)}
  else if(u<.78){const w=(u-.3)/.48;hangBy(hang,'lend',t/2.4,'cling',t/1.5);place(at.position,F,edge-.1);at.position.lerp(hang,w);at.position.y+=5*w*(1-w);act.do('leap',u,'cling',t/1.5,ease((w-.5)/.5))}
  else if(c<=0){hangBy(at.position,h<0?'lend':'heave',h<0?t/2.4:h,'cling',t/1.5);act.do('cling',t/1.5)}
  else if(c<1.6){const v=min(1,c);hangBy(at.position,'heave',min(1,h),'clamber',v);at.position.lerp(safe,ease((c-.42)/.5));act.do('clamber',v)}
  else{road.set(at.position,F,brink+2.2,-1);act.do('hug',t/3.2)}
 },{first:true,size:big,look:{a:0xf2ac38}});
 people.stand(city,road.at(lastQ,helper,-1),yawOut,(t,p,act)=>{
  const h=(p-pull)/took;
  if(h>1.4){road.set(act.at.position,F,brink+3.5,-1);act.do('hug',t/3.2+.5)}else if(h<0)act.do('lend',t/2.4);else act.do('heave',min(1,h));
 },{first:true,size:big});
 people.stand(city,road.at(lastQ,helper+2.1,-1),yawOut,(t,p,act)=>act.do('hold',t/1.3),{first:true});
 people.stand(city,road.at(lastQ,helper+3.9,-1),yawOut,(t,p,act)=>act.do('hold',.4+t/1.3));
 for(const [q,x,yaw,clip,beat] of [[.1985,-26,-1.9,'beckon',1.25],[.2052,-25.6,-1.7,'beckon',1.2],[.2088,-26,-1.5,'beckon',1.3],[.212,-25,-1.8,'cheer',1.1],[.2204,-26.4,-.5,'beckon',1.25],[.1962,-24,.7,'aloft',4],[.2015,-22,.6,'wave',1.2],[.2213,-24.4,.2,'aloft',4.2]])people.stand(city,road.at(q,x,-1),road.yaw(q)+yaw,busy(clip,beat),{wear:clip==='aloft'?[1]:[]});

 // ── Right, 2.193–2.219. Whoever still has both feet on the ground. ──
 people.when(2.184,2.2235);
 strip(.1905,.2245,20.5,51,{seed:21,down:24});
 house(.1968,37,-.85,11,{h:24,paint:diamond(indigo,ivory,crimson),name:'THREAD & BUTTER'},2);house(.2042,42,-.8,12,{h:30,w:13,paint:chevron(rose,crimson,ivory,crimson)},2);house(.2112,37,-.8,13,{h:23,paint:steps(teal,ivory,saffron,ivory),name:'LOOSE ENDS'},2);house(.2178,43,-.7,14,{h:28,paint:bands(crimson,ivory,indigo,ivory,saffron,ivory)});
 for(const [q,c] of [[.1935,crimson],[.2005,saffron],[.2078,rose],[.2147,indigo]])set(q,22.6,-1,0,h=>bobbin(h,0,0,0,c));
 people.walk(city,[.1925,.198,.2035,.209,.2145,.2195].map((q,i)=>road.at(q,26.4+(i%2)*.8,-1)),{count:7,clip:'lug',wear:[8],lane:1.6,back:false,pace:1.5});
 for(const [q,x,yaw,clip,beat] of [[.195,24.4,-.8,'point',2.6],[.1992,24.6,-.7,'aloft',4],[.2025,25,-.9,'beckon',1.25],[.2062,24.4,-.7,'wave',1.2],[.2094,24.8,-.8,'aloft',4.3],[.2162,24.6,-.7,'wave',1.25]])people.stand(city,road.at(q,x,-1),road.yaw(q)+yaw,busy(clip,beat),{wear:clip==='aloft'?[1]:[]});
 // Over the road from mast to roof, three long cloths. They come undone as the
 // rider arrives, one after the other.
 for(const [i,[q,paint]] of [[.1985,(i,j)=>[crimson,ivory,crimson,saffron][(j+floor(abs(i-2.5)))%4]],[.2072,(i,j)=>[indigo,saffron,indigo,ivory][(j+(i>>1))%4]],[.2206,(i,j)=>[ivory,rose,crimson,rose][(j+floor(abs(i-2.5)))%4]]].entries()){
  sheet(q,[-22.4,21.5],[27,23.5],.0024,{sag:4.6,nu:6,nv:16,loose:[.08,.08,.08,.08],ravel:[0,.63,1.52][i],paint});
  set(q+.0012,-22.4,-1,0,h=>{for(const z of [-6.6,6.6])h.beam(wood,[0,-1,z],[0,23.6,z],.7);h.beam(wood,[0,22.6,-7.4],[0,22.6,7.4],.5);lamp(h,0,24.4,-6.6,.45,'#ffc98a',1.2);lamp(h,0,24.4,6.6,.45,'#ffc98a',1.2)});
  set(q+.0012,27,-1,0,h=>{for(const z of [-6.6,6.6])h.beam(wood,[0,-1,z],[0,25.6,z],.7);h.beam(wood,[0,24.6,-7.4],[0,24.6,7.4],.5)});
 }

 // ── Over the road, 2.2335. The bridge. ──
 people.when(2.184,2.243);
 const B=.2335,L=road.frame(B),deck=17;
 for(const [side,seed] of [[-1,31],[1,32]]){
  strip(B-.0042,B+.0042,side*20.5,side*52,{seed,down:22});
  set(B,side*35.6,0,0,h=>hall(h,{paint:side<0?diamond(crimson,ivory,saffron):chevron(indigo,ivory,crimson,ivory),h:deck}));
  set(B,side*25.4,deck,0,h=>{for(const z of [-1.9,1.9]){h.beam(wood,[0,0,z],[0,6.4,z],.7);lamp(h,0,7,z,.45,'#ffc98a',1.2)}h.beam(wood,[0,5.6,-2.4],[0,5.6,2.4],.5)});
 }
 const N=26,planks=things.add((h,i)=>h.block(i%3?0x9a6a4c:0xb98a62,0,-.16,0,1.62,.3,3.4),N),cords=things.add(h=>h.beam(ivory,[0,0,0],[0,0,1],.22),24),A=new Vector3(),E=new Vector3();
 // Four metres of slack and one bad knot.
 const slip=p=>settle((p-2.2172)/.0032,2.6,8);
 const span2=(v,u,p,t,up=0,side=0)=>{
  const m=4*u*(1-u),bad=slip(p),sway=t===0?0:1.5*(p>2.2172?Math.exp(-(p-2.2172)*330)*sin((p-2.2172)*1500):0)+.3*sin(t*.9);
  return road.set(v,L,mix(-25,25,u),deck-(1.4+2.7*bad)*m+.2*m*sin(u*9-t*1.4)*min(1,.4+bad*.6)+up,side+sway*m);
 };
 const steady=p=>p-.9*min(.0036,max(0,p-2.2175)),pace=640;
 for(let i=0;i<10;i++){
  const start=2.1475+i*.0082,small=i%4===2,tall=small?1.8:2.55,stride=body('loomgate').rig.clips.run.stride*tall,side=(i%2?-.55:.55);
  // Where each of them waits on the roof, and where they turn round to cheer on
  // the next. They run all the way from one to the other.
  const wait=-28.5-(i%5)*1.5,end=30+(i%4)*1.8,aside=.2+(i%3)*1.5,beyond=-1-(i%3)*1.6;
  people.stand(city,[0,0,0],0,(t,p,act,one)=>{
   const {at}=act,x=(steady(p)-start)*pace,X=min(end,max(wait,x-23)),there=ease((x-23-end)/3),off=ease((x-23-wait)/1.5);
   let way=PI/2;
   if(abs(X)<25)span2(at.position,(X+25)/50,still(t,p,knots),t,0,side);
   else{
    const early=X<0,a=early?wait:26,b=early?-26:end,z=early?aside:side,Z=early?side:beyond,u=min(1,max(0,(X-a)/(b-a)));
    road.set(at.position,L,X,deck,mix(z,Z,ease(u)));way=Math.atan2(b-a,(Z-z)*6*u*(1-u));
   }
   at.rotation.y=L.yaw+mix(way,-.5,there);
   if(there>0)act.do('run',x/stride,'cheer',one.phase+t/1.1,there);
   else if(off<1)act.do('beckon',one.phase+t/1.25,'run',x/stride,off);
   else act.do('run',x/stride,'stagger',one.phase+t/1.5,swell(still(t,p,knots),2.2172,2.218,2.2202,2.2218));
  },{size:tall,first:i<7,wear:i%3===0?[1]:[]});
 }
 // The rope that slipped, and the five who caught it.
 const post=new Vector3(...road.at(B,25.4,deck+4.6,1.9)),grab=new Vector3(...road.at(B,29.4,deck+2.4,2.2)),tail=new Vector3(...road.at(B,41,deck+2.1,2.6)),line=things.add(h=>h.beam(ivory,[0,0,0],[0,0,1],.3),2);
 for(let i=0;i<5;i++)people.stand(city,road.at(B,29.6+i*2.2,deck,2.5-(i%2)*1.1),L.yaw-PI/2,(t,p,act,one)=>{const b=ease((p-2.2168)/.0018);act.do(p<2.2168?'point':'haul',p<2.2168?one.phase+t/2.6:p*70+i*.04,'hold',one.phase+t/1.3,p<2.2168?0:b*ease((p-2.2185)/.002))},{first:true,rests:knots});
 for(let i=0;i<3;i++)people.stand(city,road.at(B,-29.2-i*2.2,deck,-2.4+(i%2)),L.yaw+PI/2,(t,p,act,one)=>act.do('hold',one.phase+t/1.3),{first:true});
 for(const [x,z,yaw,wear] of [[-33,7,.3,[1]],[-28,7.4,.5,[]],[33,7.4,-.4,[1]],[38,7,-.3,[]]])people.stand(city,road.at(B,x,deck,z),L.yaw+yaw,busy(wear.length?'aloft':'beckon',wear.length?4:1.25),{wear});
 set(B,0,0,0,h=>{lampRope(h,[-25.4,deck+6.4,-1.9],[25.4,deck+6.4,-1.9],{sag:1.6,n:15,r:.34,colours:['#ffc98a','#ff9fb4'],cord:dark})});
 for(const d of [-3,3])threads.push({at:road.at(B,-35+d,deck+1),q:B},{at:road.at(B,35+d,deck+1),q:B});

 // Shuttles, still at work on threads that span the road.
 const lines=[[.2028,-22.4,20,30,21,1.9],[.2116,-22.4,20,31,20,2.2],[.1592,-31,16,-43,17,2.4],[.1722,-31,17,-46,19,2]].map(([q,x,y,X,Y,beat],i)=>{const a=road.at(q,x,y),b=road.at(q+.0004,X,Y);rope(s,ivory,a,b,0,.13,2);return {a:new Vector3(...a),b:new Vector3(...b),beat,shift:i*.37}});
 const shuttle=things.add(h=>{for(const d of [-1,1]){h.face(saffron,[0,.32,-1.7],[d*.62,0,0],[0,.32,1.7],[0,.42,0]);h.face(wood,[0,-.3,-1.7],[0,-.4,0],[0,-.3,1.7],[d*.62,0,0])}h.face('#fff0c8',[-.22,.5,-.7],[.22,.5,-.7],[.22,.5,.7],[-.22,.5,.7]);h.face(['#ff9fb4','#ff9fb4','#5a2a48','#5a2a48'],[-.1,.1,-1.6],[.1,.1,-1.6],[.02,.1,-7],[-.02,.1,-7])},lines.length);
 const beams=things.add((h,i)=>{h.block(wood,0,0,0,bars[i].w,.7,.55);h.block(ivory,0,-.5,.2,bars[i].w-.6,.3,.12)},bars.length);

 k.faces(city,s);shadeless(city);things.build();shadeless(kite);shadeless(gone);
 const spread=cloth.build();
 // Every roof gives two or three threads to the sky, and the slope gives its own
 // to the crack in the globe.
 const globe=road.at(.167,-86,56),dye=['#ff7f92','#ffcf7a','#fff1dc','#97a2ff','#ffb0bd'];
 const loose=skeins(city,threads.map(({at,q,up},i)=>{
  const near=q<.19&&!up;
  return {at,color:dye[i%5],wide:near?.75:.5,tall:near?globe[1]-at[1]+(i%4)*5:120+30*(i%3),lean:near?[globe[0]-at[0],globe[2]-at[2]]:[(i%5-2)*14,(i%3-1)*16],from:near?.05+.4*(q-.153)/.034+.1*(i%2):.62+.5*(q-.194)/.04};
 }),'Threads on their way to the sky');
 people.build();
 return {root:city,people,update(t,p,haze){
  city.visible=p>=loomgateSpan[0]&&p<loomgateSpan[1];
  if(!city.visible)return;
  spread.set(t,(p-2.1807)*43.7);
  loose.set(t,p<2.19?.9*ease((p-2.134)/.05):.9+.9*ease((p-2.19)/.045));if(haze)loose.uniforms.haze.value.copy(haze);
  // The house comes up out of the haze, turns a little and hangs there.
  const {at}=things;
  kite.position.y=lost[1]-52*(1-ease((p-2.112)/.042))+3*ease((p-2.15)/.036)+.6*sin(t*.55);
  kite.rotation.set(.05+.02*sin(t*.4),kiteYaw+.5-.5*ease((p-2.11)/.07),-.07+.02*sin(t*.5+1));kite.visible=p>=2.063&&p<2.19;
  // The street tilts about its broken edge and goes out and up.
  const over=still(t,p,leaps),g=gap(over)-.4,a=.13*ease((over-2.18)/.05);
  turn.setFromAxisAngle(axis,-a);gone.quaternion.copy(turn);
  gone.position.copy(root);gone.position.x+=g*F.fz;gone.position.z-=g*F.fx;gone.position.y+=rise(over)+.25*sin(t*.5)*min(1,g/5);gone.visible=p<2.235;
  const near=p>=2.143&&p<2.24,caught=still(t,p,knots);
  if(near){
   for(let i=0;i<N;i++){const u=(i+.5)/N;span2(at.position,u,caught,t);span2(A,u+.02,caught,t);span2(E,u-.02,caught,t);at.rotation.set(0,L.yaw,Math.atan2(A.y-E.y,50*.04));at.scale.setScalar(1);things.put(planks+i)}
   for(let i=0;i<12;i++)for(const [j,d] of [[0,-1.75],[12,1.75]]){span2(A,i/12,caught,t,2.5,d);span2(E,(i+1)/12,caught,t,2.5,d);stretch(at,A,E);things.put(cords+i+j)}
   const b=slip(caught);E.copy(post).lerp(grab,b*.7);E.y-=1.2*b;stretch(at,E,grab);things.put(line);stretch(at,grab,tail);things.put(line+1);
  }else{for(let i=0;i<N;i++)things.hide(planks+i);for(let i=0;i<24;i++)things.hide(cords+i);things.hide(line);things.hide(line+1)}
  at.rotation.set(0,0,0);at.scale.setScalar(1);
  bars.forEach((one,i)=>{at.position.copy(one.at);at.position.y+=.9*max(0,sin(t*2.1+i*1.7));at.rotation.set(0,one.yaw,0);things.put(beams+i)});
  lines.forEach(({a:from,b:to,beat,shift},i)=>{
   const w=(t/beat/2+shift)%1,u=w<.5?ease(w/.42):1-ease((w-.5)/.42),back=w<.5?0:PI;
   at.position.lerpVectors(from,to,u);at.rotation.set(0,Math.atan2(to.x-from.x,to.z-from.z)+back,0);things.put(shuttle+i);
  });
  things.done();people.update(t,p);
 }};
}

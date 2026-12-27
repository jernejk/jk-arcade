// The Silt Union and the undertow machines. Reuse the walks, landings and
// falls, but keep these bodies on this stretch of the ride. Other stories use
// the same bones with different hands, clothes and equipment.
import {figure} from './crowd.mjs';
import {coats} from './city-geometry.mjs';
import {body} from './war-rig.mjs';
import {box,cloth,lid,round,skin,wardrobe,score} from './war-cast.mjs';

const salt=0xd3d9d0,indigo=0x34305b,ink=0x171e34,sand=0xe5b470,slate=0x495a70,oxide=0x397678,
 ice='#86e7fc',rose='#ff7799',hot='#ff6646',white=0xffffff;
const seam=(s,c,x,y,z,w,h)=>s.face(c,[x-w,y,z],[x+w,y,z],[x+w,y+h,z],[x-w,y+h,z]);
const cap=(s,c,a,b)=>{s.hull(c,a,b,false);lid(s,c,b)};
const link=(s,c,w,h,r=w)=>s.hull(c,box(r,r,-h),box(w,w,.02),false);
const glass=1,tool=2,binder=3,tank=4;
const garb=Object.entries(wardrobe).flatMap(([role,all])=>all.map(({c},i)=>{
 const rig=role==='haulers'||role==='crews',weave=role==='leaders'||role==='keepers'||role==='poles'&&i%4===0;
 return {a:rig?[0x058382,0xe36635,0xe8b54c][i%3]:weave?0x79518b:i%3?indigo:sand,
  b:rig?salt:weave?0xc2e9fe:i%3?sand:indigo,c,wear:[rig?tank:weave?binder:role==='wardens'?glass:tool]};
}));
const metal=Object.values(score).flat().map(({c},i)=>({a:[slate,0x243448,oxide,0x596775][i%4],c}));

// Long cut at the hip, ceramic collar and a single powered zip. The dock
// teams have two pressure bottles. The binders wear a pair of crossed cords.
function union(detail){
 return (part,k)=>{
  part('torso',s=>cap(s,white,box(.16,.125,-.08),box(.228,.146,.42)),{dye:1});
  part('torso',s=>{
   seam(s,ice,.059,-.018,.149,.016,.41);
   seam(s,ice,.059,-.018,-.149,.016,.41);
  });
  part('head',s=>cap(s,white,box(.095,.105,0),box(.11,.116,.209)),{dye:3});
  part('head',s=>cap(s,white,box(.144,.148,.155),box(.115,.126,.28,-.01,-.026)),{dye:2});
  if(!detail){
   for(const side of ['L','R'])part('thigh'+side,s=>link(s,ink,.086,.82,.042));
   return;
  }
  part('root',s=>skin(s,indigo,box(.185,.138,-.139),box(.146,.117,.08)));
  part('head',s=>{seam(s,ink,0,.102,.16,.128,.064);seam(s,ice,.055,.13,.161,.042,.018)});
  for(const side of ['L','R']){
   part('thigh'+side,s=>link(s,ink,.09,k.thigh,.071));
   part('shin'+side,s=>link(s,indigo,.073,k.shin,.058));
   part('arm'+side,s=>link(s,white,.096,k.upper,.064),{dye:2});
   part('fore'+side,s=>link(s,ink,.066,k.fore+.065,.058));
   if(detail>1){
    part('foot'+side,s=>s.hull(ink,box(.076,.146,-k.sole,0,.05),box(.066,.09,.065)));
    part('fore'+side,s=>{for(const d of [-1,1]){
     const ring=round(6,.087,-.16+d*.037);
     for(const p of ring)p[1]+=p[0]*d*.75;
     skin(s,d>0?ice:rose,ring,ring.map(([x,y,z])=>[x,y+.043,z]));
    }},{wear:binder});
    part('back',s=>{const x=side==='L'?-.099:.099;
     cap(s,salt,box(.077,.084,-.38,x,-.1),box(.077,.084,.04,x,-.1));seam(s,ice,x,-.3,-.186,.04,.18);
    },{wear:tank});
   }
  }
  part('itemR',s=>{s.block(ink,0,.06,.135,.15,.158,.53);s.block(white,0,.142,.16,.162,.08,.31);seam(s,ice,0,.039,.405,.06,.05)},{wear:tool});
  part('itemL',s=>{
   for(let i=-2;i<2;i++){
    const p=(j,h)=>[.16*j,h*(1-.052*j*j),.18-.04*j*j];
    cloth(s,'#25669b','#244a84',p(i,-.38),p(i+1,-.38),p(i+1,.38),p(i,.38));
    cloth(s,ice,ice,p(i,.36),p(i+1,.36),p(i+1,.39),p(i,.39));
   }
  },{wear:glass});
  if(detail<2)return;
  part('torso',s=>{
   cap(s,slate,box(.212,.159,.38),box(.172,.17,.485));
   s.block(ink,0,.014,0,.365,.083,.29);
   s.block(sand,-.096,.02,.154,.126,.119,.055);
  });
  part('head',s=>{for(const d of [-1,1])s.block(indigo,.128*d,.145,0,.054,.135,.134)});
  part('itemR',s=>{
   // Two filaments cross over and under each other in front of the wrist.
   for(const d of [-1,1])for(let i=0;i<16;i++){
    const p=(j,r)=>{const a=Math.PI*j/8,b=r+.05*d*Math.sin(3*a);return [b*Math.sin(a),b*Math.cos(a),.14+d*.027*Math.cos(3*a)]};
    cloth(s,d>0?ice:rose,d>0?ice:rose,p(i,.24),p(i+1,.24),p(i+1,.275),p(i,.275));
   }
  },{wear:binder});
 };
}

// A Salt Skid has no head. Two translating gun pods bracket an empty channel
// above the hips. A strip across their backs stays visible when they run away.
function skid(detail){
 return (part,k)=>{
  part('torso',s=>{
   cap(s,white,box(.24,.23,-.19),box(.39,.185,.3,0,-.08));
   for(const d of [-1,1])cap(s,white,box(.109,.193,.23,d*.25),box(.064,.144,.57,d*.3,-.144));
  },{dye:1});
  part('torso',s=>{seam(s,hot,0,.132,.236,.265,.055);seam(s,hot,0,.137,-.27,.26,.06)});
  for(const side of ['L','R']){
   part('thigh'+side,s=>link(s,ink,.105,detail?k.thigh:.94,.062));
   if(!detail)continue;
   part('shin'+side,s=>link(s,slate,.103,k.shin,.049));
   part('arm'+side,s=>link(s,ink,.092,k.upper));
   part('fore'+side,s=>{link(s,white,.119,k.fore+.09,.091)},{dye:1});
   if(detail>1){
    part('foot'+side,s=>s.hull(ink,box(.118,.21,-k.sole,0,.074),box(.051,.101,.09)));
    part('fore'+side,s=>{s.block(oxide,0,-.22,0,.208,.218,.248);s.block(hot,0,-.4,0,.195,.043,.212)});
   }
  }
  if(detail)part('itemR',s=>{s.block(ink,0,0,.19,.26,.18,.55);for(const d of [-1,1]){
   s.block(slate,d*.087,0,.51,.084,.13,.32);seam(s,hot,d*.087,-.043,.674,.03,.086);
  }});
 };
}

function crawler(part){
 part('trunk',s=>{
  cap(s,ink,box(.62,.9,-.31),box(.82,1.04,.16));
  cap(s,oxide,box(.83,1.03,.16),box(.56,.75,.38,0,-.2));
  for(const d of [-1,1]){s.block(slate,d*.609,.42,-.21,.38,.25,1.32);seam(s,hot,d*.609,.38,.454,.154,.051)}
 });
 part('neck',s=>{for(const d of [-1,1]){s.block(ink,d*.179,0,1.02,.23,.27,1.43);seam(s,hot,d*.179,-.075,1.74,.08,.15)}});
 for(const end of ['FL','FR','BL','BR']){
  part('up'+end,s=>link(s,slate,.195,.65,.158));
  part('lo'+end,s=>{link(s,ink,.117,.74,.102);s.block(oxide,0,-.663,0,.29,.206,.51)});
 }
}
function lander(part){
 part('shell',s=>{s.hull(ink,box(.33,.72,-.24),box(.38,.63,.28));seam(s,hot,0,-.12,.73,.26,.1);seam(s,hot,0,-.12,-.73,.26,.1)});
 for(const d of [-1,1]){
  const side=d>0?'L':'R';
  part('in'+side,s=>s.hull(slate,box(.56,.51,-.12,.54*d),box(.46,.68,.159,.53*d,-.07)));
  part('out'+side,s=>{s.hull(oxide,box(.36,.63,-.23,.35*d),box(.39,.39,.151,.37*d,-.22));s.block(hot,.42*d,-.12,-.64,.42,.072,.05)});
 }
}
function glider(part){
 part('rider',s=>{s.block(indigo,0,0,-.16,.42,.37,1);s.block(sand,0,.11,.43,.32,.33,.3);seam(s,ice,0,.07,.59,.133,.09)});
 for(const d of [-1,1]){
  const side=d>0?'L':'R';
  part('sail'+side,s=>{
   const p=[[0,0,.95],[d*2.31,.11,-.39],[d*2.42,.34,-.94],[d*1.05,0,-.29],[0,0,-.64]];
   s.hull(indigo,p,p.map(([x,y,z])=>[x,y+.129,z]));
   s.beam(ice,p[0],p[1],.074);s.beam(sand,p[2],p[3],.16);
  });
  part('lamp'+side,s=>{s.block(sand,0,-.22,0,.4,.53,.69);seam(s,ice,0,-.36,-.35,.14,.21)});
  part('leg'+side,s=>s.block(ink,0,0,-.37,.16,.2,.8));
  part('arm'+side,s=>s.beam(salt,[0,0,0],[d*.31,.28,.41],.115));
 }
}
function tender(part){
 part('deck',s=>{
  s.hull(indigo,box(1.11,1.62,.34),box(1.32,1.56,1.01));
  cap(s,sand,box(.87,.63,1,0,.67),box(.75,.43,1.58,0,.51));
  seam(s,ink,0,1.12,1.285,.65,.32);seam(s,ice,0,.66,1.63,1.07,.082);
  for(const d of [-1,1])s.block(salt,1.16*d,1.073,-.37,.38,.35,1.72);
 });
 for(const end of ['FL','FR','BL','BR'])part('wh'+end,s=>{
  for(let i=0;i<8;i++){
   const p=(j,x,r)=>[x,r*Math.cos(j*Math.PI/4),r*Math.sin(j*Math.PI/4)];
   s.face(ink,p(i,-.28,.59),p(i,.28,.59),p(i+1,.28,.59),p(i+1,-.28,.59));
   for(const x of [-.28,.28])s.face(i%2?slate:indigo,[x,0,0],p(i,x,.59),p(i+1,x,.59));
  }
 });
 part('drum',s=>{cap(s,oxide,round(8,.68,.01),round(8,.68,.91));skin(s,ice,round(8,.69,.56),round(8,.69,.67))});
 part('barrel',s=>s.block(indigo,0,0,.9,.44,.5,1.83),{wear:2});
}

// A floating refinery with four driven knees and a pilot house set off-centre.
function refinery(part){
 part('frame',s=>{
  s.hull(ink,box(4.8,5,-1.3),box(6.5,5.8,1.9));
  cap(s,slate,box(6.65,5.9,1.9),box(5.39,4.7,4.25));
  for(const d of [-1,1]){
   cap(s,oxide,box(1.32,6.7,1,d*5.5),box(1.14,5.5,5.5,d*5.2,-.7));
   s.block(hot,d*5.11,3.25,-6.28,1.38,.35,.3);
   for(let i=-2;i<=2;i++)s.block(ink,d*6.69,2.39,i*1.92,.55,2.5,1.57);
   s.block(hot,d*6.99,2.6,0,.11,.28,9.02);
  }
  for(let i=-2;i<=2;i++)s.block(slate,i*1.83,.4,5.82,1.61,2.68,1.91);
  seam(s,hot,0,.63,6.79,4,.28);
 });
 part('roof',s=>{
  cap(s,ink,box(3.48,2.49,-3,1.25,1.17),box(3.17,2.3,.45,1.25,1.17));
  for(const d of [-1,1])for(let i=0;i<6;i++)seam(s,'#ff9862',i-1.31,-1.55,1.17+d*2.49,.385,.99);
  cap(s,oxide,box(3.58,2.72,.28,1.25,1.17),box(3.25,2.59,.99,1.25,1.17));
  for(let i=0;i<3;i++)s.block(ink,-3.4,-.93,i*2-2,.83,4+i,1.22);
 });
 for(const end of ['FL','FR','BL','BR']){
  part('up'+end,s=>{link(s,slate,1.61,7.45,1.1);s.block(oxide,0,-3.5,1.38,2.56,4.8,.51)});
  part('lo'+end,s=>{link(s,ink,.98,7.62,.79);s.block(slate,0,-5.4,0,2.64,4.05,2.5);seam(s,hot,0,-6.6,1.26,.22,2.31)});
  part('ft'+end,s=>s.hull(oxide,box(2,2.64,-.5),box(1.59,1.8,.52)));
 }
}
const cold=[.29,.77,1],spark=[1,.18,.064];
// What they are made of (see coats() in city-geometry.mjs). The Union wear cloth suits
// under glazed helmets, collars and bottles; a skid is steel plate on iron; the machines
// are painted hulls on bare iron and steel. A dyed part is named by its dye.
const suits=coats({cloth:['dye1',indigo,ink],lacquer:['dye2',salt,sand],skin:['dye3'],steel:[slate]});
const plate=coats({steel:['dye1',slate],iron:[ink],lacquer:[oxide]});
const hulls=coats({iron:[ink],steel:[slate],lacquer:[oxide,indigo,sand,salt]});
const kites=coats({iron:[ink],steel:[salt],lacquer:[sand],cloth:[indigo]});
let set;
export function fieldCrew(shapes){
 if(set)return set;
 const make=(kind,draw,looks,lights,dress)=>{
  const {rig}=shapes[kind];
  return {rig,looks,lights,near:figure(rig,draw(2),dress),mid:figure(rig,draw(1),dress),far:figure(rig,draw(0),dress)};
 };
 const machine=(kind,draw,dress=hulls)=>({...shapes[kind],near:body(shapes[kind].near.rig,draw,dress)});
 return set={
  ferry:make('ferry',union,garb,i=>[[1,.059,.32,.145,.34,garb[i].wear[0]===binder?[1,.32,.62]:cold]],suits),
  choir:make('choir',skid,metal,i=>metal[i].c===white?[[1,0,.16,.22,.42,spark]]:[],plate),
  cantor:machine('cantor',refinery),clapper:machine('clapper',crawler),rasp:machine('rasp',lander),
  kite:machine('kite',glider,kites),wagon:{...machine('wagon',tender),lights:()=>[[9,0,.67,0,.59,cold]]}
 };
}

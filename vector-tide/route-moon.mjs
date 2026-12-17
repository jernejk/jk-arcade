// Crescent Court: original moon-garden circuit from the revised silver palace concept.
const centerline=[
 [0,0,21],[0,-147,24],[43,-301,35],[166,-417,48],[342,-462,64],
 [526,-413,81],[620,-285,99],[644,-132,112],[645,22,114],
 [615,168,107],[517,296,82],[376,372,52],[225,384,34],
 [94,314,24],[24,206,22],[0,105,21]
];
export const route=['moon','Crescent Court','Moon Castle · Lunar gardens',
 'Skim the lily pools, race through glass, and catch Earthrise',
 '15163a 53558d e4b6df 262550 152649 a3efff',
 centerline.map(([x,z,y],i)=>[x*1.33,z*1.33,y,i>=6&&i<=10?30:27]),true];

export const beats={gardens:.062,causeway:.34,court:.58,earthrise:.679};
export const stops=[
 {at:beats.gardens,title:'Moon Gardens',hint:'White lilies shimmer across the reflecting pools; two small guardians watch from the balcony.'},
 {at:beats.causeway,title:'Crescent Causeway',hint:'The violet bank climbs above the lunar plain.'},
 {at:beats.court,title:'Lantern Court',hint:'Pearl colonnades gather around a canopy of stained glass.'},
 {at:beats.earthrise,title:'Earthrise Descent',hint:'A pair of silver crescents opens on a blue Earth. Then carry your speed back down to the gardens.'}
];

export function moonViews(base){
 const close=[[-14,10,-17,-25,5],[-29,17,-75,4,13],[-31,14,-78,-12,8],[0,20,-130,0,27]];
 return stops.map((s,i)=>{
  const f=base.point(s.at),[side,height,distance,targetSide,targetUp]=close[i];
  const offset=(x,y,z)=>f.p.clone().addScaledVector(f.right,x).addScaledVector(f.up,y).addScaledVector(f.forward,z).toArray();
  return {...s,eye:offset(side,height,distance),end:offset(side*.65,height*.84,distance*.54),look:offset(targetSide,targetUp,15),fov:53,portraitFov:63};
 });
}


export const moonPost={
 at:.087,name:'Moon Post',clue:'Look for the little courier above the last reflecting pool.',look:[-12,32,-287],eye:[2,35,-265],end:[4,34,-288],fov:55,
 coat:0xb694dc,
 costume(b,l,{scarf,purple,mint,blue,rose}){
  scarf(0xb699dc);
  b.drum(0xece6ff,0,1.58,0,1.22,.44,1.2);
  b.bulb(purple,0,1.77,.08,1.05,.39,.86);
  l.star(mint,0,1.69,.98,.29,4);
  b.drum(blue,-1.17,-.76,.93,.19,.71,.17);
  l.bulb(rose,-1.17,-.34,.93,.23,.29,.23);
 }
};

// Camera cues track scenery that already exists at these exact road anchors.
// Metre windows are measured in the direction of travel (forward or reverse).
export const moonReveals=[
 {id:'lunar-quarter',at:.215,side:79,height:37,enter:163,exit:24,drift:2.4,blend:.78},
 {id:'rose-express',at:.29,side:0,height:38,enter:124,exit:18,drift:1.8,blend:.94},
 {id:'evening-bell',at:.531,side:-33,height:13,enter:122,exit:13,drift:3.3,blend:1},
 {id:'quartz-mill',at:.78,side:-38,height:27,enter:126,exit:16,drift:3,blend:.95},
 {id:'answering-mill',at:.903,side:39,height:23,enter:127,exit:17,drift:3,blend:.88}
];

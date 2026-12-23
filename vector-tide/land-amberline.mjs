// Sunwell's line keepers. High collars, a split travelling coat and a
// projector like two cupped hands. One seam of light runs down the back.
import {figure,keys,skeleton} from './crowd.mjs';

const sand=0xffcf82,ink=0x202542,blue=0x303661,bronze=0xc46e32,glass='#77ead9',seam='#ffb755';
const colours=[[0x293067,0xffcd77],[0xefb866,0x303658],[0x363d74,0xffd589],[0xf6d594,0x344554],[0x23485a,0xef9850]];
const skins=[0x99512f,0x653929,0xbb7042,0x814833,0x54302a,0x924523];
const looks=Array.from({length:30},(_,i)=>({a:colours[i%5][0],b:colours[i%5][1],c:skins[i%6],wear:i%3?[1]:[2]}));

const low={footL:[.16,0,.21],footR:[.19,0,-.24],hip:[0,-.09,0],head:[-.16,.1,0],
 handL:[.02,-.22,.27],handR:[-.1,.06,.43],itemR:[-.19,.36,1]};
const settle={head:[.26,0,.1],torso:[.13,0,0],handR:[.09,-.51,.09],itemR:[.2,-1,.3],handL:[-.02,-.49,.08]};
const clips={
 // Weight back to catch a hit, forward as the projector opens.
 castLight:{seconds:2.6,pose:keys([[0,{}],
  [.2,{hip:[-.04,-.21,-.08],torso:[-.08,.28,0],handR:[-.14,.03,.21],handL:[-.18,-.04,.36]}],
  [.38,{hip:[0,-.12,.06],torso:[.09,.18,.04],handR:[-.06,.18,.51],handL:[.25,-.14,.13]}],
  [.61,{hip:[0,-.115,.04],torso:[.06,.19,.03],handR:[-.09,.16,.51],handL:[.18,-.23,.05]}],
  [.83,{handR:[-.13,-.08,.37],head:[-.08,-.17,.02]}]],true,low)},
 search:{seconds:3.7,pose:keys([[0,{}],[.49,{head:[-.34,.53,-.06],handL:[-.04,.06,.21]}]],true,
  {...low,handR:[.1,-.37,.13],itemR:[0,-.5,.8],handL:[-.08,.19,.17],head:[-.3,-.24,0]})},
 lower:{seconds:1.65,loop:false,pose:keys([[0,low],[.46,{...settle,head:[-.06,.4,.07],handL:[.08,-.18,.32]}],[1,settle]],false)},
 reach:{seconds:2.35,loop:false,pose:keys([[0,settle],[.27,{...settle,head:[-.12,0,0],handL:[.04,-.15,.34]}],
  [.64,{...settle,hip:[0,-.13,.14],footL:[.11,0,.4],torso:[.27,-.28,0],head:[-.25,.16,0],handL:[-.07,.27,.47]}],
  [1,{...settle,hip:[0,-.19,.12],footL:[.11,0,.4],torso:[.36,-.28,0],handL:[-.08,.03,.5],head:[-.12,.25,0]}]],false)}
};

function coat(part,k,detail){
 const near=detail===2,far=detail===0;
 const band=(s,c,y,w,d,top,u,v,z=0)=>{
  const edge=(h,a,b)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,l])=>[x*a,h,l*b+z]);
  s.hull(c,edge(y,w,d),edge(top,u,v),near);
 };
 part('torso',s=>{
  band(s,0xffffff,-.1,.17,.13,.43,.235,.145);
  if(!far)s.block(0xffffff,0,.435,0,.38,.075,.25);
 },{dye:1});
 part('torso',s=>{
  // The collar is high at the back. Two pale darts frame the opening.
  if(!far)band(s,0xffffff,.36,.25,.17,.5,.18,.155);
  for(const f of [-1,1])for(const d of [-1,1]){
   const a=[d*.18,.361,f*.175],b=[d*.083,.361,f*.175];
   s.face(0xffffff,[0,.15,f*.157],d===f?a:b,d===f?b:a);
  }
 },{dye:2});
 part('torso',s=>{
  for(const d of [-1,1])s.face(seam,[-.019*d,.025,d*.152],[.019*d,.025,d*.152],[.019*d,.4,d*.18],[-.019*d,.4,d*.18]);
  if(near){
   s.block(bronze,0,0,0,.396,.108,.309);
   for(let j=-2;j<=2;j++)s.face(j%2?seam:glass,[j*.07,.039,.16],[j*.07+.03,0,.16],[j*.07,-.039,.16],[j*.07-.03,0,.16]);
  }
 });
 part('head',s=>{
  if(far)s.block(0xffffff,0,.153,0,.25,.29,.25);
  else s.drum(0xffffff,0,-.033,0,.11,.15,.308,6,.52);
 },{dye:3});
 if(!far){
  part('head',s=>{
   s.drum(ink,0,.21,-.023,.167,.142,.13,6,.52);
   s.block(blue,0,.188,.125,.248,.061,.064);
   s.block(glass,0,.193,.161,.205,.022,.012);
   if(near)for(const d of [-1,1])s.block(bronze,d*.14,.17,.02,.043,.12,.09);
  });
  if(near)part('head',s=>s.drum(0x352329,0,.33,-.062,.115,.08,.08,6),{wear:2});
 }
 for(const side of ['L','R']){
  const d=side==='L'?1:-1;
  part('arm'+side,s=>band(s,0xffffff,-k.upper,.065,.068,.03,.099,.108),{dye:2});
  part('fore'+side,s=>band(s,ink,-k.fore,.058,.056,0,.074,.077));
  if(near)part('item'+side,s=>s.block(0xffffff,0,0,0,.12,.112,.138),{dye:3});
  // Each tail follows a thigh, leaving a slit that opens as the leg swings.
  part('thigh'+side,s=>{
   band(s,0xffffff,-.45,.135,.185,.02,.106,.136,-.013);
   if(!far)for(const f of [-1,1]){
    const h=.182*f-.013;
    s.face(0xffffff,[.134*f,-.44,h],[-.134*f,-.44,h],[.15*d,-.56,h-.043]);
   }
  },{dye:1});
  part('shin'+side,s=>band(s,ink,-k.shin,.063,.068,.012,.087,.086));
  if(!far)part('foot'+side,s=>s.block(blue,0,-.012,.044,.15,.126,.265));
 }
 part('itemR',s=>{
  if(far){s.block(glass,0,0,.14,.19,.13,.18);return}
  s.block(ink,0,0,.082,.25,.19,.18);
  for(const d of [-1,1]){
   s.beam(sand,[d*.115,-.02,.04],[d*.17,.016,.28],.073,.14);
   s.beam(glass,[d*.17,.016,.28],[d*.072,.018,.37],.046,.085);
  }
  if(near)s.block(seam,0,.02,.19,.096,.08,.09);
 });
}

let body;
export function amberline(){
 if(body)return body;
 const rig=skeleton({},['idle','walk','run','kneel','point','talk','hit','jog'],clips);
 const dress=level=>figure(rig,(part,k)=>coat(part,k,level));
 return body={rig,looks,near:dress(2),mid:dress(1),far:dress(0)};
}

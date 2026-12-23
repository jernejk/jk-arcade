import {Section, sides, TAU, angle, choose} from './city-geometry.mjs'
import {streets,canopy} from './city-celje-streets.mjs'
import {placer} from './city-valley-kit.mjs'
import {parcels, quarters} from './city-bne-parcels.mjs'
import {signwriter} from './city-signs.mjs'
import {screens} from './city-valley-screens.mjs'
import {vapour} from './city-valley-air.mjs'

// A memory of Celje, folded around the double rise at Nova vas.
// All landmarks are in the forward frame, so the reverse course sees the
// same skyline, the same castle and the same bend in the river.
const cream=0xffe4b0, ink=0x263054, roof=0x9d3940, glass=0x254765
const gold='#ffce56', blue='#23409a', white='#fff5ca', aqua='#86ffea'
function stars(s,x,y,z,r){
 for(const [dx,dy] of [[-1.24,.84],[1.24,.84],[0,-1.1]]){
  const X=x+dx*r,Y=y+dy*r
  const point=i=>[X+Math.sin(i*TAU/12)*r*(i%2?.48:1),Y+Math.cos(i*TAU/12)*r*(i%2?.48:1),z]
  for(let i=0;i<12;i++)s.face(gold,[X,Y,z],point(i+1),point(i))
 }
}
// Lettering hangs on the building it belongs to. All of it shares one sheet.
function sign({signs},parent,title,x,y,z,w,h,paint,letters=white){
 parent.updateMatrix()
 signs.add({frame:parent,at:[x,y,z],w,h,plate:paint,lines:[{text:title,color:letters,size:.68,width:.9}]})
}
function spruce(s,x,y,z,h){
 s.block(0x66405b,x,y+h*.22,z,h*.12,h*.45,h*.12)
 s.drum(0x154758,x,y+h*.15,z,h*.31,0,h*.75,6)
 s.drum(0x27776b,x,y+h*.45,z,h*.24,0,h*.55,6)
}
function gable(s,x,y,z,w,h,d,c=roof){
 const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2
 s.face(c,[l,y,f],[r,y,f],[x,y+h,f])
 s.face(c,[r,y,b],[l,y,b],[x,y+h,b])
 s.face(c,[r,y,f],[r,y,b],[x,y+h,b],[x,y+h,f])
 s.face(c,[l,y,b],[l,y,f],[x,y+h,f],[x,y+h,b])
}
function castle({place,reserve,random}){
 // Keep, palace and the scalloped curtain wall on the wooded ridge.
 const s=new Section()
 s.drum(0x35475c,0,0,0,109,70,64,14)
 s.drum(0x68746b,0,64,0,70,51,32,14)
 for(let i=0;i<78;i++){
  const a=i*2.4,y=random()*76,r=108-y*.6
  const x=Math.cos(a)*r,z=Math.sin(a)*r*.89
  if(i%3) spruce(s,x,y,z,13+random()*21)
  else s.drum(0x696175,x,y-22,z,14,6,45,6,a)
 }
 for(const [x,z,w,h] of [[-25,6,23,55],[9,-7,28,32],[30,-1,15,26]]){
  s.block(cream,x,96+h/2,z,w,h,w)
  for(let j=0;j<3;j++)for(const a of sides){
   s.block(gold,x+a*w*.23,96+h-8-j*8,z+w/2,2.3,4.1,.4)
   s.block(ink,x-w/2,96+h-8-j*8,z+a*w*.23,.4,4.1,2.3)
  }
  if(h===55){
   for(let i=0;i<5;i++)for(const k of sides){
    s.block(cream,x+k*10,153,z-10+i*5,3,4,3)
    s.block(cream,x-10+i*5,153,z+k*10,3,4,3)
   }
   s.block(ink,x,163,z,.6,24,.6)
   s.block(blue,x+7,171,z,14,8,.55);stars(s,x+7,171,z+.36,1.81)
  }else gable(s,x,96+h,z,w+2,12,w+3)
 }
 for(let i=0;i<16;i++){
  const p=j=>[Math.sin(j*TAU/16)*49,103,Math.cos(j*TAU/16)*38]
  s.beam(0xe4c18c,p(i),p(i+1),3,16)
  for(let j=0;j<4;j++){
   const [x,,z]=p(i+j*.25)
   s.block(cream,x,112,z,2.7,3,2.7)
  }
  if(i%5===0){
   const [x,,z]=p(i)
   s.drum(cream,x,91,z,8,7,27,10)
   s.drum(roof,x,118,z,9,0,14,10)
  }
 }
 // Pale repairs and plantings break up the long sides of the keep.
 for(let k=0;k<12;k++){
  const y=97+k*4.2
  for(let j=0;j<6;j++){
   const x=-36+j*3.7
   const col=(j+k)%3?0xe5b99a:0xb9917a
   if((j+k*4)%5===0)s.block(col,x+2,y,17.6,3.5,1.25,.3)
   if((j+k*2)%4===1)s.block(col,-36.5,y,15-j*3.3,.3,1.4,2.4)
  }
 }
 for(const x of [-15,20]){
  s.block(ink,x,125,36,.35,35,.35)
  s.block(blue,x+3,136,36,6,12,.5)
  stars(s,x+3,137,36.27,1.16)
 }
 place(s,-478,0,298,Math.PI-.4);reserve(-478,298,114)
}
function municipalHall(ctx){
 const {place,reserve}=ctx
 const s=new Section()
 s.block(cream,0,16,0,100,32,28)
 for(const y of [1,10,24,31,33]) s.block(y===33?ink:0xdb9864,0,y,0,102,1.3,30)
 s.block(0x474665,0,35,0,98,4.6,27)
 // Projecting bays with arched windows, paired columns and copper lanterns.
 for(const x of [-40,0,40]){
  s.block(0xffdb96,x,19,14,19,37,8)
  for(const i of [-8,-5,5,8]){
   s.block(cream,x+i,18,18.3,1.5,35,2)
   for(const y of [9,28,36])s.block(white,x+i,y,18.5,2.1,.6,2.1)
  }
  s.block(ink,x,6,18,8,12,1)
  s.block(gold,x,10,21,14,.6,6)
  s.block(0x204d68,x,23,18.3,7.8,14,1)
  s.block(blue,x,24,19,7.9,10,1);stars(s,x,24,19.6,1.72)
  s.drum(0x315067,x,37,11,13,7,9,8)
  s.drum(0x528571,x,46,11,7,1,4,8)
  s.drum(gold,x,50,11,.85,0,7)
 }
 for(const a of sides)for(let i=0;i<4;i++){
  const x=a*(13+i*5.2)
  for(const y of [5,16,27]){
   s.block(0xe7b579,x,y,14,4.3,8,1)
   s.block(glass,x,y,14.5,3.4,7,.6)
   s.block(white,x,y,15,.42,7,.7)
   s.block(gold,x,y+2,15.17,3.5,.4,.7)
  }
 }
 for(let j=0;j<4;j++)s.block(0xe1ceb1,0,j,21-j,85,1,7)
 s.block(0x975658,0,-3,0,102.48,8,28.48)
 const hall=place(s,-730,7,4,-2.83)
 sign(ctx,hall,'NARODNI DOM',0,34,19.6,19,3.5,'#633144')
 reserve(-730,4,57)
}
function arcade({place,course,reserve},t,offset,yaw){
 const {p,forward}=course.point(t,offset)
 const s=new Section()
 const put=(y=0)=>{
  const node=place(s,p.x,y,p.z,angle(forward)+yaw)
  reserve(p.x,p.z,54)
  return node
 }
 return {s,put}
}
function landmarks(ctx){
 const {place,course,reserve}=ctx
 // Faceted green cinema, ribbon marquee and a rotating reel.
 const {s,put}=arcade(ctx,.057,-68,.98)
 s.block(0x17655b,0,14,0,115,28,40)
 for(let i=-5;i<=5;i++){
  s.block(glass,i*10,9,20,9,15,1)
  s.block(i%2?0x77ae38:0xa1c849,i*10,24,21,10.2,14,3)
  s.block('#c6ff51',i*10,31,21,10,.7,4)
 }
 s.block(ink,0,12,24,104,1.5,10);s.block(white,0,12,29,104,.55,.5)
 for(const x of [-48,-32,32,48])s.block(cream,x,6,27,1.1,12,1.1)
 s.drum(0x124859,0,0,18,20,20,33,18)
 for(const y of [14,33])s.drum('#ccff49',0,y,18,20.3,20.3,1,18)
 for(let i=-8;i<=8;i++){
  const arc=i*.175,x=Math.sin(arc)*20.03,z=18+Math.cos(arc)*20.03
  s.block(cream,x,6.7,z,.34,13,.34)
  s.block(aqua,x,16,z,.43,.92,.45)
  s.block(gold,x,30.7,z,.66,.44,.66)
  if(i<8){
   const end=[Math.sin(arc+.175)*20.17,10,18+Math.cos(arc+.175)*20.17]
   s.beam(white,[x,10,z],end,.27)
  }
 }
 for(const x of [-48,-39,-30,30,39,48]){
  s.block(0x27364b,x,7,20.8,8,7,.6)
  s.block([gold,white,aqua,'#ff919a'][Math.abs(x)%4],x,7,21.2,6.5,5,.55)
  s.block(cream,x,7,21.5,.3,5,.3)
 }
 const planet=put()
 sign(ctx,planet,'PLANET LUČ',0,24,38.25,42,10,'#126152','#eaff74')
 sign(ctx,planet,'KINO',34,24,22.6,19,7,'#0a3052')
 const reel=new Section()
 for(let j=0;j<10;j++){
  const a=j*TAU/10
  reel.beam(white,[0,0,0],[14*Math.cos(a),14*Math.sin(a),0],1.45)
  reel.beam(gold,[14*Math.cos(a),14*Math.sin(a),0],[14*Math.cos(a+TAU/10),14*Math.sin(a+TAU/10),0],1.8)
 }
 const spool=place(reel,0,42,17,0,true);planet.add(spool);planet.userData.dynamic=true

 const school=arcade(ctx,.234,55,-.96),g=school.s
 g.block(0x806878,0,-35,0,92,70,38)
 g.block(cream,0,10,0,91,20,36)
 for(let j=0;j<3;j++){
  g.block(0x317689,0,4+j*6,18,90,4,1)
  for(let x=-44;x<45;x+=4)g.block(cream,x,4+j*6,18.6,.55,4.35,.6)
 }
 for(const a of sides){
  for(let j=0;j<3;j++){
   for(let k=0;k<7;k++){
    const x=a*(15+4*k),y=4+j*6
    if((k+3*j)%4===0)g.block('#ffe0a1',x+1,y,18.56,3.5,3.7,.19)
    if(k%2)g.block(0xedb970,x,y-1.9,19.2,7.9,.35,2.4)
   }
  }
  for(const h of [4,10,16]){
   g.block(glass,a*45.56,h,0,.42,3.8,26)
   for(let i=-3;i<=3;i++)g.block(cream,a*45.81,h,i*4,.38,4,.36)
  }
  for(const k of [-5,0,5])g.block(0x935656,a*45.57,20,k,1.2,2,3)
 }
 g.block(0xef8542,0,13,19,24,26,4)
 g.block(0x3a7792,0,4,22,15,8,3)
 g.block(white,0,9,22,22,.6,6)
 sign(ctx,school.put(66),'OŠ FRANA ROŠA',0,19,21.25,23,6,'#943144')
 const store=arcade(ctx,.364,-75,.68),b=store.s
 b.block(cream,0,7,0,79,14,34)
 gable(b,0,14,0,80,9,37,0x5a5e7d)
 b.block(glass,0,6,17,72,11,1)
 // Keep the illuminated fascia proud of the triangular gable.
 b.block(blue,0,13,17.5,82,3,2.46)
 b.block(ink,15,20,19,1,40,1)
 b.block(blue,15,34,19,18,17,1.8)
 for(let i=-8;i<=8;i++){
  b.block(cream,i*4.4,6,17.7,.48,11.4,.8)
  if(i%2)b.block(white,i*4.4,10,17.65,3,.58,.45)
 }
 b.block(ink,0,9,20,26,1,6)
 b.block(gold,0,9,23,26,.46,.6)
 for(const a of sides)b.block(blue,39.55*a,8,0,.32,3,34)
 const market=store.put()
 sign(ctx,market,'LIFT',15,34,20,17,13,'#bcf958','#143652')
 sign(ctx,market,'NOVI TRG',15,22,20,19,5,'#1e3b7c')
 // The approach reaches the Nova vas shops below the two crests.
 const marker=course.point(.336,-28)
 const road=new Section()
 for(const a of sides)road.block(ink,a*5,6,0,.4,28,.4)
 road.block(white,0,13,0,18.6,5.5,.7)
 const plate=place(road,marker.p.x,marker.p.y,marker.p.z,angle(marker.forward)+.32)
 sign(ctx,plate,'Ul. mesta Grevenbroich',0,13,.42,18,5,'#163e82')
 reserve(marker.p.x,marker.p.z,9)
 const tower=new Section()
 tower.block(0xffd498,0,21,0,17,42,17)
 tower.drum(0x1b5468,0,42,0,12,7,6,8)
 tower.drum(0x407e7e,0,48,0,7,4,9)
 tower.drum(0x275574,0,57,0,6,0,25)
 for(const a of sides){
  tower.block(glass,0,34,a*8.5,5,11,1)
  tower.block(gold,0,34,a*9,1,11,.5)
  tower.block(glass,a*8.5,34,0,1,11,5)
 }
 for(const y of [7,16,24,41]){
  tower.block(0x9c6448,0,y,0,18.6,1,18.6)
  tower.block(cream,0,y+.66,0,18.1,.66,18.1)
 }
 for(const a of sides)for(const d of sides){
  tower.block(0xffeca5,7.67*a,21,d*7.67,2.3,41.6,2.3)
  for(let j=0;j<10;j++){
   const x=5.3*Math.cos(j*TAU/10),y=22+5.3*Math.sin(j*TAU/10)
   if(d>0)tower.block(0x825037,x,y,a*8.64,.74,.74,.34)
   else tower.block(0x825037,a*8.64,y,x,.34,.74,.74)
  }
  const clock=(u,y)=>d>0?[u,y,a*9]:[a*9,y,u]
  tower.beam(ink,clock(0,22),clock(1,26),.55)
  tower.beam(ink,clock(0,22),clock(-3,23),.64)
 }
 gable(tower,0,18,27,28,16,37.6)
 tower.block(cream,0,9,27,26,18,38)
 place(tower,-472,0,114);reserve(-472,114,54)
 return t=>spool.rotation.z=t*.62
}

export function celje(outer){
 // One sheet of lettering, one of moving dots and one cloud of steam serve the
 // whole circuit. What stands still is cut into squares, so that a frame draws the
 // part of town it sees.
 const ctx={...outer,place:parcels(placer(outer.group)),signs:signwriter(outer.group),boards:screens(outer.group),air:vapour(outer.group)}
 const sky=aerostat(ctx)
 const spin=landmarks(ctx)
 castle(ctx)
 municipalHall(ctx)
 const finals=fairgrounds(ctx)
 valley(ctx)
 for(const sheet of [ctx.signs,ctx.boards,ctx.air])sheet.finish()
 ctx.wakes.push(t=>{ctx.boards.tick(t);ctx.air.tick(t)})
 let poured=false
 return t=>{
  // The renderer hangs the group in its scene once the city is poured into sheets.
  if(!poured&&outer.group.parent){poured=true;quarters(outer.group)}
  spin(t);sky(t);finals(t)
 }
}

// A second cinema marquee on the rise, and a striped festival balloon
// that drifts above the valley as you drop out of Nova vas.
function aerostat(ctx){
 const venue=arcade(ctx,.15,-60,1.09),v=venue.s
 v.block(ink,0,10,0,53,38,27)
 for(let i=-4;i<=4;i++){
  v.block(i%2?'#db4975':'#f29762',i*6,14,14,1.7,29,1.6)
 }
 v.block(ink,0,11,20,57,6,14)
 for(const h of [8,14])v.block(gold,0,h,20,58,.5,15)
 for(let j=0;j<29;j++)v.block(white,j*2-28,11,27,.53,.53,1)
 v.block(0x512446,0,23,17,38,10,4)
 sign(ctx,venue.put(17),'K I N O',0,23,19.1,38,10,'#7e224b')
 const s=new Section()
 for(let i=0;i<18;i++){
  const p=(j,r,y)=>[Math.cos(j*TAU/18)*r,y,Math.sin(j*TAU/18)*r]
  const shell=[[0,4],[9,9],[22,19],[34,23],[45,22],[53,17],[58,9],[60,0]]
  for(let k=1;k<shell.length;k++){
   const [h,r]=shell[k-1],[top,w]=shell[k]
   const color=k===3?gold:[0xffbe55,0xd85431,0xdd3154,0xfdf3c2,0x226ba1,0x20498a][i%6]
   s.face(color,p(i,r,h),p(i,w,top),p(i+1,w,top),p(i+1,r,h))
  }
 }
 s.block(0x714050,0,-10,0,8,5,8)
 for(const x of sides)for(const z of sides)s.beam(ink,[x*4,-9,z*4],[x*4,0,z*4],.4)
 s.drum(white,0,-5,0,1.4,0,5)
 const balloon=ctx.place(s,-829,107,-120,0,true)
 return t=>{
  balloon.position.y=116+9*Math.cos(t*.22)
  balloon.position.z=-269+39*Math.sin(t*.14)
  balloon.rotation.y=t*.12
 }
}

function fairgrounds(ctx){
 const {place,reserve}=ctx
 const expo=arcade(ctx,.719,93,-.88)
 const hall=expo.s
 // A long glazed entrance, sawtooth roofs and an avenue of flags.
 hall.block(0x536684,0,15,0,151,30,67)
 for(let i=-4;i<=4;i++){
  const x=i*16
  hall.block(glass,x,17,34,15,26,1)
  hall.block(cream,x+8,18,34,1,34,3)
  hall.beam(0xe8d5c9,[x-8,31,36],[x+8,40,36],1.5,3)
  hall.beam(gold,[x-8,31,37],[x+8,40,37],.7)
  hall.face(0xdc6c59,[x-8,31,36],[x+8,31,36],[x+8,40,36])
  for(const y of [6,14,22])hall.block(0x87adbf,x,y,35,16,.5,.7)
 }
 hall.block(ink,0,12,43,148,2,17)
 hall.block(aqua,0,12,52,148,.5,.5)
 for(const x of [-65,-49,49,65])hall.block(white,x,6,51,.8,12,1)
 hall.block(0x725061,0,-9,0,151,18,67)
 // The annual fair spills out below the platform. Tents have striped
 // valances, trays of preserves and their own little pennants.
 for(let j=-3;j<=3;j++){
  const x=j*13,c=[blue,'#d54662','#108c95',gold][(j+3)%4]
  if(j===0)continue
  hall.block(c,x,-14,43,11,5,7)
  hall.block(cream,x,-11.5,43,11.6,.5,8)
  for(const side of sides)hall.block(ink,x+side*5,-8.5,44,.34,6.5,.34)
  gable(hall,x,-6,43,12,4,11,c)
  hall.block(c,x,-5.8,43,12,.74,11)
  for(let k=-2;k<=2;k++){
   hall.block(k%2?c:white,x+k*2.4,-6.51,48.45,2.4,1.36,.4)
   hall.drum(k%2?'#f09845':'#b74355',x+1.9*k,-11.1,45,.7,.56,1.35)
   hall.drum(white,x+1.9*k,-9.73,45,.58,.58,.28)
  }
  hall.block(ink,x,-.25,43,.2,4,.2)
  hall.face(c,[x,1.75,43],[x,.2,43],[x+3,1,43])
 }
 for(let i=0;i<10;i++)hall.block(i%2?0x8d94ac:0xa7b4c8,0,-8.2-i*.78,35+i*1.65,13,16.4-i*1.56,1.8)
 for(const s of sides)hall.beam(white,[s*6,1,35],[s*6,-13,50],.32)
 hall.block(0x665574,0,-16.4,44,101,.42,23)
 sign(ctx,expo.put(17),'CELJSKI SEJEM',0,24,36.3,61,12,'#962854')
 reserve(-354,480,95)
 for(let j=0;j<14;j++){
  const {p,forward}=ctx.course.point(.659+j*.0053,-33)
  const flag=new Section()
  flag.block(ink,0,16,0,.44,32,1)
  flag.block([blue,gold,'#e34867',aqua][j%4],3,25,0,5,14,.5)
  flag.block(white,3,19,0,5.32,.6,.8)
  place(flag,p.x,p.y-16,p.z,angle(forward)-.2)
  reserve(p.x,p.z,6)
 }
 // Open the arcade on the track side to reveal the swimming lanes.
 const s=new Section()
 s.block(cream,0,4,0,94,8,43)
 s.block('#179ed1',0,8,0,84,1.2,36)
 for(let i=-3;i<=3;i++){
  const z=i*5
  s.block(i%2?gold:white,0,8.75,z,84,.38,.38)
  for(const a of sides){
   s.block('#e25253',a*37,8.77,z,10,.41,.4)
   s.block(cream,a*42,9,z,1,1.3,1)
  }
 }
 s.block(0x0e6488,0,19,-22,94,29,2)
 s.block(0x1689a6,0,34,-12,96,1,21)
 for(let x=-46;x<=46;x+=23){
  s.beam(cream,[x,8,-22],[x,38,-22],1)
  s.beam(aqua,[x,38,-22],[x,33,8],1.5)
 }
 for(let j=0;j<3;j++){
  const x=30+j*5,y=17+j*5
  s.block(cream,x,y/2,8,1.4,y,2)
  s.block(white,x-3,y,8,8,.65,2)
 }
 s.block(0x3c4d67,0,-12,0,94.5,25,44)
 // A tiled wave runs along the pool wall below the racing lane.
 for(let i=0;i<32;i++){
  const y=2.7*Math.sin(i*TAU/13)-8,x=(i-15.5)*2.9
  s.block('#207da5',x,y-5,22.2,2.82,10,.4)
  s.block(aqua,x,y+.55,22.2,2.82,.75,.4)
  if(i%5===0)s.block(white,x,y+2.1,22.2,.8,.8,.4)
 }
 const pool=place(s,-236,23,330,-1.04)
 reserve(-236,330,55)
 sign(ctx,pool,'GOLOVEC',0,25,-20,54,11,'#0b4958')
 // Ducks take the two near lanes beside the four swimmers. Turn before the boards.
 const swimmers=[gold,'#ff8196'].map((color,i)=>{
  const bird=new Section()
  bird.drum(color,0,0,0,1.46,1.08,1.3)
  bird.drum(color,.77,1,0,1,1,1.35)
  bird.drum(color,.77,2.35,0,1,.52,.34)
  bird.block('#ff7935',1.95,1.52,0,.89,.32,1.1)
  for(const side of sides){
   bird.block('#0e1947',1.2,2,side*.88,.32,.33,.18)
   bird.beam('#aaf1ff',[-1,.12,side*.7],[-4,.14,side*1.61],.18)
  }
  const duck=place(bird,0,8.66,7.5+i*5,0,true)
  pool.add(duck)
  return duck
 })
 // Banked arena with an open oculus on the last turn.
 const bowl=new Section()
 bowl.drum(0x253a5d,0,0,0,49,66,33,26)
 for(let i=0;i<26;i++){
  const p=(j,r,y)=>[r*Math.sin(j*TAU/26),y,r*Math.cos(j*TAU/26)]
  bowl.beam(i%2?gold:'#70fff1',p(i,50,0),p(i+1,67,34),1.45)
  bowl.face(0x9ddfe5,p(i,67,34),p(i+1,67,34),p(i+1,41,38),p(i,41,38))
  bowl.beam(white,p(i,41,38),p(i+1,41,38),1)
 }
 place(bowl,-127,0,56)
 reserve(-127,56,69)
 return t=>swimmers.forEach((duck,i)=>{
  const phase=t*(.36+i*.022)+i*.51
  duck.position.x=-6+31*Math.sin(phase)
  duck.rotation.y=Math.PI*.5*(1-Math.tanh(10*Math.cos(phase)))
  duck.rotation.z=.13*Math.cos(phase*19)
 })
}

function valley({course,place,free,reserve,random,group}){
 const town=streets(group)
 const s=new Section()
 // A river channel separates the castle bluff from the exhibition halls.
 s.block(0x466454,-300,-3,-263,1630,7,920)
 s.block(0x5f735a,-300,-3,586,1630,7,557)
 for(const z of [195,310]){
  s.block(0xae967b,-300,1,z,1610,3,6)
  s.block('#db946a',-300,2.7,z,1610,.56,7)
 }
 for(let i=0;i<68;i++){
  const t=TAU*i/68, r=842+random()*188
  const h=60+random()*106+39*Math.sin(t*6)
  s.drum(choose(random,[0x353682,0x473b73,0x3d487b]),-310+Math.sin(t)*r,0,Math.cos(t)*r,153+random()*144,2+random()*21,h,6,t)
 }
 // The crest is a shaped landform rather than an exposed elevated road.
 for(const a of sides){
  const bank=(t,x,y)=>{
   const {p}=course.point(t)
   const v=course.point(t,x*a).p
   return [v.x,Math.max(.8,p.y-y),v.z]
  }
  for(let i=0;i<57;i++){
   const t=.105+i*.004,u=t+.004
   const p=bank(t,0,12),q=bank(u,0,12),b=bank(u,37,10),c=bank(t,37,10)
   const face=(col,...v)=>s.face(col,...(a>0?v:v.reverse()))
   face(0x446457,p,q,b,c)
   face(i%3?0x2a5948:0x356450,c,b,bank(u,73,80),bank(t,73,80))
   const [x,h,z]=bank(t,21+random()*12,12)
   if(free(x,z,4)&&!(a<0&&t>.297))spruce(s,x,h,z,13+random()*16)
  }
 }
 // Terraced embankments, quay steps, riverside lamps and moored skiffs.
 for(const a of sides){
  const z=a<0?196:309
  for(let k=0;k<4;k++)s.block(k%2?0x957e82:0xc39688,-516,2.1-k*.57,z-a*(3+k*1.9),562,.67,2)
  for(let k=0;k<24;k++){
   const x=-876+k*32
   if(!free(x,z,3))continue
   s.block(0x203866,x,6,z,.52,10,.52)
   s.block(ink,x,11,z,1.5,1.3,1.5)
   s.block(white,x,10.8,z,1.7,.91,1.7)
   if(k%3!==0&&free(x,z+a*8,7))canopy(s,x,z+a*8,12+4*(k%2),k)
  }
 }
 for(let i=0;i<6;i++){
  const x=-799+i*22,z=221+Math.cos(i)*5
  const y=2
  s.block(cream,x,y,z,8,3,24)
  s.block(i%2?0x3d7a88:roof,x,4,z-1,6.7,1.4,14)
  s.block(ink,x,12,z,.35,19,.35)
  s.face(white,[x,6,z],[x,22,z],[x+6,6,z+4])
  s.face(white,[x+6,6,z+4],[x,22,z],[x,6,z])
 }
 // Three six-pointed lights repeat at the crest, river turn and home gate.
 for(const t of [.016,.205,.282,.479,.62,.908,.968]){
  const f=course.point(t),g=new Section()
  for(const a of sides){
   g.block(ink,a*19,1,0,2.6,41,3)
   g.block(gold,a*17.6,9,0,.5,21,1)
   g.block(blue,a*19,19,0,9,12,3.5)
   g.block(white,a*19,25.1,0,9.34,.35,3.8)
   stars(g,a*19,19,1.81,1.92)
  }
  if(t===.282||t===.968){
   g.beam(blue,[-19,24,0],[0,29,0],2,2)
   g.beam(blue,[19,24,0],[0,29,0],2,2)
   g.block(blue,0,27,0,14,12,2)
   stars(g,0,27,1.1,2.5)
  }
  place(g,f.p.x,f.p.y,f.p.z,angle(f.forward))
 }
 // Clay roofs, chimney stacks and lit dormers among darker spruce stands.
 for(let i=0;i<810;i++){
  const x=-980+random()*1170,z=-606+random()*1185
  if((x<-644&&z>-140&&z<134)||(x>-325&&x<-140&&z>40&&z<306)||(z>170&&z<322)||(x<-100&&x>-670&&z<-280)||!free(x,z,19))continue
  reserve(x,z,17)
  const w=14+random()*11,h=9+random()*(z>0?11:20)
  const near=course.positions.some((p,i)=>!(i%8)&&(x-p.x)**2+(z-p.z)**2<98**2)
  town.house(s,x,z,w,h,near)
  if(typeof document==='undefined')s.block(cream,x,h/2,z,w,h,20)
  gable(s,x,h,z,w+2,6+random()*4,22,choose(random,[roof,0x9c4842,0x523956]))
  s.block(0x6c3e4d,x+w*.28,h+5,z+4,2,9,2)
 }
 town.finish()
 for(let i=0;i<960;i++){
  const x=-957+random()*1120,z=-520+random()*1050
  if(z>185&&z<320||!free(x,z,5))continue
  if(i%3===0)canopy(s,x,z,11+random()*8,i)
  else spruce(s,x,0,z,10+random()*16)
 }
 // An evening of trade stands on the opposite bank. Each stall has a
 // striped canopy, a lit counter and three crates of different produce.
 for(let i=0;i<8;i++){
  const x=-661+i*23,z=474+8*Math.sin(i)
  const roof=i%2?'#de6056':'#219483'
  for(let j=-3;j<=3;j++){
   const p=x+2.6*j,col=j%2?white:roof
   s.beam(col,[p,23,z],[p,17,z-11],2.6,1)
   s.beam(col,[p,23,z],[p,17,z+11],2.6,1)
   s.block(col,p,16,z-11,2.6,2,.8)
  }
  for(const a of sides)s.block(ink,x+a*7,8,z-7,.65,17,.65)
  s.block(0x673052,x,6,z-8,16,12,6)
  for(let k=0;k<3;k++)s.block([gold,0xb1e63b,0xe55132][k],x+5*k-5,13,z-8,4,2,5)
 }
 place(s,0,0,0)
}

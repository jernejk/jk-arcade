import {Section,TAU,sides} from './city-geometry.mjs';
import {ramp} from './route-doom.mjs';

const slate='#34324a',obsidian='#252135',steambrown='#6a4451',red='#ee8061',
 copper='#d48159',amber='#fcd58e',cream='#ffe9bc',mint='#92eccc';
const pant='#263a49',armor='#425565',fur='#50464b',ivory='#d4c4af';

function spearhead(s,col,x,y,z){
 s.face(col,[x-.44,y-.43,z],[x+.43,y-.43,z],[x,y+.86,z]);
 s.face(cream,[x,y-.44,z+.04],[x+.43,y-.43,z],[x,y+.86,z]);
}

function landing(k,base){
 const rock=new Section(),n=7;
 const ring=(r,y)=>Array.from({length:n},(_,i)=>[r*Math.cos(TAU*i/n),y,r*.78*Math.sin(TAU*i/n)]);
 const foot=ring(18,-base.position.y-10),rim=ring(16,-.7),deck=ring(14.5,0);
 rock.hull('#344b4a',foot,rim,false);
 rock.hull('#586959',rim,deck,false);rock.face('#737660',...deck);
 k.faces(base,rock);
}

function capsule(k,parent,lead){
 const body=new Section(),rim=(r,y)=>Array.from({length:6},(_,i)=>{
  const a=(i+.5)*TAU/6;return [r*Math.cos(a),y,r*Math.sin(a)];
 });
 const rows=[rim(2.1,2),rim(5.25,7),rim(5,28),rim(3.2,35),rim(1.4,38)];
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<6;i++){
  const n=(i+1)%6;
  body.face([slate,obsidian,steambrown,slate][(i+j)%4],rows[j][i],rows[j][n],rows[j+1][n],rows[j+1][i]);
 }
 body.face(steambrown,...rows.at(-1));
 if(lead)for(const side of sides){
  body.face(slate,[side*4.2,4,0],[side*7.4,1,0],[side*6.9,27,0],[side*4.12,32,0]);
  body.face(steambrown,[side*5.74,11,.28],[side*6.47,11,.28],[side*6.36,22,.28],[side*5.57,24,.28]);
  body.face(red,[side*4.52,11,2.47],[side*4.83,11,2.47],[side*4.6,26,2.35],[side*4.29,27,2.35]);
 }
 k.faces(parent,body);
 const leaves=lead?sides.map(d=>{
  const g=k.node(parent,d*1.71,4,4.34,'Outrider capsule petal'),leaf=new Section();
  leaf.hull(slate,[[-1.78,0,0],[1.78,0,0],[1.62,21,0],[-1.62,21,0]],
   [[-1.78,0,.54],[1.78,0,.54],[1.62,21,.54],[-1.62,21,.54]],true);
  leaf.face(red,[-.12,3,.55],[.12,3,.55],[.12,18,.55],[-.12,18,.55]);
  k.faces(g,leaf);return g;
 }):[];
 const throat=new Section();
 throat.face('#231a25',[-3.48,3.8,4.35],[3.48,3.8,4.35],[3.19,25.4,4.35],[-3.19,25.4,4.35]);
 throat.face('#935248',[-1.35,6,4.4],[1.35,6,4.4],[.9,22,4.4],[-.9,22,4.4]);
 if(lead)k.faces(parent,throat);
 const jet=new Section();
 for(const side of sides){
  jet.face([cream,amber,red],[side*.1,0,.8],[side*2.12,0,.8],[side*.75,-15,1.1]);
  jet.face([cream,red,amber],[.8,0,side*2.12],[.8,0,side*.1],[1.1,-15,side*.75]);
 }
 const braking=k.actor(parent,'Outrider capsule braking flame',0,2,0,jet);
 return {leaves,braking};
}

function outrider(k,g,i){
 const s=new Section();
 s.hull(fur,[[-1.2,1.45,-1.3],[1.2,1.45,-1.3],[1.3,1.55,1.48],[-1.3,1.55,1.48]],
 [[-1.4,2.25,-1.14],[1.4,2.25,-1.14],[1.66,2.81,1.18],[-1.66,2.81,1.18]],true);
 s.beam(slate,[0,2.4,.9],[0,2.54,2.54],1.48,1.05);
 s.face(ivory,[-.46,2.39,2.56],[.44,2.39,2.56],[0,2.23,2.59]);
 for(const d of sides)s.face(amber,[d*.13,2.67,2.53],[d*.47,2.67,2.53],[d*.44,2.59,2.55]);
 k.faces(g,s);
 const legs=[];
 for(const d of sides)for(let j=0;j<3;j++){
  const leg=new Section(),front=j!==2,root=k.node(g,d*(front?1.18:.96),front?2.07:1.72,1.12-j*1.07);
  const x=d*(1.11+(front?.42:0)),z=front?(j===0?.67:.15):-.6;
  leg.beam(fur,[0,0,0],[x,-.57,z],.59,.4);
  leg.beam(slate,[x,-.57,z],[x+d*.33,-1.8,z+.88],.39,.22);
  leg.face(ivory,[x+d*.31,-1.68,z+.82],[x+d*.57,-1.66,z+.82],[x+d*.45,-1.83,z+1.42]);k.faces(root,leg);
  legs.push(root);
 }
 return ({t,p})=>{
  const onset=.581+i*.00185;
  const run=ramp(p,onset,onset+.0135);
  g.visible=p>=onset&&p<.607;
  g.position.set((i-1)*2.4+(i===0?-5:3)*run,.06+.17*Math.abs(Math.sin(t*9+i)),5.5+13*run);
  g.rotation.y=.55*(i-1)+.18*Math.sin(t*2.5+i);
  legs.forEach((leg,j)=>leg.rotation.x=(.46-.33*run)*Math.sin(t*9+j*Math.PI+i*.83));
 };
}

function fighter(k,base,col,accent,style,j){
 const g=k.node(base,0,0,0,style==='royal'?'Panther leading the defense':style==='guard'?'Dora Milaje with spear':'Border Tribe shield bearer');
 g.scale.setScalar(1.85);

 const s=new Section(),head=style==='guard'?'#986b53':obsidian;
 s.hull(col,[[-.48,1.05,-.42],[.48,1.05,-.42],[.48,1.05,.42],[-.48,1.05,.42]],
 [[-.87,2.83,-.36],[.87,2.83,-.36],[.76,2.79,.49],[-.76,2.79,.49]],true);
 s.block(head,0,3.19,.05,1.02,1.04,.93);
 const b=.526;
 s.face(accent,[-.6,2.69,b],[.02,2.26,b],[.6,2.69,b],[.02,2.5,b]);
 s.face(cream,[-.38,3.32,b],[.38,3.32,b],[.3,3.20,b],[-.30,3.20,b]);
 if(style==='royal'){
  for(const d of sides)s.face(obsidian,[d*.53,3.54,-.2],[d*.16,3.61,-.2],[d*.46,4.17,-.28]);
  for(const d of sides)s.face(accent,[d*.38,2.77,.54],[d*.22,2.5,.54],[d*.12,2.77,.54]);
 }
 k.faces(g,s);
 const limbs=sides.map(d=>{
  const leg=k.node(g,d*.36,1.23,0),arm=k.node(g,d*.78,2.67,0);
  const pose=new Section(),action=new Section();
  pose.beam(pant,[0,0,0],[d*.04,-.70,.16],.52,.45);
  pose.beam(col,[d*.04,-.70,.16],[d*.06,-1.1,-.18],.42);
  pose.block(obsidian,d*.06,-1.11,.06,.52,.24,.81);k.faces(leg,pose);
  action.beam(col,[0,0,0],[d*.28,-.69,.23],.55,.43);
  action.beam(accent,[d*.28,-.69,.23],[d*.3,-1.12,.45],.35,.27);
  if(d===1&&style==='guard'){
   action.beam(copper,[.29,-2,.57],[.29,2.36,.69],.18);
   spearhead(action,amber,.29,2.56,.70);
  }
  if(d===-1&&style!=='royal'&&style!=='guard'){
   const pat=Array.from({length:6},(_,i)=>[-.39+.92*Math.sin(i*TAU/6),-.62+1.4*Math.cos(i*TAU/6),.64]);
   for(let i=0;i<6;i++)action.face(i%2===0?accent:armor,pat[i],pat[(i+1)%6],[-.39,-.62,1]);
  }
  k.faces(arm,action);return [leg,arm];
 });
 return (t,p)=>{
  const move=ramp(p,.565+j*.0008,.594+j*.0019);
  const step=t*6.5+j*1.62,brace=ramp(p,.593,.604);
  g.visible=p>=.556&&p<.614;
  g.position.set((j-1)*5.8-4+3.5*move,.14+.14*Math.abs(Math.sin(step))*(1-brace),-6+j*3.25+9*move);
  g.rotation.y=-.51+.45*move+.52*brace;
  for(let i=0;i<2;i++){
   const phase=Math.sin(step+i*Math.PI)*(1-brace);
   limbs[i][0].rotation.x=.48*phase;
   limbs[i][1].rotation.x=-.63*phase-.46*brace;
  }
 };
}

// Face-built distant spear ranks, echoing the scale economy of the
// Endgame vanguard. Each file has one moving mesh rather than rigged limbs.
function borderRanks(k){
 return [[.581,-48,7],[.591,37,5],[.606,38,6]].map(([at,x,count],r)=>{
  const terrace=k.site(at,x,-4),file=new Section();terrace.name='Wakandan infantry terrace';
  terrace.userData.dynamic=true;
  const toe=terrace.position.y+9;
  k.block(terrace,'#4c6956',0,-toe*.5,0,24,toe,39);
  for(let j=0;j<count;j++){
   const xx=(j%3-1)*4.34,zz=(Math.floor(j/3)-1)*8.1+.58*(j%3);
   const v=(a,y,b=0)=>[xx+a*.63,y*.63,zz+b];
   const shade=j%3?'#344b61':'#783d45',mark=j%3?mint:amber;
   for(const fold of [0,1]){
    const q=fold?(a,y,b=0)=>v(-b,y,a):v;
    file.face(shade,q(-1,4.8),q(-.65,3),q(.91,3),q(1.23,5.06));
    file.face(shade,q(-.48,4.89),q(-.66,5.86),q(.58,6.13),q(.47,5));
    file.face(mark,q(-.65,4.47,.06),q(.83,4.76,.06),q(-.49,4.18,.06));
    for(const d of sides)file.face(shade,q(.7*d,3.2),q(1.28*d,0,.5*d),q(.5*d,0,.5*d),q(-.18*d,3));
    file.face(mark,q(.78,0),q(.95,0),q(2.41,8.57),q(2.20,8.48));
   }
  }
  const body=k.actor(terrace,'Wakandan spear file',0,0,-3,file);
  body.rotation.y=r===0?.34:-.41;
  return (t,p)=>{
   terrace.visible=p>.546&&p<.617;
   const advance=ramp(p,.552+r*.007,.597+r*.004);
   body.position.z=-3+6.9*advance;
   body.position.y=.1+.09*Math.abs(Math.sin(t*6+r));
   body.rotation.z=.014*Math.sin(t*6+r)*(1-advance);
  };
 });
}

export function wakandaInvasion(k){
 const columns=[[.588,57,-7,.537,.571],[.599,-69,-9,.541,.575],[.612,78,-10,.547,.582]];
 const pods=columns.map(([at,x,h,begin,dock],i)=>{
  const base=k.site(at,x,h);base.name='Wakanda forest capsule clearing';
  base.userData.dynamic=true;if(i===0)landing(k,base);else k.drum(base,'#45534f',0,-base.position.y-8,9,10,base.position.y+8,5);
  const pod=k.node(base,0,0,0,'Descending Outrider drop capsule');
  const {leaves,braking}=capsule(k,pod,i===0);
  const beasts=i===0?Array.from({length:1},(_,j)=>{
   const g=k.node(base,0,0,0,'Six-limbed Outrider');return outrider(k,g,j);
  }):[];
  return (t,p)=>{
   const altitude=(1-ramp(p,begin,dock))*135,rest=ramp(p,dock,dock+.006);
   base.visible=p>begin-.009&&p<.614;
   pod.position.y=altitude;
   pod.rotation.z=.18*(1-ramp(p,begin,dock));
   const open=ramp(p,dock+.002,dock+.009);
   leaves.forEach((leaf,j)=>leaf.rotation.set(.19*open,0,(j===0?1:-1)*.95*open));
   braking.visible=p>=begin&&p<dock-.001;
   braking.scale.y=Math.min(1,altitude/17)*(.75+.22*Math.sin(t*21+i));
   for(const run of beasts)run({t,p});
   pod.position.x=(1-ramp(p,begin,dock))*(i===1?14:-14);
   pod.rotation.x=-.13*(1-rest);
  };
 });
 const defense=k.site(.597,-38,-3);
 defense.name='Wakandan defense line'; defense.userData.dynamic=true;landing(k,defense);
 const ranks=borderRanks(k);
 const troops=[
  fighter(k,defense,'#282739','#bca0cc','royal',0),
  fighter(k,defense,'#c64f46','#e5b571','guard',1)
 ];
 return (t,p)=>{
  for(const pod of pods)pod(t,p);
  defense.visible=p>=.551&&p<.614;
  for(const march of troops)march(t,p);
  for(const rank of ranks)rank(t,p);
 };
}

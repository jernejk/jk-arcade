/* V4 scene blocking. Meshes in the same lane/elevation/course-distance coordinates as the road. */
(function (root) {
'use strict';
const {track,grade,beats,WANDA,clamp,route}=root.Course;
const C={red:'#b55568',silver:'#a2afbf',gray:'#555c6e',gold:'#dca154',charcoal:'#2a3446',green:'#68ce92',teal:'#49898c',purple:'#8a729f',stone:'#4f5f72',dark:'#273640',blue:'#486f99',white:'#e8e0cb',dust:'#c89785'};
const TAU=Math.PI*2;
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const ground=(lap,p)=>track(route(p)).h+grade(lap,route(p));
const phases=[
 {start:0,end:194,name:'Assembly',casts:'New York facades, assembling figures'},
 {start:195,end:339,name:'Sokovia',casts:'lifting ruins, rescue carry'},
 {start:340,end:444,name:'Warning',casts:'Tony, bracing gesture, fallen silhouettes'},
 {start:445,end:589,name:'Clash',casts:'two separate bridge fighters'},
 {start:590,end:723,name:'The Snap',casts:'Wanda, solid Vision, overhead slab, dust trail'},
 {start:724,end:1004,name:'One skyline',casts:'city chaos, repeated city silhouette, train'},
 {start:1005,end:1199,name:'Dark straight',casts:'intentional breathing room'},
 {start:0,end:289,name:'All In',casts:'Scott, van, boost ramp'},
 {start:290,end:339,name:'Time machine',casts:'rotating rings, side pylons'},
 {start:340,end:469,name:'Memory',casts:'Tony, kneel, falling witnesses'},
 {start:470,end:559,name:'Closed exit',casts:'off-lane barricades and branch erosion'},
 {start:560,end:759,name:'Heist',casts:'opposed alley faces, two crouching agents'},
 {start:760,end:959,name:'Victory',casts:'assembly of standing and kneeling figures'},
 {start:960,end:1199,name:'Timeline tree',casts:'forked trunks and rising pulses'},
 {start:0,end:284,name:'Fracture',casts:'split New York facades and slowdown effects'},
 {start:285,end:524,name:'Crest reversal',casts:'raised ridge, Doom reach/cast and release'},
 {start:525,end:849,name:'Breakage',casts:'sheared tower, fractured planet'},
 {start:850,end:999,name:'Battleworld',casts:'off-lane floating islands'},
 {start:1000,end:1199,name:'Empty throne',casts:'empty seat, drive-through vault, return frame'}
];
const timeline=[]; for(let i=0;i<7;i++)timeline.push({lap:0,...phases[i]});for(let i=7;i<14;i++)timeline.push({lap:1,...phases[i]});for(let i=14;i<19;i++)timeline.push({lap:2,...phases[i]});
const SHADE=[.64,.83,1.10,.65,.78,.91];
const faces=[[0,3,2,1],[4,5,6,7],[3,7,6,2],[0,1,5,4],[0,4,7,3],[1,2,6,5]];
const colorCache=new Map();
function shade(hex,k) {
 const key=hex+k;if(colorCache.has(key))return colorCache.get(key);
 const n=Number.parseInt(hex.slice(1),16),a=[n>>16,(n>>8)&255,n&255];
 const c='#'+a.map(x=>Math.min(255,Math.round(x*k)).toString(16).padStart(2,'0')).join('');
 colorCache.set(key,c);return c;
}
function renderer(at,p,lap,only){
 const queue=[]; let opacity=1; const withAlpha=(alpha,fn)=>{const before=opacity;opacity*=alpha;try{fn()}finally{opacity=before}};
 function add(vertices,fs,col,cy=0) {
   for(let i=0;i<fs.length;i++){
     const original=fs[i].map(idx=>vertices[idx]); const trim=[];
     for(let j=0;j<original.length;j++){
       const a=original[j],b=original[(j+1)%original.length],ia=a[2]>=.7,ib=b[2]>=.7;
       if(ia)trim.push(a);
       if(ia!==ib){const t=(.7-a[2])/(b[2]-a[2]);trim.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.7]);}
     }
     if(trim.length<3)continue;
     const points=trim.map(([x,y,d])=>at(d,x,y));
     queue.push({points, d:trim.reduce((n,v)=>n+v[2],0)/trim.length-.007*cy, color:shade(col,SHADE[i%6])+(opacity<.999?Math.round(opacity*255).toString(16).padStart(2,'0'):'')});
   }
 }
 function box(x,y,d,wx,hy,dz,col,roll=0,yaw=0) {
   const v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
   const a=Math.cos(roll),b=Math.sin(roll),c=Math.cos(yaw),s=Math.sin(yaw);
   add(v.map(([u,z,t])=> {
     const r=u*wx/2, f=z*hy/100, depth=t*dz/2, l=r*a-f*b;
     return [x+l*c+depth*s/36, y+(r*b+f*a)*50,d+depth*c-l*s*36];
   }),faces,col,y);
 }
 function oct(x,y,d,a,b,c,col){
   add([[x+a,y,d],[x-a,y,d],[x,y+b,d],[x,y-b,d],[x,y,d+c],[x,y,d-c]],
    [[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]],col,y);
 }
 function limb(a,b,width,col){
   const dx=b[0]-a[0],dy=b[1]-a[1], dz=b[2]-a[2], length=Math.hypot(dx*50,dy,dz*1.5);
   // Cube between two articulated joint locations, independent of screen angle.
   const side=[-dy,dx*50,0],len=Math.hypot(side[0],side[1])||1;
   let A=[side[0]/len*width/100,side[1]/len*width/2,width*.35], B=[-A[0],-A[1],width*.35];
   if(len===1 && dx===0 && dy===0){A=[width/100,0,0];B=[0,width/2,0];}
   const v=[];
   for(const q of [a,b])v.push([q[0]+A[0],q[1]+A[1],q[2]+A[2]],[q[0]+B[0],q[1]+B[1],q[2]+B[2]],[q[0]-A[0],q[1]-A[1],q[2]-A[2]],[q[0]-B[0],q[1]-B[1],q[2]-B[2]]);
   if(length>.03)add(v,faces,col,(a[1]+b[1])/2);
 }
 function person(x,y,d,col,opts={}){
   const S=opts.scale||1, k=opts.crouch||0, reach=opts.reach||0, lean=opts.lean||0, step=opts.step||0, turn=opts.side||1;
   const pt=(a,b,c)=>[x+turn*a*S,y+b*S,d+c*S];
   const ch=pt(.02*lean,20-k*7,0), hip=pt(-.03*lean,10-k*5,0), head=pt(.055*lean,27-k*8,.25);
   box(...ch,.22*S,13*S,5*S,col,-lean*.24); box(...hip,.17*S,5*S,4*S,C.charcoal);
   oct(...head,.082*S,4.0*S,2.5*S,opts.helmet||C.silver);
   for(const j of [-1,1]){
     const sh=pt(.14*j,23-k*7,0);
     const ext=j===1?reach:reach*.35;
     const el=pt(j*(.17+ext*.10),16-k*7+ext*5,-1.0+ext*.65);
     const hand=pt(j*(.15+ext*.22),12-k*6+ext*10,-1.7+ext*1.1);
     limb(sh,el,3.1*S,col);limb(el,hand,2.5*S,col);
     const h=pt(j*.065,10-k*5,0);
     const kn=pt(j*.105,5.5-k*1.8,step*j-k*2);
     const feet=pt(j*.13,1,step*j*2.8+k*2);
     limb(h,kn,3.5*S,C.charcoal);limb(kn,feet,3.2*S,col);
     box(...feet,.075*S,2*S,3*S,C.charcoal);
   }
   if(opts.cloak){
     for(let i=0;i<3;i++)box(x+(i-1)*.077*S,y+(14-k*4)*S,d+4.4+i*.7,.08*S,(18+Math.sin(opts.wave+i)*1.3)*S,1.6*S,opts.cloak,.07*(i-1));
   }
 }
 function body(x,y,d,col,s=1){
   box(x,y+2.1*s,d,.35*s,4.3*s,5*s,col,.07);
   oct(x-.235*s,y+3*s,d,.079*s,3*s,2.5*s,C.silver);
   limb([x+.055*s,y+3*s,d],[x+.23*s,y+2*s,d+.35],3.1*s,col);
   limb([x+.16*s,y+2*s,d],[x+.39*s,y+2.6*s,d],3.0*s,col);
   limb([x-.11*s,y+3*s,d-2],[x+.13*s,y+2*s,d-3],2.0*s,col);
 }
 function tower(x,y,d,wide,high,tone,lights=true,lean=0,holes=false){
   box(x,y+high/2,d,wide,high,13,tone,lean);
   box(x+(lean?-.1:0),y+high+.9,d,wide*.82,2.2,11,C.charcoal,lean);
   if(lights)for(let row=1;row<=3;row++)for(const k of [-1,1]){
     if(holes&&(Math.round(d+row*7+k)%4!==0))continue;
     box(x+wide*.22*k,y+(row+1)*high/5,d-6.7,wide*.095,2.0,.50,holes?C.gold:C.white,lean);
   }
 }
 function ring(x,y,d,rx,ry,col,time,segments=14){
   for(let i=0;i<segments;i++){
     const a=i*TAU/segments+time,b=(i+1)*TAU/segments+time;
     limb([x+rx*Math.cos(a),y+ry*Math.sin(a),d+2*Math.sin(a*2)],[x+rx*Math.cos(b),y+ry*Math.sin(b),d+2*Math.sin(b*2)],2.3,col);
   }
 }
 function sideVehicle(x,y,d,kind){
   const bus=kind==='van', bw=bus?.57:.46, k=bus?8:5;
   box(x,y+6,d,bw,k,15,C.silver);
   box(x,y+10,d-3,bw*.86,5,8,bus?C.gold:C.blue);
   box(x,y+11,d-7,bw*.68,2.8,.8,C.teal);
   box(x,y+4,d-7.8,bw*.84,1.8,1,C.charcoal);
   for(const v of [-1,1]){
     oct(x+v*bw*.42,y+2,d-4,.06,2.25,2.4,C.charcoal);
     oct(x+v*bw*.42,y+2,d+5,.06,2.25,2.4,C.charcoal);
     box(x+v*bw*.35,y+5,d-8,bw*.12,1.5,.65,C.white);
   }
 }
 function branchTree(x,y,d,t){
   const sway=Math.sin(t)*.06;
   const nodes=[[x,y,d],[x+.06,y+26,d],[x+sway,y+48,d+4],[x-.28,y+64,d+3],[x+.34,y+63,d+8],[x-.57,y+77,d],[x-.07,y+82,d+7],[x+.56,y+79,d+12]];
   for(const [i,j,k] of [[0,1,7],[1,2,6],[2,3,4],[2,4,4],[3,5,2],[3,6,2],[4,7,2]]){
     limb(nodes[i],nodes[j],k,C.green);
     const u=((t*.21+j*.13)%1+1)%1;
     oct(nodes[i][0]+(nodes[j][0]-nodes[i][0])*u,nodes[i][1]+(nodes[j][1]-nodes[i][1])*u,nodes[i][2]+(nodes[j][2]-nodes[i][2])*u,.037,1.4,1,C.white);
   }
 }
 const near=(u,max=258)=>route(u)-route(p)>-10&&route(u)-route(p)<max;
 const stage=(u,f,max)=>{
  if(only&&u!==(only==='wanda'?WANDA.pose:386))return;
  if(near(u,max))f(ground(lap,u),route(u)-route(p));
 };
 return {queue,box,oct,limb,person,body,tower,ring,sideVehicle,branchTree,stage,withAlpha,add};
}
function draw({lap,p,at,poly,reduce,light=()=>{},only}){
 const R=renderer(at,p,lap,only);
 const {queue,box,oct,limb,person,body,tower,ring,sideVehicle,branchTree,stage,withAlpha,add}=R;
 const t=reduce?0:p*.105;
 const NY=(when,dirty=false,dim=false)=>stage(when,(g,d)=>{
   for(let i=0;i<4;i++){
     const w=.34+i%2*.22,H=15+(i*11)%29;
     tower(-1.65-i*.34,g,d+i*8,w,H,dirty?C.dark:C.stone,true,dirty?(i%2?.13:-.16):0,dim);
     tower(1.60+i*.39,g,d+i*10,w,H+6,dirty?C.gray:C.stone,true,dirty?(i%2?-.18:.13):0,dim);
   }
   tower(2.12,g,d+22,.38,57,dirty?C.gray:C.stone,true,dirty?.14:0,dim);
   box(2.12,g+61,d+22,.035,8,1,C.silver,.13*(dirty?1:0));
 },260);
 if(lap===0){
   // Distinct architecture zones with gaps at the hero sightlines.
   for(const u of [6,16,29,42,54,67,80,96,108,123,140])NY(u);
   stage(58,(g,d)=>{
     for(const x of [-1.49,1.49]){
      box(x,g+15,d,.3,32,15,C.charcoal);
      box(x,g+36,d,.43,3,16,C.blue);
     }
     ring(0,g+54,d+.5,1.46,16,'#66b0dd',reduce?0:t*.39,16);
     ring(0,g+54,d+5,1.14,13,'#b4e1ee',reduce?0:-t*.37,14);
   },310);
   for(const u of [152,164,177,189,203,221,242,259,274]){
     stage(u,(g,d)=>{for(let i=0;i<4;i++){
        const dir=i%2?-1:1;const x=dir*(1.53+.37*(i>>1));
        box(x,g+3+i*2,d+(i>>1)*6,.49,8+i,15,'#635f68',dir*.24);
        tower(x+.20*dir,g+5+i,d+6,.32,8+i*3,C.gray,false,dir*.20);
     }});
   }
   stage(35,(g,d)=>{person(-1.51,g,d,C.blue,{reach:.30,step:Math.sin(t)*.5});person(1.60,g,d+7,C.silver,{reach:.45,step:Math.cos(t)*.5});person(1.98,g,d+13,C.red,{step:Math.sin(t)*.35});});
   stage(217,(g,d)=>{
      const u=smooth((p-155)/85), z=reduce?u:u+Math.sin(t*.5)*.045;
      for(let i=0;i<5;i++){
        const x=(i%2?-1:1)*(1.67+i*.32);
        box(x,g+18+z*23+i*2,d+i*7,.47+i%3*.08,10+i*2,15,C.stone,(i-2)*.17);
        tower(x,g+23+z*23+i*2,d+i*7,.18,12+i*2,C.gray,false,(i-2)*.15);
      }
      person(-1.48,g+8+z*15,d-2,C.purple,{reach:.85,crouch:.5,helmet:C.red});
      body(-1.50,g+23+z*15,d-5,C.blue,.68);
   });
   stage(320,(g,d)=>{
     const a=smooth((p-290)/54);
     box(1.93,g+3,d,.93,8,28,C.gray,.055);
     person(1.79,g+7,d-5,C.red,{crouch:.34*a,reach:.75*a,lean:-.72*a,helmet:C.gold});
     body(2.12,g+8,d+3,C.blue,.64);body(2.30,g+8,d+11,C.silver,.52);
   });
   stage(470,(g,d)=>{
      const a=smooth((p-423)/42);
      const roof=g+47;
      box(0,roof,d,2.68,5,11,C.gray);box(-1.61,g+20,d,.34,40,10,C.stone);box(1.61,g+20,d,.34,40,10,C.stone);
      person(-1.13+a*.64,roof+2,d-1,C.blue,{scale:.77,reach:a*.9,lean:a*.62});
      person(1.13-a*.64,roof+2,d+1,C.red,{scale:.77,reach:a*.9,lean:a*.62,side:-1,helmet:C.gold});
      if(a>.62&&!reduce)oct(0,roof+18,d,.082*(.8+Math.sin(t)**2),5,3,C.gold);
   });
   for(const u of [350,365,382,398,416,436,463,485,498]){
      stage(u,(g,d)=>{for(const x of [-1.68,1.68]){
        box(x,g+4,d,.30,8,19,C.dark);box(x,g+8.2,d-2,.12,1.6,14,C.blue);
        box(x*1.25,g+12,d+16,.31,24,18,C.gray);
      }});
   }
   for(const u of [508,525,541,552,566,582,597,608,622,637,653,670,691]){
      stage(u,(g,d)=>{for(let i=0;i<5;i++){
        const dir=i%2?-1:1, x=dir*(1.40+.29*(i>>1)), h=9+(i*7)%16, b=i%3*4+d;
        box(x,g+h*.45,b,.079,h*.89,2.7,C.charcoal);
        oct(x,g+h,b,.17,h*.47,8,'#3b4d4b');
      }});
   }
   stage(WANDA.pose,(g,d)=>{
      const n=route(WANDA.far)-route(WANDA.near);
      const mid=(route(WANDA.near)+route(WANDA.far))/2-route(p), fade=smooth((p-WANDA.dissolveFrom)/(WANDA.dissolveTo-WANDA.dissolveFrom));
      // Rose quartz shelf, fractured gold edge. Light reads before the figures.
      box(0,WANDA.top-WANDA.depth/2,mid,2*WANDA.halfWidth,WANDA.depth,n,'#382d44');
      box(0,WANDA.top-WANDA.depth-.18,mid,2*WANDA.halfWidth*.81,.50,n*.76,'#b35373');
      for(let j=0;j<6;j++){
        const x=-.75+j*.28;
        box(x,WANDA.top-WANDA.depth-.23,mid+Math.sin(j*5)*10,.024,.52,n*.23+(j%3)*3,'#da7f8f',.048*(j-2));
      }
      const y=WANDA.top, approach=smooth((p-550)/52);
      const x0=.11, dv=d-3.8;
      // Vision: unmistakably horizontal, one continuous solid figure across the Snap.
      box(x0+.06,y+3.35,dv,.36,5.1,7.1,'#227782',-.073,-.06);
      box(x0-.135,y+4.65,dv,.11,4.0,5.5,'#a34467',-.15);
      oct(x0-.26,y+5.6,dv,.069,3.15,2.84,'#a84d67');
      box(x0-.285,y+6.72,dv-2.45,.035,1.16,.6,'#efc966');
      for(const z of [-1,1]){
        limb([x0-.09,y+5,dv+z*2],[x0+.035,y+2.8,dv+z*3.5],2.15,'#405468');
        limb([x0+.035,y+2.8,dv+z*3.5],[x0+.20,y+2.7,dv+z*2.8],1.65,'#a34467');
        limb([x0+.17,y+3.2,dv+z*1.65],[x0+.30,y+2.0,dv+z*1.85],2.95,'#366876');
        limb([x0+.30,y+2.0,dv+z*1.85],[x0+.46,y+1.5,dv+z*1.8],2.80,'#3d5269');
      }
      if(fade<.999)withAlpha(Math.pow(1-fade,.72),()=>{
        // Wanda: legs fold on the slab, hunched shoulders and both arms supporting him.
        const x=-.38,yh=14.9-2.9*approach,bow=.105*approach;
        box(x-.08,y+3.7,d+2,.28,6.1,9.4,'#513044',.08,-.20);
        limb([x,y+6,d+1.8],[x+.13,y+3.9,d-1],4.7,'#733747');
        limb([x+.13,y+3.9,d-1],[x-.13,y+1.6,d-2.5],4.1,'#8e3a55');
        limb([x-.10,y+5,d+2],[x-.14,y+2,d-2],3.8,'#633041');
        box(x+bow,y+10.0,d+1.8,.21,8.6,6.0,'#a64157',-.51,.13);
        oct(x+.13+bow,y+yh,d+.75,.084,4.1,3.4,'#73434b');
        oct(x+.165+bow,y+yh-.55,d-.72,.060,2.75,2.0,'#d9968d');
        limb([x+.11+bow,y+yh+1.8,d-1.9],[x+.20+bow,y+yh+.7,d-1.5],1.15,'#dd5779');
        for(const z of [-1,1]){
          const compact=z===1?0:.055;
          limb([x+.02+bow-compact,y+11.5,d+z*2],[x+.16-compact,y+5.4,d-1+z*1.8],2.68,'#9c3a5a');
          limb([x+.16-compact,y+5.4,d-1+z*1.8],[x+.35-compact,y+4.6,d-3.7+z*2],2.12,'#b94e67');
          oct(x+.365-compact,y+4.7,d-3.8+z*2,.029,1.15,1.05,'#d9968d');
        }
        const breeze=reduce?0:Math.sin(t*.65)*1.4;
        add([[x-.12,y+12,d+5],[x+.14,y+12,d+5],[x-.23,y+2.6+breeze,d+9],[x+.23,y+2.0+breeze,d+10],[x-.01,y+6.0,d+8]],
             [[0,1,4],[0,4,2],[1,3,4],[2,4,3]],'#812e55',y+8);
      });
      const tail=smooth((p-WANDA.dissolveFrom)/49);
      if(fade>.015)for(let i=0;i<39;i++){
        const u=(i*17%43)/43, v=(i*23%41)/41, q=fade*(.22+u*.78), falloff=1-smooth((p-(647+v*23))/24);
        if(falloff<.01)continue;
        withAlpha(falloff*(.54+.43*u),()=>oct(-.30+(u-.5)*.36+q*(.62+u*.44),y+5+v*13+q*(8+tail*8),d+(v-.5)*7+q*21,.009+v*.023,.37+u*.88,1.4,i%4===0?'#f6ceab':'#e79091'));
      }
      if(d>3){const [gx,gy]=at(d,-.14,y+8);light(gx,gy,Math.max(20,110*19/(19+d)),((1-tail)*.24+.05),'#ee729e');}
   },340);
   // Matching lists of stations: geometry silhouette is the same, but the aftermath has only sparse light.
   for(const u of [713,727,742,758,773,788,802])NY(u,false,false);
   for(const u of [823,837,852,868,883,897,912])NY(u,false,true);
   stage(863,(g,d)=>{
     const f=clamp((p-844)/46,0,1);
     const x=-2.6-f*.74;
     for(let i=0;i<5;i++){
       box(x,g+6,d+i*9-f*28,.29,6,8,C.blue);
       box(x-.13,g+6.6,d+i*9-f*28,.04,1.5,5,C.gold);
     }
     box(-2.61,g+2,d,.26,1,65,C.dark);
   });

   // The only forward light after the dark straight: Scott and a grounded van, lit off the shoulder.
   stage(1154,(g,d)=>{
     sideVehicle(1.58,g,d,'van');
     person(1.32,g,d-9,C.red,{reach:.44,helmet:C.silver,scale:1.12});
     for(const x of [-1.30,1.30])box(x,g+2.2,d+4,.10,4.4,4,C.gold);
     if(d>1){const [gx,gy]=at(d,1.2,g+13);light(gx,gy,Math.max(21,160*19/(19+d)),.30,'#eacb9e');}
   },270);
   stage(1193,(g,d)=>{
     for(const x of [-1.56,1.56]){box(x,g+26,d,.28,50,12,C.stone);box(x,g+51,d,.40,3.0,12,C.gold);}
     box(0,g+52,d,3.28,3.1,11,C.gold);
     for(let i=0;i<3;i++)box(0,g+46+i*2,d+5*i,2.30,.6,1.3,'#ffd9a4');
   },250);
 }
 queue.sort((a,b)=>b.d-a.d);
 for(const f of queue)poly(f.points,f.color);
 return queue.length;
}
const api={draw,timeline};
if(typeof module!=='undefined')module.exports=api;
root.Storyboard3D=api;
})(globalThis);

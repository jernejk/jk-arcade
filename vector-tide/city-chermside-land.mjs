// The lie of the land on Brisbane's northside.
//
// The road used to fly over a flat slab. Now the ground comes up to meet it: every
// point takes its height from the road near by, the outside of a bend rises like the
// rows of a theatre and the inside falls away into a bowl. So whatever stands on a
// slope turns its face to the racers, and nothing hides below a rail.
//
//   const land=survey(course)
//   lay(ctx,land)                  builds the ground, the footpaths along the rails and the hills beyond
//   land.ground(x,z)               the height of the grass there, once it is laid
//   land.on(x,z,up)                the same as a point
//   land.edge(p,side,out,up)       a place next to the road: lap position, −1 left or 1 right, metres beyond the edge
//   trail(s,land,points,w,tones)   a path that follows the ground
import {Mason, clamp, ease, mix} from './city-valley-kit.mjs'

const {sin, cos, sqrt, exp, min, max, floor, hypot, atan2, abs, PI} = Math
const TAU=PI*2, both=[-1,1]

// How the ground leaves the road on either side: [lap position, how many metres it
// climbs in the end, over how many metres]. Between two entries it changes gradually.
const outer=[[0,0,200],[.243,0,190],[.27,14,175],[.31,26,190],[.36,26,200],[.395,12,220],[.45,8,240],[.49,-3,160],[.55,6,200],[.58,42,190],[.655,42,190],[.695,20,190],[.725,6,200],[.8,0,200],[1,0,200]]
const inner=[[0,0,200],[.243,0,140],[.28,-6,120],[.33,-13,120],[.42,-11,120],[.46,-4,150],[.5,5,160],[.545,5,160],[.58,-12,110],[.66,-11,110],[.7,-6,130],[.73,0,160],[1,0,200]]
function along(table,p) {
  let i=1
  while(i<table.length-1&&table[i][0]<p)i++
  const [a,r0,c0]=table[i-1],[b,r1,c1]=table[i],u=clamp((p-a)/(b-a))
  return [mix(r0,r1,u),mix(c0,c1,u)]
}

// Level places in the slopes, and the hollows: the middle, the size, the height, how
// far the bank around it runs out, and a tilt in metres a metre towards x and z.
export const pads={
  oval:{x:986,z:-452,r:63,y:29.5,edge:24,tilt:[.05,0]},
  greens:{x:892,z:-306,w:82,d:58,yaw:.11,y:23.2,edge:18},
  skate:{x:893,z:-634,w:98,d:58,yaw:-1.4,y:62.2,edge:20},
  fort:{x:652,z:-446,r:31,y:41,edge:22},
  pond:{x:796,z:-424,r:18,y:20.4,edge:14},
  beach:{x:768,z:-237,r:57,y:1.4,edge:30},
  lap:{x:622,z:-260,w:92,d:78,yaw:.5,y:13.9,edge:16},
  dive:{x:640,z:-118,w:88,d:66,yaw:.42,y:26,edge:26},
  library:{x:591,z:62,w:104,d:80,yaw:-.02,y:9.4,edge:14},
  tram:{x:522,z:109,w:34,d:78,yaw:1.25,y:10.6,edge:12},
  kennel:{x:692,z:240,w:100,d:80,yaw:2.35,y:14.2,edge:16},
  hospital:{x:1098,z:52,w:96,d:80,yaw:-2.1,y:84,edge:26},
  jumps:{x:958,z:57,w:48,d:27,yaw:-1.62,y:41.5,edge:9},
  barbie:{x:941,z:116,w:48,d:27,yaw:-2.09,y:33.4,edge:9},
  prize:{x:903,z:158,w:40,d:22,yaw:-2.36,y:26,edge:9},
  station:{x:309,z:110,w:350,d:96,yaw:0,y:10.6,edge:10},
  shops:{x:309,z:240,w:350,d:84,yaw:0,y:10.6,edge:10},
  cinema:{x:309,z:-536,w:340,d:110,yaw:0,y:20.4,edge:16},
  garden:{x:309,z:-375,w:340,d:84,yaw:0,y:19,edge:16},
  drivein:{x:110,z:-386,w:64,d:46,yaw:0,y:19.5,edge:14},
  centre:{x:0,z:-206,w:232,d:312,yaw:0,y:13.5,edge:14},
  grid:{x:0,z:12,w:96,d:120,yaw:0,y:11.6,edge:12},
  sale:{x:92,z:80,w:60,d:64,yaw:0,y:10.8,edge:16}
}
// Round hills of their own: the middle, how wide, how high.
const mounds=[[772,-684,66,12],[1040,-600,120,16],[560,-640,90,10],[1098,52,115,34],[868,283,50,25],[918,278,50,25]]

export function survey(course) {
  const n=Math.round(course.length/12), marks=[]
  for(let i=0;i<n;i++) {
    const p=i/n, f=course.at(p*course.length), flat=hypot(f.forward.x,f.forward.z), lean=f.right.y
    marks.push({p,x:f.p.x,y:f.p.y,z:f.p.z,half:f.width/2,rx:-f.forward.z/flat,rz:f.forward.x/flat,tilt:lean/sqrt(1-lean*lean),left:along(outer,p),right:along(inner,p)})
  }
  // Only the road near by has a say, so every query looks at a short list.
  const cell=100, lists=new Map()
  const near=(x,z)=>{
    const i=floor(x/cell), j=floor(z/cell), key=i*4096+j
    let list=lists.get(key)
    if(!list) {
      const cx=(i+.5)*cell, cz=(j+.5)*cell, far=m=>(m.x-cx)**2+(m.z-cz)**2
      const closest=sqrt(marks.reduce((d,m)=>min(d,far(m)),Infinity)), reach=(closest+190)**2
      lists.set(key,list=marks.filter(m=>far(m)<reach))
    }
    return list
  }
  const here={d:0,mark:marks[0],side:0}
  // The bare slopes, before anything is levelled. Leaves the nearest piece of road in `here`.
  function slope(x,z) {
    let sum=0, all=0, least=Infinity
    for(const m of near(x,z)) {
      const dx=x-m.x, dz=z-m.z, d2=dx*dx+dz*dz, d=sqrt(d2), side=dx*m.rx+dz*m.rz, out=max(0,d-m.half), [climb,run]=side<0?m.left:m.right
      const k=1/(d2*d2+4000), rim=m.half+1.3
      const y=m.y-.45+m.tilt*max(-rim,min(rim,side))*exp(-out/70)+climb*(1-exp(-max(0,out-10)/run))
      sum+=k*y; all+=k
      if(d<least) { least=d; here.d=d; here.mark=m; here.side=side }
    }
    let y=sum/all
    for(const [cx,cz,r,h] of mounds)y+=h*exp(-((x-cx)**2+(z-cz)**2)/(r*r))
    return y
  }
  // Most ground is far from every pad, and one look at the distance settles that.
  const list=Object.values(pads).map(pad=>({pad,c:cos(pad.yaw),s:sin(pad.yaw),far:((pad.r||hypot(pad.w,pad.d)/2)+pad.edge+1)**2}))
  const outside=({pad,c,s},dx,dz)=>{
    if(pad.r)return hypot(dx,dz)-pad.r
    const u=abs(dx*c-dz*s)-pad.w/2, v=abs(dx*s+dz*c)-pad.d/2
    return u>0&&v>0?hypot(u,v):max(u,v)
  }
  function height(x,z) {
    let y=slope(x,z)
    for(const spot of list) {
      const {pad}=spot, dx=x-pad.x, dz=z-pad.z
      if(dx*dx+dz*dz>spot.far)continue
      const out=outside(spot,dx,dz)
      if(out>=pad.edge)continue
      const flat=pad.y+(pad.tilt?pad.tilt[0]*(x-pad.x)+pad.tilt[1]*(z-pad.z):0)
      y=mix(flat,y,ease(0,pad.edge,out))
    }
    return y
  }
  // The laid ground is made of flat pieces. Whoever stands on it asks for the piece
  // under their feet and not for the smooth hill it was cut from.
  const sheets=[]
  function ground(x,z) {
    for(const {x0,z0,cell,nx,nz,ys} of sheets) {
      const u=(x-x0)/cell, v=(z-z0)/cell, i=floor(u), j=floor(v)
      if(i<0||j<0||i>=nx||j>=nz)continue
      const a=u-i, b=v-j, k=j*(nx+1)+i, p=ys[k], q=ys[k+1], r=ys[k+nx+1], s=ys[k+nx+2]
      if(abs(r-q)>abs(s-p))return b>a?p+(r-p)*b+(s-r)*a:p+(q-p)*a+(s-q)*b
      return a+b<1?p+(q-p)*a+(r-p)*b:s+(r-s)*(1-a)+(q-s)*(1-b)
    }
    return height(x,z)
  }
  // A place beside the road, `out` metres beyond its edge: side −1 is the left, the
  // outside of the lap. `yaw` looks at the road and `along` the way the racers go.
  function edge(p,side,out,up=0) {
    const f=course.at((p-floor(p))*course.length), flat=hypot(f.forward.x,f.forward.z), rx=-f.forward.z/flat, rz=f.forward.x/flat
    const half=f.width/2, tilt=f.right.y/sqrt(1-f.right.y**2), to=o=>[f.p.x+rx*side*(half+o),f.p.z+rz*side*(half+o)]
    const [x,z]=to(out), row=j=>strip(f.p.y,tilt,half,side,j,height(...to(rows[j])))
    let y=ground(x,z)
    if(out<rows.at(-1)) {
      let j=0
      while(j<rows.length-2&&rows[j+1]<out)j++
      y=max(y,mix(row(j),row(j+1),clamp((out-rows[j])/(rows[j+1]-rows[j]))))
    }
    return {x,y:y+up,z,at:[x,y+up,z],yaw:atan2(-side*rx,-side*rz),along:atan2(f.forward.x,f.forward.z),deck:f.p.y}
  }
  return {course,marks,height,slope,here,sheets,ground,edge,on:(x,z,up=0)=>[x,ground(x,z)+up,z]}
}
// The strip along the rail lies at these distances from the edge of the road. Its
// first line runs just under the lip of the deck, whatever the bank does there.
const rows=[1.3,4.6,9.4,15,22,31]
function strip(y,tilt,half,side,j,ground) {
  const rim=y-.45+tilt*side*(half+rows[j])
  return j?max(j<2?-Infinity:rim-14,mix(rim,ground,clamp(j/2)))+(j>3?-.16*(j-3):.05):rim
}

// ── Building it ─────────────────────────────────────────────────────────────
const lawn=[0x8aa853,0x7e9e4d,0x96b05c,0x84a455], scrub=[0x6c924f,0x77984c,0x638752,0x809c50], clay=[0xe0ba8c,0xd6ae82]
const stone=[0xd6cabb,0xccbfb0], tar=[0x5d5a70,0x585569]

// What lies along the rails, from the rail outward: [until this lap position, left, right].
const street=[stone,stone,stone,lawn,lawn], plaza=[stone,stone,stone,stone,stone], yard=[stone,tar,tar,tar,lawn], green=[lawn,clay,lawn,lawn,lawn], grass=[lawn,lawn,lawn,lawn,lawn], kerb=[lawn,stone,lawn,lawn,lawn]
const edges=[[.098,plaza,plaza],[.158,yard,street],[.244,plaza,plaza],[.4,green,grass],[.47,grass,grass],[.55,street,plaza],[.61,kerb,kerb],[.71,grass,kerb],[.8,street,street],[.905,street,street],[.965,yard,street],[1.01,plaza,plaza]]

function verges(ctx,land) {
  const {marks,height}=land, n=marks.length, piece=22
  for(const side of both)for(let from=0;from<n;from+=piece) {
    const s=new Mason(2600)
    let last
    for(let i=from;i<=min(n,from+piece);i++) {
      const m=marks[i%n], line=rows.map((o,j)=>{
        const out=side*(m.half+o), x=m.x+m.rx*out, z=m.z+m.rz*out
        return [x,strip(m.y,m.tilt,m.half,side,j,height(x,z)),z]
      })
      if(last) {
        const style=edges.find(([until])=>m.p<until)[side<0?1:2]
        for(let j=0;j<5;j++) { const c=style[j][i%style[j].length]; side<0?s.face(c,line[j],last[j],last[j+1],line[j+1]):s.face(c,last[j],line[j],line[j+1],last[j+1]) }
      }
      last=line
    }
    ctx.place(s,0,0,0)
  }
}

function sheet(ctx,land,[x0,z0,x1,z1],cell,tile,paint) {
  const nx=Math.round((x1-x0)/cell), nz=Math.round((z1-z0)/cell), ys=new Float32Array((nx+1)*(nz+1)), low=new Uint8Array(ys.length)
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++) {
    const x=x0+i*cell, z=z0+j*cell, k=j*(nx+1)+i, y=land.height(x,z), {d,mark:m}=land.here
    // Out of the way of the road. The footpaths cover the ditch.
    const ditch=d<m.half+3+cell*1.45
    low[k]=ditch?1:0
    ys[k]=ditch?min(y,m.y-4-abs(m.tilt)*m.half):y
  }
  land.sheets.push({x0,z0,cell,nx,nz,ys})
  for(let v=0;v<nz;v+=tile)for(let u=0;u<nx;u+=tile) {
    const s=new Mason(tile*tile*4+16)
    for(let j=v;j<min(nz,v+tile);j++)for(let i=u;i<min(nx,u+tile);i++) {
      const k=j*(nx+1)+i, a=k+nx+1
      if(low[k]&&low[k+1]&&low[a]&&low[a+1])continue
      const x=x0+i*cell, z=z0+j*cell, c=paint(x+cell/2,z+cell/2,i,j)
      // Fold every cell along the shorter way down, so that a slope stays smooth.
      if(abs(ys[a]-ys[k+1])>abs(ys[a+1]-ys[k])) { s.tri(c,x,ys[a],z+cell,x+cell,ys[a+1],z+cell,x,ys[k],z); s.tri(c,x+cell,ys[a+1],z+cell,x+cell,ys[k+1],z,x,ys[k],z) }
      else { s.tri(c,x,ys[a],z+cell,x+cell,ys[k+1],z,x,ys[k],z); s.tri(c,x,ys[a],z+cell,x+cell,ys[a+1],z+cell,x+cell,ys[k+1],z) }
    }
    ctx.place(s,0,0,0)
  }
}

// The ridge around it all: soft waves of bush, one behind the other.
export const ridge=(land,i,j,n=60)=>{
  const a=i*TAU/n, reach=[1,1.13,1.3,1.5][j], x=430+cos(a)*820*reach, z=-190+sin(a)*690*reach
  const tall=.55+.45*sin(a*n/60*5+1)+.3*sin(a*13+2)+.15*sin(a*29)
  return [x,j===3?-10:land.height(430+cos(a)*640,-190+sin(a)*540)*.55+[2,38,64][j]*(.5+.5*tall)+(j?6*sin(i*2.1+j*1.7):0),z]
}
function ridges(ctx,land) {
  for(let q=0;q<60;q+=10) {
    const s=new Mason(512)
    for(let i=q;i<q+10;i++)for(let j=0;j<3;j++)s.face([0x7d9c5a,0x688a62,0x5a7a6e][j]+((i*7+j)%3)*0x040404,ridge(land,i%60,j),ridge(land,(i+1)%60,j),ridge(land,(i+1)%60,j+1),ridge(land,i%60,j+1))
    ctx.place(s,0,0,0)
  }
}

export function lay(ctx,land) {
  const base=new Mason(64)
  base.block(0x6a8a52,430,-4,-190,2700,6,2400)
  ctx.place(base,0,0,0)
  // Mown in long stripes where people go, longer and darker grass where nobody does.
  // One slope is long and dark, because somebody is writing on it with a mower.
  const rough=[0x4f7f45,0x477540,0x55864a,0x4b7b43]
  sheet(ctx,land,[470,-800,1210,340],10,32,(x,z,i,j)=>(((x-894)/54)**2+((z-256)/42)**2<1?rough:x>1090||z<-745||z>280?scrub:lawn)[(floor((x+z*.4)/20)%2+2)%2+((i*7+j*13)%5?0:2)])
  sheet(ctx,land,[-330,-760,470,460],20,18,(x,z,i,j)=>(x<-150||z<-660||z>330?scrub:lawn)[(i*3+j*5)%4])
  verges(ctx,land)
  ridges(ctx,land)
}

// A path across the grass: gravel, tar, or the water of a creek.
export function trail(s,land,points,w,tones,up=.24,step=5) {
  let last, count=0
  for(let i=1;i<points.length;i++) {
    const [ax,az]=points[i-1],[bx,bz]=points[i], l=hypot(bx-ax,bz-az), n=max(1,Math.round(l/step))
    for(let k=i===1?0:1;k<=n;k++) {
      const u=k/n, x=mix(ax,bx,u), z=mix(az,bz,u)
      // Turn half way between two stretches, so that the kerbs meet.
      const before=points[i-2]??points[i-1], after=points[i+1]??points[i], turn=k===n&&points[i+1]?1:k===0&&points[i-2]?-1:0
      let dx=(bx-ax)/l, dz=(bz-az)/l
      if(turn) { const [px,pz]=turn>0?after:before, m=hypot(turn>0?px-bx:ax-px,turn>0?pz-bz:az-pz)||1; dx+=(turn>0?px-bx:ax-px)/m; dz+=(turn>0?pz-bz:az-pz)/m; const q=hypot(dx,dz)||1; dx/=q; dz/=q }
      const row=both.map(k=>[x-dz*k*w/2,0,z+dx*k*w/2]), high=max(land.ground(x,z),...row.map(([a,,b])=>land.ground(a,b)))
      for(const p of row)p[1]=max(land.ground(p[0],p[2]),high-.5)+up
      if(last)s.face(tones[count++%tones.length],row[1],row[0],last[0],last[1])
      last=row
    }
  }
}

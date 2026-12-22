// The Valley's building kit.
//
// `Mason` draws the same shapes as Section, with the same rule for colours
// (numbers are lit by the scene, hex strings glow), but writes them straight
// into typed arrays. The Valley has far more to build than any other circuit
// and may not take longer to load for it. On top of Section it can
//   at(x,y,z,yaw)        work in a building's own frame, no extra object needed
//   under(lamps,shade)   light the following shapes with lamps of our own, once,
//                        for rooms the moonlight of the scene cannot reach
//   tiles, tube, ball    a floor that can hold a pool of light, bent neon, round things
import * as T from './three.mjs'
import { TAU } from './city-geometry.mjs'

const { sin, cos, sqrt, abs, max, min } = Math
const palette=new Map()
export function tone(color) {
  let rgb=palette.get(color)
  if(!rgb)palette.set(color,rgb=new T.Color(color).toArray())
  return rgb
}

class Store {
  n=0; k=0
  constructor(size,tagged) {
    this.xyz=new Float32Array(size*3)
    this.nor=new Float32Array(size*3)
    this.rgb=new Float32Array(size*3)
    this.ids=new Uint32Array(size*2)
    this.tag=tagged?new Float32Array(size*3):null
  }
  room(n,k) {
    if((this.n+n)*3>this.xyz.length) {
      const size=max(this.xyz.length*2,(this.n+n)*3)
      for(const key of ['xyz','nor','rgb','tag'])if(this[key]) {
        const wider=new Float32Array(size)
        wider.set(this[key])
        this[key]=wider
      }
    }
    if(this.k+k>this.ids.length) {
      const wider=new Uint32Array(max(this.ids.length*2,this.k+k))
      wider.set(this.ids)
      this.ids=wider
    }
  }
  geometry() {
    const g=new T.BufferGeometry(), list=key=>new T.BufferAttribute(this[key].slice(0,this.n*3),3)
    g.setAttribute('position',list('xyz'))
    g.setAttribute('normal',list('nor'))
    g.setAttribute('color',list('rgb'))
    if(this.tag)g.setAttribute('part',list('tag'))
    g.setIndex(new T.BufferAttribute(this.ids.slice(0,this.k),1))
    return g
  }
}

export class Mason {
  // `whole` keeps lit and glowing faces in one mesh and notes for every corner
  // which moving part it belongs to, whether it glows and how it shines.
  constructor(size=2048,whole=false) {
    this.whole=whole
    this.lit=new Store(size,whole)
    this.lights=whole?this.lit:new Store(size>>1,false)
    this.rooms=[]
    this.room=null
    this.part=0
    this.shine=0
    this.at()
  }

  at(x=0,y=0,z=0,yaw=0) {
    this.x=x; this.y=y; this.z=z; this.c=cos(yaw); this.s=sin(yaw)
    return this
  }
  // Where a point of the current frame is in the world.
  world(x,y,z) { return [this.x+x*this.c+z*this.s,this.y+y,this.z-x*this.s+z*this.c] }

  // Lamps are {at:[x,y,z], color, power, reach} in the current frame.
  under(lamps,shade=0x2a2433) {
    this.room={store:new Store(1024,false),shade:tone(shade),
      lamps:lamps.map(({at,color,power=1,reach})=>({at:this.world(...at),rgb:tone(color).map(v=>v*power),reach}))}
    this.rooms.push(this.room)
    return this
  }
  open() { this.room=null; return this }

  corner(store,color,x,y,z,nx,ny,nz) {
    const i=store.n*3, {c,s}=this
    store.xyz[i]=this.x+x*c+z*s; store.xyz[i+1]=this.y+y; store.xyz[i+2]=this.z-x*s+z*c
    store.nor[i]=nx*c+nz*s; store.nor[i+1]=ny; store.nor[i+2]=nz*c-nx*s
    store.rgb[i]=color[0]; store.rgb[i+1]=color[1]; store.rgb[i+2]=color[2]
    if(store.tag) { store.tag[i]=this.part; store.tag[i+1]=this.bare; store.tag[i+2]=this.shine }
    store.n++
  }
  take(color,n,k) {
    const glows=typeof color==='string', store=glows?this.lights:this.room?.store??this.lit
    this.bare=glows?1:0
    store.room(n,k)
    return store
  }

  // Corners run anticlockwise as seen from outside. `shades` gives each corner
  // its own colour, for light that runs out along a wall.
  quad(color,ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,shades=null) {
    const store=this.take(color,4,6), rgb=tone(color)
    const ux=bx-ax,uy=by-ay,uz=bz-az, vx=cx-ax,vy=cy-ay,vz=cz-az
    let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx
    const l=1/(sqrt(nx*nx+ny*ny+nz*nz)||1)
    nx*=l; ny*=l; nz*=l
    const i=store.n
    this.corner(store,shades?tone(shades[0]):rgb,ax,ay,az,nx,ny,nz)
    this.corner(store,shades?tone(shades[1]):rgb,bx,by,bz,nx,ny,nz)
    this.corner(store,shades?tone(shades[2]):rgb,cx,cy,cz,nx,ny,nz)
    this.corner(store,shades?tone(shades[3]):rgb,dx,dy,dz,nx,ny,nz)
    const {ids}=store, k=store.k
    ids[k]=i; ids[k+1]=i+1; ids[k+2]=i+2; ids[k+3]=i; ids[k+4]=i+2; ids[k+5]=i+3
    store.k+=6
  }
  tri(color,ax,ay,az,bx,by,bz,cx,cy,cz,shades=null) {
    const store=this.take(color,3,3), rgb=tone(color)
    const ux=bx-ax,uy=by-ay,uz=bz-az, vx=cx-ax,vy=cy-ay,vz=cz-az
    let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx
    const l=1/(sqrt(nx*nx+ny*ny+nz*nz)||1)
    nx*=l; ny*=l; nz*=l
    const i=store.n
    this.corner(store,shades?tone(shades[0]):rgb,ax,ay,az,nx,ny,nz)
    this.corner(store,shades?tone(shades[1]):rgb,bx,by,bz,nx,ny,nz)
    this.corner(store,shades?tone(shades[2]):rgb,cx,cy,cz,nx,ny,nz)
    store.ids[store.k++]=i; store.ids[store.k++]=i+1; store.ids[store.k++]=i+2
  }
  face(color,a,b,c,d) {
    const shades=Array.isArray(color)?color:null, base=shades?shades[0]:color
    if(d)this.quad(base,a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2],shades)
    else this.tri(base,a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],shades)
  }

  // Bottom and top corners loop clockwise as seen from above.
  hull(color,a,b,cap=true) {
    const n=a.length
    for(let i=0;i<n;i++) { const j=(i+1)%n; this.face(color,a[i],b[i],b[j],a[j]) }
    if(!cap)return
    for(let i=1;i<n-1;i++) { this.face(color,b[0],b[i+1],b[i]); this.face(color,a[0],a[i],a[i+1]) }
  }

  // `under` false leaves out the side nobody sees, of things that stand on the ground.
  block(color,x,y,z,w,h,d,under=true) {
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,k=z-d/2,f=z+d/2
    this.quad(color,l,b,f,r,b,f,r,t,f,l,t,f)
    this.quad(color,r,b,k,l,b,k,l,t,k,r,t,k)
    this.quad(color,r,b,f,r,b,k,r,t,k,r,t,f)
    this.quad(color,l,b,k,l,b,f,l,t,f,l,t,k)
    this.quad(color,l,t,f,r,t,f,r,t,k,l,t,k)
    if(under)this.quad(color,l,b,k,r,b,k,r,b,f,l,b,f)
  }
  // A block that stands on y.
  stand(color,x,y,z,w,h,d) { this.block(color,x,y+h/2,z,w,h,d,false) }

  beam(color,a,b,w,d=w,caps=true) {
    let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    let l=1/(sqrt(x*x+y*y+z*z)||1)
    x*=l; y*=l; z*=l
    // Across and up, as Section lays them.
    let ux,uy,uz
    if(abs(z)>.99) { ux=z; uy=0; uz=-x } else { ux=-y; uy=x; uz=0 }
    l=w/2/(sqrt(ux*ux+uy*uy+uz*uz)||1)
    ux*=l; uy*=l; uz*=l
    let vx=uy*z-uz*y,vy=uz*x-ux*z,vz=ux*y-uy*x
    l=d/2/(sqrt(vx*vx+vy*vy+vz*vz)||1)
    vx*=l; vy*=l; vz*=l
    const [ax,ay,az]=a,[bx,by,bz]=b
    for(let i=0;i<4;i++) {
      const p=i===0||i===3?-1:1, q=i<2?-1:1, r=i===0||i===1?1:-1, s=i===1||i===2?1:-1
      const x1=p*ux+q*vx,y1=p*uy+q*vy,z1=p*uz+q*vz, x2=r*ux+s*vx,y2=r*uy+s*vy,z2=r*uz+s*vz
      this.quad(color,ax+x1,ay+y1,az+z1,bx+x1,by+y1,bz+z1,bx+x2,by+y2,bz+z2,ax+x2,ay+y2,az+z2)
    }
    if(!caps)return
    this.quad(color,bx-ux+vx,by-uy+vy,bz-uz+vz,bx+ux+vx,by+uy+vy,bz+uz+vz,bx+ux-vx,by+uy-vy,bz+uz-vz,bx-ux-vx,by-uy-vy,bz-uz-vz)
    this.quad(color,ax-ux-vx,ay-uy-vy,az-uz-vz,ax+ux-vx,ay+uy-vy,az+uz-vz,ax+ux+vx,ay+uy+vy,az+uz+vz,ax-ux+vx,ay-uy+vy,az-uz+vz)
  }
  // Bent neon: a chain of beams that share their corners.
  tube(color,points,w,closed=false) {
    for(let i=0;i<points.length-(closed?0:1);i++)this.beam(color,points[i],points[(i+1)%points.length],w,w,false)
  }

  // Height is measured from the base y. `caps`: 1 the top, 2 the bottom, 3 both.
  drum(color,x,y,z,radius,top,height,n=8,yaw=0,caps=3) {
    let c0=cos(yaw),s0=sin(yaw)
    const t=y+height
    for(let i=1;i<=n;i++) {
      const c1=cos(yaw+i*TAU/n),s1=sin(yaw+i*TAU/n)
      const ax=x+radius*c0,az=z+radius*s0,cx=x+radius*c1,cz=z+radius*s1
      const bx=x+top*c0,bz=z+top*s0,dx=x+top*c1,dz=z+top*s1
      if(top&&radius)this.quad(color,ax,y,az,bx,t,bz,dx,t,dz,cx,y,cz)
      else if(radius)this.tri(color,ax,y,az,x,t,z,cx,y,cz)
      else this.tri(color,x,y,z,bx,t,bz,dx,t,dz)
      if(top&&caps&1)this.tri(color,x,t,z,dx,t,dz,bx,t,bz)
      if(radius&&caps&2)this.tri(color,x,y,z,ax,y,az,cx,y,cz)
      c0=c1; s0=s1
    }
  }
  // A drum on its side, for wheels and rolls. It lies along x, or along z.
  wheel(color,x,y,z,r,width,n=10,across='x',face=color) {
    const w=width/2
    let c0=1,s0=0
    for(let i=1;i<=n;i++) {
      const c1=cos(i*TAU/n),s1=sin(i*TAU/n)
      if(across==='x') {
        this.quad(color,x-w,y+r*c0,z+r*s0,x-w,y+r*c1,z+r*s1,x+w,y+r*c1,z+r*s1,x+w,y+r*c0,z+r*s0)
        this.tri(face,x+w,y,z,x+w,y+r*c0,z+r*s0,x+w,y+r*c1,z+r*s1)
        this.tri(face,x-w,y,z,x-w,y+r*c1,z+r*s1,x-w,y+r*c0,z+r*s0)
      } else {
        this.quad(color,x+r*s0,y+r*c0,z-w,x+r*s0,y+r*c0,z+w,x+r*s1,y+r*c1,z+w,x+r*s1,y+r*c1,z-w)
        this.tri(face,x,y,z+w,x+r*s1,y+r*c1,z+w,x+r*s0,y+r*c0,z+w)
        this.tri(face,x,y,z-w,x+r*s0,y+r*c0,z-w,x+r*s1,y+r*c1,z-w)
      }
      c0=c1; s0=s1
    }
  }
  // Rings from the south pole to the north, or between two shares of the height.
  ball(color,x,y,z,r,n=8,m=5,tall=r,from=0,to=1) {
    let a0=-Math.PI/2+Math.PI*from
    for(let j=1;j<=m;j++) {
      const a1=-Math.PI/2+Math.PI*(from+(to-from)*j/m)
      const r0=max(0,r*cos(a0)),r1=max(0,r*cos(a1)),y0=y+tall*sin(a0),y1=y+tall*sin(a1)
      this.drum(color,x,y0,z,r0<.001*r?0:r0,r1<.001*r?0:r1,y1-y0,n,0,0)
      a0=a1
    }
  }
  // A flat sheet cut into tiles. `u` and `v` are its two sides, in metres, and
  // it faces u×v. `checked` gives every other tile a second colour.
  tiles(color,[x,y,z],[ux,uy,uz],[vx,vy,vz],n,m,checked=color) {
    for(let i=0;i<n;i++)for(let j=0;j<m;j++) {
      const a=i/n,b=(i+1)/n,c=j/m,d=(j+1)/m
      this.quad((i+j)%2?checked:color,x+a*ux+c*vx,y+a*uy+c*vy,z+a*uz+c*vz,x+b*ux+c*vx,y+b*uy+c*vy,z+b*uz+c*vz,
        x+b*ux+d*vx,y+b*uy+d*vy,z+b*uz+d*vz,x+a*ux+d*vx,y+a*uy+d*vy,z+a*uz+d*vz)
    }
  }

  // An upright wall between two points on the ground, left to right as seen from outside.
  wall(color,[ax,az],[bx,bz],low,high,n=1,m=1,checked=color) {
    this.tiles(color,[ax,low,az],[bx-ax,0,bz-az],[0,high-low,0],n,m,checked)
  }

  // Work out the lamplight of every room and hang the finished walls in the city.
  place(ctx) {
    for(const {store,lamps,shade} of this.rooms) {
      const {xyz,nor,rgb,ids,n,k}=store, out=this.lights
      out.room(n,k)
      for(let i=0;i<n*3;i+=3) {
        let r=shade[0],g=shade[1],b=shade[2]
        for(const {at,rgb:light,reach} of lamps) {
          const x=at[0]-xyz[i],y=at[1]-xyz[i+1],z=at[2]-xyz[i+2],d2=x*x+y*y+z*z
          if(d2>=reach*reach)continue
          const fade=1-d2/(reach*reach), facing=(x*nor[i]+y*nor[i+1]+z*nor[i+2])/(sqrt(d2)||1)
          const f=fade*fade*max(.12,facing*.72+.28)
          r+=light[0]*f; g+=light[1]*f; b+=light[2]*f
        }
        // A lit room is paint, not a lamp. It levels out below the brightness that
        // burns and blooms, all three colours alike, so that no wall fades to white
        // and whoever works in front of it stands out.
        r*=rgb[i]; g*=rgb[i+1]; b*=rgb[i+2]
        const most=max(r,g,b), k=most>.2?(.44-.24*Math.exp((.2-most)/.24))/most:1
        rgb[i]=r*k; rgb[i+1]=g*k; rgb[i+2]=b*k
      }
      const first=out.n
      out.xyz.set(xyz.subarray(0,n*3),first*3)
      out.nor.set(nor.subarray(0,n*3),first*3)
      out.rgb.set(rgb.subarray(0,n*3),first*3)
      for(let i=0;i<k;i++)out.ids[out.k+i]=ids[i]+first
      out.n+=n
      out.k+=k
    }
    this.rooms.length=0
    this.room=null
    return ctx.place(this,0,0,0)
  }
  get triangles() { return (this.lit.k+(this.whole?0:this.lights.k)+this.rooms.reduce((sum,r)=>sum+r.store.k,0))/3 }
}

// `place` for the whole circuit, for a Section or a Mason alike. Every face has
// corners of its own, so its normal and the bounds follow from one quick pass.
export function placer(group) {
  const lit=new T.MeshLambertMaterial({vertexColors:true}), bright=new T.MeshBasicMaterial({vertexColors:true})
  function sheet(surface,facing) {
    if(surface instanceof Store)return surface.k?surface.geometry():null
    const {positions,colors,indices}=surface
    if(!indices.length)return null
    const p=new Float32Array(positions), ids=new Uint32Array(indices), g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(p,3))
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3))
    if(facing) {
      const n=new Float32Array(p.length)
      for(let k=0;k<ids.length;) {
        const four=k+3<ids.length&&ids[k+3]===ids[k], i=ids[k]*3
        const ux=p[i+3]-p[i],uy=p[i+4]-p[i+1],uz=p[i+5]-p[i+2], vx=p[i+6]-p[i],vy=p[i+7]-p[i+1],vz=p[i+8]-p[i+2]
        const x=uy*vz-uz*vy, y=uz*vx-ux*vz, z=ux*vy-uy*vx, l=1/(sqrt(x*x+y*y+z*z)||1)
        for(let j=i;j<i+(four?12:9);j+=3) { n[j]=x*l; n[j+1]=y*l; n[j+2]=z*l }
        k+=four?6:3
      }
      g.setAttribute('normal',new T.BufferAttribute(n,3))
    }
    g.setIndex(new T.BufferAttribute(ids,1))
    return g
  }
  return (s,x,y,z,yaw=0,dynamic=false)=>{
    const node=new T.Group()
    node.position.set(x,y,z)
    node.rotation.y=yaw
    if(dynamic)node.userData.dynamic=true
    for(const [surface,material] of [[s.lit,lit],[s.lights,bright]]) {
      const g=sheet(surface,material===lit)
      if(g)node.add(new T.Mesh(bounded(g),material))
    }
    group.add(node)
    return node
  }
}
// The sphere around a shape, without a function call for every corner.
function bounded(g) {
  const p=g.attributes.position.array, low=[Infinity,Infinity,Infinity], high=[-Infinity,-Infinity,-Infinity]
  for(let i=0;i<p.length;i+=3)for(let j=0;j<3;j++) { const v=p[i+j]; if(v<low[j])low[j]=v; if(v>high[j])high[j]=v }
  const [x,y,z]=low.map((v,j)=>(v+high[j])/2)
  let far=0
  for(let i=0;i<p.length;i+=3) { const d=(p[i]-x)**2+(p[i+1]-y)**2+(p[i+2]-z)**2; if(d>far)far=d }
  g.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),sqrt(far))
  return g
}

// Pools of light on the ground: how much red, green and blue every lamp together
// throws on a point. Multiply it by the colour of the stone.
export function pools(lamps,shade) {
  const base=tone(shade), list=lamps.map(([x,z,color,power,reach])=>({x,z,rgb:tone(color),power,reach:reach*reach}))
  return (x,z)=>{
    let [r,g,b]=base
    for(const lamp of list) {
      const dx=lamp.x-x,dz=lamp.z-z,f=1-(dx*dx+dz*dz)/lamp.reach
      if(f<=0)continue
      const w=f*f*lamp.power
      r+=lamp.rgb[0]*w; g+=lamp.rgb[1]*w; b+=lamp.rgb[2]*w
    }
    return [r,g,b]
  }
}

// Where the lens is and which way it looks. The street is long, and half of it
// is always behind the ship: whatever has `passed` need not be drawn. A lens
// that has never been turned belongs to a test, which wants to see everything.
const lens={x:0,y:0,z:0,u:0,v:0,w:0}
function through({position:p,quaternion:{x,y,z,w}}) {
  const still=w===1
  lens.x=p.x; lens.y=p.y; lens.z=p.z
  lens.u=still?0:-2*(x*z+w*y); lens.v=still?0:-2*(y*z-w*x); lens.w=still?0:2*(x*x+y*y)-1
}
// Ten metres to spare keep the shadows of those who have just gone by.
export const passed=(x,y,z,size=0)=>(x-lens.x)*lens.u+(y-lens.y)*lens.v+(z-lens.z)*lens.w<-size-10
export const within=(x,z,reach)=>(x-lens.x)**2+(z-lens.z)**2<reach*reach

// A scene of people or machines keeps time only as well as anyone can see it:
// every frame near the lens, five times a second far off, and not at all once
// the haze has it. The pose stays a function of the time and the lens alone,
// so a paused photo from any place shows the same frame.
export function stage(ctx,{at:[x,y,z],near=260,far=470,shade=150,cast=[],act}) {
  const eye=new T.Vector3(), turn=new T.Quaternion()
  let last=NaN, seen=NaN, shown=true
  ctx.wakes.push((time,camera)=>{
    const p=camera.position, q=camera.quaternion, d=sqrt((p.x-x)**2+(p.y-y)**2+(p.z-z)**2)
    for(const {mesh} of cast)if(mesh) {
      // From further away nobody can see whose shadow lies on the pavement. And as
      // with the ships, whatever moves stays out of the wide map (shade.mjs), which
      // is there for the houses.
      mesh.castShadow=d<shade
      mesh.layers.disable(1)
    }
    if(d>far) {
      if(shown)for(const one of cast)one.hide()
      shown=false; last=NaN
      return
    }
    // A photo may move the lens while the clock stands still.
    const close=d<near, t=close?time:Math.floor(time*5)/5, from=close?d:Math.round(d/12)*12
    if(shown&&t===last&&from===seen&&(close?eye.equals(p)&&turn.equals(q):abs(turn.dot(q))>.9995))return
    shown=true; last=t; seen=from
    eye.copy(p); turn.copy(q)
    through(camera)
    act(t,from,camera)
    for(const one of cast)one.show?.()
  })
}

// Small helpers for motion that is a pure function of time.
export const clamp=x=>x<0?0:x>1?1:x
export const ease=(a,b,x)=>{ const u=clamp((x-a)/(b-a)); return u*u*(3-2*u) }
export const mix=(a,b,u)=>a+(b-a)*u
export const beat=(t,period,phase=0)=>{ const u=t/period+phase; return u-Math.floor(u) }
// A value that visits `keys` [[time,value],…] and rests at each one. With some
// `weight` it leans back before it leaves and swings a little past the end
// before it settles, as a heavy arm does.
export function visit(keys,t,weight=0) {
  if(t<=keys[0][0])return keys[0][1]
  let i=0
  while(i<keys.length-1&&keys[i+1][0]<=t)i++
  if(i===keys.length-1)return keys[i][1]
  const [a,from]=keys[i],[b,to]=keys[i+1], u=(t-a)/(b-a)
  const lean=u<.24?-.4*sin(u/.24*Math.PI)**2:u>.7?sin((u-.7)/.3*Math.PI)**2:0
  return from+(to-from)*(u*u*u*(u*(u*6-15)+10)+weight*lean)
}

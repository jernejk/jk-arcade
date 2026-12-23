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
import { tune } from './tune.mjs'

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
    // Four corners make two triangles, three make one.
    this.ids=new Uint32Array(Math.ceil(size*1.5))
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
  // The arrays go on as they are. Only a mesh that stays, with much room to spare,
  // takes copies that fit: the houses are poured into the city's own sheets a
  // moment later anyway.
  geometry(keep=true) {
    const g=new T.BufferGeometry(), cut=(array,used)=>keep&&used<array.length*.85?array.slice(0,used):array.subarray(0,used)
    const list=array=>new T.BufferAttribute(cut(array,this.n*3),3)
    g.setAttribute('position',list(this.xyz))
    g.setAttribute('normal',list(this.nor))
    g.setAttribute('color',list(this.rgb))
    if(this.tag)g.setAttribute('part',list(this.tag))
    g.setIndex(new T.BufferAttribute(cut(this.ids,this.k),1))
    return g
  }
}

export class Mason {
  // `size` is how many corners to make room for at first. `whole` keeps lit and
  // glowing faces in one mesh and notes for every corner which moving part it
  // belongs to, whether it glows and how it shines.
  constructor(size=2048,whole=false) {
    this.whole=whole
    this.lit=new Store(size,whole)
    this.lights=whole?this.lit:new Store(size,false)
    this.rooms=[]
    this.room=null
    this.part=0
    this.shine=0
    this.ink=null; this.rgb=null; this.bare=0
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

  // Room for a face in the store it belongs to. Most faces have the colour of the
  // one before.
  take(color,n,k) {
    if(color!==this.ink) { this.ink=color; this.rgb=tone(color); this.bare=typeof color==='string'?1:0 }
    const store=this.bare?this.lights:this.room?this.room.store:this.lit
    if((store.n+n)*3>store.xyz.length||store.k+k>store.ids.length)store.room(n,k)
    return store
  }
  // Which way a face looks, what colour it has and which part it belongs to, for
  // all its corners from number `i` to number `end`.
  finish(store,i,end,nx,ny,nz,shades) {
    const {nor,rgb,tag}=store, {c,s}=this, u=nx*c+nz*s, w=nz*c-nx*s
    for(let j=i;j<end;j+=3) { nor[j]=u; nor[j+1]=ny; nor[j+2]=w }
    if(shades)for(let j=i,k=0;j<end;j+=3,k++) { const ink=tone(shades[k]); rgb[j]=ink[0]; rgb[j+1]=ink[1]; rgb[j+2]=ink[2] }
    else {
      const ink=this.rgb, r=ink[0], g=ink[1], b=ink[2]
      for(let j=i;j<end;j+=3) { rgb[j]=r; rgb[j+1]=g; rgb[j+2]=b }
    }
    if(!tag)return
    const {part,bare,shine}=this
    for(let j=i;j<end;j+=3) { tag[j]=part; tag[j+1]=bare; tag[j+2]=shine }
  }

  // Corners run anticlockwise as seen from outside. `shades` gives each corner
  // its own colour, for light that runs out along a wall.
  quad(color,ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,shades=null) {
    const store=this.take(color,4,6), {xyz,ids,n,k}=store, i=n*3, {x,y,z,c,s}=this
    xyz[i]=x+ax*c+az*s; xyz[i+1]=y+ay; xyz[i+2]=z-ax*s+az*c
    xyz[i+3]=x+bx*c+bz*s; xyz[i+4]=y+by; xyz[i+5]=z-bx*s+bz*c
    xyz[i+6]=x+cx*c+cz*s; xyz[i+7]=y+cy; xyz[i+8]=z-cx*s+cz*c
    xyz[i+9]=x+dx*c+dz*s; xyz[i+10]=y+dy; xyz[i+11]=z-dx*s+dz*c
    ids[k]=n; ids[k+1]=n+1; ids[k+2]=n+2; ids[k+3]=n; ids[k+4]=n+2; ids[k+5]=n+3
    store.n=n+4; store.k=k+6
    const ux=bx-ax,uy=by-ay,uz=bz-az, vx=cx-ax,vy=cy-ay,vz=cz-az
    const nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx, l=1/(sqrt(nx*nx+ny*ny+nz*nz)||1)
    this.finish(store,i,i+12,nx*l,ny*l,nz*l,shades)
  }
  tri(color,ax,ay,az,bx,by,bz,cx,cy,cz,shades=null) {
    const store=this.take(color,3,3), {xyz,ids,n,k}=store, i=n*3, {x,y,z,c,s}=this
    xyz[i]=x+ax*c+az*s; xyz[i+1]=y+ay; xyz[i+2]=z-ax*s+az*c
    xyz[i+3]=x+bx*c+bz*s; xyz[i+4]=y+by; xyz[i+5]=z-bx*s+bz*c
    xyz[i+6]=x+cx*c+cz*s; xyz[i+7]=y+cy; xyz[i+8]=z-cx*s+cz*c
    ids[k]=n; ids[k+1]=n+1; ids[k+2]=n+2
    store.n=n+3; store.k=k+3
    const ux=bx-ax,uy=by-ay,uz=bz-az, vx=cx-ax,vy=cy-ay,vz=cz-az
    const nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx, l=1/(sqrt(nx*nx+ny*ny+nz*nz)||1)
    this.finish(store,i,i+9,nx*l,ny*l,nz*l,shades)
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
      // Seven numbers for each lamp: where it hangs, its light and its reach squared.
      const list=new Float64Array(lamps.flatMap(({at,rgb,reach})=>[...at,...rgb,reach*reach]))
      out.room(n,k)
      for(let i=0;i<n*3;i+=3) {
        const px=xyz[i],py=xyz[i+1],pz=xyz[i+2], nx=nor[i],ny=nor[i+1],nz=nor[i+2]
        let r=shade[0],g=shade[1],b=shade[2]
        for(let j=0;j<list.length;j+=7) {
          const x=list[j]-px,y=list[j+1]-py,z=list[j+2]-pz,d2=x*x+y*y+z*z,reach=list[j+6]
          if(d2>=reach)continue
          const fade=1-d2/reach, facing=(x*nx+y*ny+z*nz)/(sqrt(d2)||1)
          const f=fade*fade*max(.12,facing*.72+.28)
          r+=list[j+3]*f; g+=list[j+4]*f; b+=list[j+5]*f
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
  function sheet(surface,facing,keep) {
    if(surface instanceof Store)return surface.k?surface.geometry(keep):null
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
      const g=sheet(surface,material===lit,dynamic)
      if(g)node.add(new T.Mesh(bounded(g,dynamic),material))
    }
    group.add(node)
    return node
  }
}
// The sphere around a shape, without a function call for every corner. The city's
// own sheets only ask a house where it stands, so the corners of its box will do.
function bounded(g,close) {
  const p=g.attributes.position.array
  let west=Infinity,east=-Infinity,low=Infinity,high=-Infinity,north=Infinity,south=-Infinity
  for(let i=0;i<p.length;i+=3) {
    const x=p[i],y=p[i+1],z=p[i+2]
    if(x<west)west=x; if(x>east)east=x; if(y<low)low=y; if(y>high)high=y; if(z<north)north=z; if(z>south)south=z
  }
  const x=(west+east)/2,y=(low+high)/2,z=(north+south)/2
  let far=close?0:(east-x)**2+(high-y)**2+(south-z)**2
  if(close)for(let i=0;i<p.length;i+=3) { const d=(p[i]-x)**2+(p[i+1]-y)**2+(p[i+2]-z)**2; if(d>far)far=d }
  g.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),sqrt(far))
  return g
}

// Pools of light on the ground: how much red, green and blue every lamp together
// throws on a point. Multiply it by the colour of the stone. Ask for the ground row
// by row, as it is laid: only the lamps beside the row are worked out for it.
export function pools(lamps,shade) {
  const base=tone(shade), list=lamps.map(([x,z,color,power,reach])=>({x,z,rgb:tone(color),power,reach:reach*reach}))
  let row=NaN, near
  return (x,z)=>{
    if(z!==row) { row=z; near=list.filter(lamp=>(lamp.z-z)**2<lamp.reach) }
    let [r,g,b]=base
    for(const lamp of near) {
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
const lens={x:0,y:0,z:0,u:0,v:0,w:0,spare:10}
const steps=(v,n)=>Math.round(v*n)/n
function through({position:p,quaternion:{x,y,z,w}},rough) {
  const still=w===1
  lens.x=p.x; lens.y=p.y; lens.z=p.z
  lens.u=still?0:-2*(x*z+w*y); lens.v=still?0:-2*(y*z-w*x); lens.w=still?0:2*(x*x+y*y)-1
  // Ten metres to spare keep the shadows of those who have just gone by.
  lens.spare=10
  if(!rough)return
  // A far scene is seen by a lens that moves in steps of 12 metres and 7 degrees. It
  // stands up to ten metres beside the real one and turns a little away from it, so
  // it needs more to spare: nobody the real one sees may be missing.
  lens.x=steps(p.x,1/12); lens.y=steps(p.y,1/12); lens.z=steps(p.z,1/12)
  lens.u=steps(lens.u,8); lens.v=steps(lens.v,8); lens.w=steps(lens.w,8)
  lens.spare=120
}
export const passed=(x,y,z,size=0)=>(x-lens.x)*lens.u+(y-lens.y)*lens.v+(z-lens.z)*lens.w<-size-lens.spare
export const within=(x,z,reach)=>(x-lens.x)**2+(z-lens.z)**2<reach*reach

// A scene of people or machines keeps time only as well as anyone can see it:
// every frame near the lens, five times a second far off, and not at all once
// the haze has it. What it shows is a function of the time, the lens and how many
// people this device can carry, and of nothing that came before: a photo from any
// place shows the same frame. `act` gets the time, the distance and the lens.
// `steady` is for whoever is carried, and for what carries them: a passenger whose
// clock stands still for a fifth of a second falls behind the deck.
const ask=new Float64Array(10)
export function stage(ctx,{at:[x,y,z],near=260,far=470,shade=150,steady=false,cast=[],act}) {
  const seen=new Float64Array(10)
  let shown=true
  seen.fill(NaN)
  ctx.wakes.push((time,camera)=>{
    const p=camera.position, d=sqrt((p.x-x)**2+(p.y-y)**2+(p.z-z)**2)
    for(const {mesh} of cast)if(mesh) {
      // From further away nobody can see whose shadow lies on the pavement. And as
      // with the ships, whatever moves stays out of the wide map (shade.mjs), which
      // is there for the houses.
      mesh.castShadow=d<shade
      mesh.layers.disable(1)
    }
    if(d>far) {
      if(shown)for(const one of cast)one.hide()
      shown=false
      return
    }
    // Far off, the clock and the lens move in steps.
    const close=d<near, t=close||steady?time:Math.floor(time*5)/5, from=close?d:Math.round(d/12)*12
    through(camera,!close)
    ask[0]=t; ask[1]=from; ask[2]=tune.crowd; ask[3]=lens.x; ask[4]=lens.y; ask[5]=lens.z; ask[6]=lens.u; ask[7]=lens.v; ask[8]=lens.w; ask[9]=lens.spare
    let same=shown
    for(let i=0;same&&i<10;i++)same=ask[i]===seen[i]
    if(same)return
    shown=true
    seen.set(ask)
    act(t,from,lens)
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

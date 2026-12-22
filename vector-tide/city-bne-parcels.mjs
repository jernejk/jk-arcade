// Cuts what stands still into squares, so that a frame draws the part of town it sees.
//
// world.mjs pours every part of a circuit into sheets, one for each square of 370 m,
// and goes by the middle of the part. On Riverlight a part is a whole riverbank with
// everybody's furniture on it: it would drag its sheet halfway across town, and a lens
// or a shadow that touches one end of it would have to draw the other end as well.
//   parcels(place)  cuts every part along those squares before it is poured
//   quarters(group) afterwards divides the poured sheets once more, at no cost in memory:
//                   the pieces share the corners of their sheet and only list their own faces
import * as T from './three.mjs'

const square=370, across=32, half=across/2
const { floor, cos, sin, min, max, hypot }=Math

// The `place` of a circuit goes in, and the same `place` comes out.
export function parcels(place) {
  return (section,x,y,z,yaw=0,dynamic=false)=>{
    const node=place(section,x,y,z,yaw,dynamic)
    if(!dynamic)for(const mesh of [...node.children])if(mesh.isMesh)cut(node,mesh,yaw)
    return node
  }
}

function cut(node,mesh,yaw) {
  const {position,normal,color}=mesh.geometry.attributes, xyz=position.array, ids=mesh.geometry.index.array
  const {x,z}=node.position, c=cos(yaw)/square/2, s=sin(yaw)/square/2, e=x/square+half, f=z/square+half
  // Every face has corners of its own, four or three of them, and the first and the
  // third stand across from each other.
  const own=new Uint16Array(ids.length), corners=new Uint32Array(across*across), marks=new Uint32Array(across*across), used=[]
  for(let k=0;k<ids.length;) {
    const four=k+3<ids.length&&ids[k+3]===ids[k], a=ids[k]*3, b=ids[k+2]*3, u=xyz[a]+xyz[b], w=xyz[a+2]+xyz[b+2]
    const at=floor(e+u*c+w*s)*across+floor(f+w*c-u*s), n=four?6:3
    if(!marks[at])used.push(at)
    own[k]=at
    marks[at]+=n
    corners[at]+=four?4:3
    k+=n
  }
  if(used.length<2)return
  const parts=new Map(used.map(at=>[at,{n:0,k:0,xyz:new Float32Array(corners[at]*3),rgb:new Float32Array(corners[at]*3),nor:normal&&new Float32Array(corners[at]*3),ids:new Uint32Array(marks[at])}]))
  const from=color.array, facing=normal?.array
  for(let k=0;k<ids.length;) {
    const four=k+3<ids.length&&ids[k+3]===ids[k], part=parts.get(own[k]), first=ids[k]*3, end=first+(four?12:9), {n}=part
    for(let i=first,j=n*3;i<end;i++,j++) { part.xyz[j]=xyz[i]; part.rgb[j]=from[i]; if(facing)part.nor[j]=facing[i] }
    for(let i=0;i<(four?6:3);i++)part.ids[part.k++]=ids[k+i]-ids[k]+n
    part.n+=four?4:3
    k+=four?6:3
  }
  mesh.removeFromParent()
  mesh.geometry.dispose()
  for(const [at,{xyz,rgb,nor,ids}] of parts) {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(xyz,3))
    if(nor)g.setAttribute('normal',new T.BufferAttribute(nor,3))
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    g.setIndex(new T.BufferAttribute(ids,1))
    // Only its middle is ever asked for: the middle of its square, seen from the node.
    const u=(floor(at/across)+.5-half)*square-x, w=(at%across+.5-half)*square-z
    g.boundingSphere=new T.Sphere(new T.Vector3(u*cos(yaw)-w*sin(yaw),0,u*sin(yaw)+w*cos(yaw)),square)
    node.add(new T.Mesh(g,mesh.material))
  }
}

// Call it once, when the sheets are poured and dressed and before the first of them is
// drawn. Glowing faces are set into walls that throw the same shadow already, so their
// sheets stay whole and out of the shadow maps.
export function quarters(group,worth=4000,side=square/2) {
  for(const sheet of [...group.children]) {
    const {material:m,geometry:g}=sheet
    if(!sheet.isMesh||sheet.isInstancedMesh||sheet.userData.dynamic||m.transparent||!m.vertexColors||!g.index)continue
    if(m.isMeshBasicMaterial) { sheet.castShadow=false; continue }
    const ids=g.index.array, xyz=g.attributes.position.array, own=new Uint16Array(ids.length/3), marks=new Map()
    const spot=(k,i)=>floor((xyz[ids[k]*3+i]+xyz[ids[k+1]*3+i]+xyz[ids[k+2]*3+i])/3/side)+half*2
    for(let k=0;k<ids.length;k+=3) { const at=own[k/3]=spot(k,0)*across*2+spot(k,2); marks.set(at,(marks.get(at)??0)+3) }
    // A piece is one more draw. Quarters with little in them stay together in one.
    let rest=0
    for(const [at,n] of [...marks])if(n<worth*3) { rest+=n; marks.delete(at) }
    if(!marks.size||marks.size===1&&!rest)continue
    for(let i=0;i<own.length;i++)if(!marks.has(own[i]))own[i]=0
    if(rest)marks.set(0,rest)
    const parts=new Map([...marks].map(([at,n])=>[at,{k:0,ids:new ids.constructor(n),low:[Infinity,Infinity,Infinity],high:[-Infinity,-Infinity,-Infinity]}]))
    for(let k=0;k<ids.length;k++) {
      const part=parts.get(own[floor(k/3)]), v=ids[k]
      part.ids[part.k++]=v
      for(let i=0;i<3;i++) { const n=xyz[v*3+i]; part.low[i]=min(part.low[i],n); part.high[i]=max(part.high[i],n) }
    }
    for(const {ids,low,high} of parts.values()) {
      const piece=new T.BufferGeometry()
      for(const name in g.attributes)piece.setAttribute(name,g.attributes[name])
      piece.setIndex(new T.BufferAttribute(ids,1))
      piece.boundingSphere=new T.Sphere(new T.Vector3(...low.map((n,i)=>(n+high[i])/2)),hypot(...low.map((n,i)=>(high[i]-n)/2)))
      const mesh=new T.Mesh(piece,m)
      mesh.layers.mask=sheet.layers.mask
      mesh.castShadow=sheet.castShadow
      mesh.customDepthMaterial=sheet.customDepthMaterial
      group.add(mesh)
    }
    sheet.removeFromParent()
  }
}

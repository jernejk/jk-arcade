import {Box3,Vector3,Ray,Triangle} from '../vector-tide/three.mjs'

// A mesh is not necessarily a single object. The inlays, petals and figures
// in a Section may have no common vertices. First split them into shells,
// then link shells only where their actual surfaces meet.
const tolerance=.0002
function root(a){
 if(!a.leader)return a
 return a.leader=root(a.leader)
}
function join(a,b){
 const left=root(a),right=root(b)
 if(left!==right)left.leader=right
}

function shells(mesh,site){
 const {index,attributes:{position}}=mesh.geometry
 const vertices=new Map(),faces=[],parts=new Map()
 for(let j=0;j<(index?.count??position.count);j+=3){
  const face=[]
  for(let k=j;k<j+3;k++){
   const p=new Vector3().fromBufferAttribute(position,index?index.getX(k):k)
   const key=p.toArray().map(n=>Math.round(n*1e5)).join('/')
   if(vertices.has(key))join(face,vertices.get(key))
   else vertices.set(key,face)
   face.push(p.applyMatrix4(mesh.matrixWorld))
  }
  face.bounds=new Box3().setFromPoints(face).expandByScalar(tolerance)
  faces.push(face)
 }
 for(const face of faces){
  const id=root(face)
  if(!parts.has(id))parts.set(id,{site,mesh,faces:[],bounds:new Box3()})
  const part=parts.get(id)
  part.faces.push(face)
  part.bounds.union(face.bounds)
 }
 return parts.values()
}

function contactTest(){
 const ray=new Ray(),hit=new Vector3(),tri=new Triangle()
 function through(a,b){
  tri.set(...b)
  for(let i=0;i<3;i++){
   tri.closestPointToPoint(a[i],hit)
   if(hit.distanceToSquared(a[i])<tolerance*tolerance)return true
   ray.origin.copy(a[i])
   ray.direction.subVectors(a[(i+1)%3],a[i])
   const length=ray.direction.length()
   if(length<tolerance)continue
   ray.direction.divideScalar(length)
   if(ray.intersectTriangle(...b,false,hit)&&hit.distanceTo(a[i])<length+tolerance)return true
  }
  return false
 }
 return (a,b)=>{
  for(const m of a.faces){
   if(!m.bounds.intersectsBox(b.bounds))continue
   for(const n of b.faces){
    if(m.bounds.intersectsBox(n.bounds)&&(through(m,n)||through(n,m)))return true
   }
  }
  return false
 }
}

function independent(a,b){
 if(a===b||!a.name||!b.name)return false
 // The two pylons share a girder, cable ends meet their stations, and the
 // rock strata meet below the surface. Other building sites stay separate.
 if(a.name===b.name&&['Bridge pylon','Postal landing','Ice seam'].includes(a.name))return false
 return a.name!=='Central caldera'&&b.name!=='Central caldera'
}

export function supports(group){
 const parts=[],ground={},cross=contactTest(),collisions=[]
 const surface=group.children.find(c=>c.geometry?.type==='PlaneGeometry')
 const planet=group.getObjectByName('Earth and atmosphere')
 for(const site of group.children)site.traverse(m=>{
  if(!m.isMesh||m.parent===planet)return
  for(const part of shells(m,site)){
   if(part.bounds.min.y<=surface.position.y)join(part,ground)
   parts.push(part)
  }
 })
 // Sweep along x to avoid testing every triangle against every other one.
 parts.sort((a,b)=>a.bounds.min.x-b.bounds.min.x)
 for(let i=0;i<parts.length;i++){
  const a=parts[i]
  if(a.site===surface)continue
  for(let j=i+1;j<parts.length;j++){
   const b=parts[j]
   if(b.bounds.min.x>a.bounds.max.x)break
   if(!a.bounds.intersectsBox(b.bounds))continue
   const separate=independent(a.site,b.site)
   if(!separate&&root(a)===root(b))continue
   if(!cross(a,b))continue
   if(separate)collisions.push([a.site.name,b.site.name])
   join(a,b)
  }
 }
 const loose=new Set()
 for(const part of parts){
  if(root(part)!==root(ground))loose.add(root(part))
 }
 return {count:parts.length,collisions,loose:[...loose].map(p=>[
  p.site.name,p.mesh.name||p.mesh.geometry.type,p.bounds.getCenter(new Vector3()).toArray().map(Math.round)
 ])}
}

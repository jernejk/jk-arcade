// Small pieces shared by the riverfront, transit and late-night kitchens.
import {InstancedMesh, MeshBasicMaterial, DynamicDrawUsage, Object3D, Sphere, Vector3} from './three.mjs'
import {TAU} from './city-geometry.mjs'

export const ink=0x131535, steel=0x383c66, brass=0xc47439
export const gold='#ffbd54', flame='#ff5539', ice='#72eeff', pearl='#fff1cf', rose='#ff6688'
export const {sin,cos}=Math

// Light panels on the front and back of the section. The small offset belongs
// to the caller, since a window can be either inset or proud of the surface.
export function panel(b,c,x,y,z,w,h,s=1) {
  const l=x-s*w/2,r=x+s*w/2
  b.face(c,[l,y-h/2,z],[r,y-h/2,z],[r,y+h/2,z],[l,y+h/2,z])
}

// Tube down Z. Diameters and bellies vary along the axis.
export function barrel(b,tint,x,y,profile,n=10) {
  const p=([z,w,h],j)=>[x+w*sin(j*TAU/n),y+h*cos(j*TAU/n),z]
  for(let k=0;k<profile.length-1;k++){
    for(let j=0;j<n;j++){
      const a=profile[k],d=profile[k+1]
      const c=typeof tint==='function'?tint(j,k):tint
      b.face(c,p(a,j),p(d,j),p(d,j+1),p(a,j+1))
    }
  }
}

// A single frustum-culled draw for a set of like-coloured luminous parts.
// All instance transforms are written from a shared scratch pose.
export function cast(parent,b,count,center,radius) {
  const g=new Object3D(),mat=new MeshBasicMaterial({vertexColors:true})
  b.lights.mesh(g,mat)
  const mesh=new InstancedMesh(g.children[0].geometry,mat,count)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.boundingSphere=new Sphere(new Vector3(...center),radius)
  parent.add(mesh)
  const pose=new Object3D()
  return (i,x,y,z,yaw=0,pitch=0,roll=0,s=1,h=s,d=s)=>{
    pose.position.set(x,y,z)
    pose.rotation.set(pitch,yaw,roll,'YXZ')
    pose.scale.set(s,h,d)
    pose.updateMatrix()
    mesh.setMatrixAt(i,pose.matrix)
    if(i===count-1)mesh.instanceMatrix.needsUpdate=true
  }
}

// A row of folded paper lights and tassels on a sagging festival cord.
export function festoon(b,x,y,z,dx,dz,n,drop=3,size=1) {
  let prev
  for(let i=0;i<=n;i++){
    const t=i/n, u=x+t*dx,v=y-drop*4*t*(1-t),w=z+t*dz
    if(prev)b.beam(ink,prev,[u,v,w],.14)
    if(i>0&&i<n) {
      b.drum(i%4?flame:'#ffd26e',u,v-2.9*size,w,1.25*size,1.25*size,2.8*size,7)
      b.block(gold,u,v-1.56*size,w,2.6*size,.22*size,2.6*size)
      b.drum(gold,u,v-3.26*size,w,.79*size,.79*size,.36*size,6)
      b.block(rose,u,v-4*size,w,.35*size,1.42*size,.35*size)
    }
    prev=[u,v,w]
  }
}

export function tree(b,x,y,z,h) {
  b.beam(0x593651,[x,y,z],[x,y+.8*h,z],h*.097)
  b.drum(0x165266,x,y+.41*h,z,h*.17,h*.42,.3*h,6)
  b.drum(0x14958e,x,y+.71*h,z,h*.42,.06*h,.29*h,6)
  b.drum(0x176663,x+h*.32,y+.53*h,z,.2*h,.09*h,.28*h,5)
}

// Chunky hand-drawn strokes. Numbers describe pen paths on an 8 × 8 grid.
const strokes={
  火:['12 23','40 44 35 17 08','44 55 67 88','82 64'],
  山:['40 48','12 17 77 72'],
  城:['20 26','03 33','07 36','38 42 82','45 55 57 47','60 65 78 86','71 81','84 68'],
  李:['03 83','40 44','42 04','42 84','25 65 46 48 38','06 86'],
  子:['11 71 43 47 38','04 84'],
  坝:['20 26','03 33','07 36','45 41 81 85','63 66 48','66 88'],
  洪:['00 11','03 14','07 25','22 82','40 45','70 75','25 85','46 28','66 88'],
  崖:['40 42','10 12 72 70','08 14 13 83','34 74','53 55','25 85','36 76','56 58','28 88'],
  洞:['00 11','03 14','07 25','38 31 81 88 78','43 73','45 47 67 65 45']
}
export function glyph(b,c,name,x,y,z,w) {
  const p=([a,h])=>[x+(a-4)*w/8,y+(4-h)*w/8,z]
  for(const path of strokes[name]){
    const points=path.split(' ').map(p)
    for(let i=1;i<points.length;i++)b.beam(c,points[i-1],points[i],w*.089)
  }
}

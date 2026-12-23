// Where the road is, without allocating anything: effects ask this many times a
// frame. It reads the two metre samples of the course, reversed ones included.
import { Vector3 } from './three.mjs'
import { wrap } from './tracks.mjs'

export const frame=()=>({p:new Vector3(),right:new Vector3(),up:new Vector3(),dir:new Vector3()})

export function follow(road) {
  const {positions,banks,step,count}=road
  // The point `s` metres along, `x` to the right and `h` above the deck.
  return (out,s,x=0,h=0)=>{
    const k=wrap(s/step,count),i=Math.floor(k)%count,j=(i+1)%count,f=k-Math.floor(k)
    const {p,right,up,dir}=out
    dir.subVectors(positions[j],positions[i]).normalize()
    right.set(-dir.z,0,dir.x).normalize().applyAxisAngle(dir,banks[i]+(banks[j]-banks[i])*f)
    up.crossVectors(right,dir)
    p.lerpVectors(positions[i],positions[j],f).addScaledVector(right,x).addScaledVector(up,h)
    return out
  }
}
// A repeatable number between 0 and 1 for a whole number.
export function hash(n) {
  n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39)
  return ((n^n>>>15)>>>0)/4294967296
}
export const smooth=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)}

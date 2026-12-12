import * as T from './three.mjs'

// Sample the vessel's path back in time. A crest stays at the spot where
// the bow made it as the hull turns away. No history buffer, so the first
// frame, camera cuts and the still pose all have complete wakes.
export function wakes(parent, camera, count, sample, small=false) {
  const n=18, strips=3
  const vertices=4*count*strips*(n+1)
  const position=new T.BufferAttribute(new Float32Array(vertices*3),3)
  const color=new T.BufferAttribute(new Float32Array(vertices*4),4)
  position.setUsage(T.DynamicDrawUsage)
  color.setUsage(T.DynamicDrawUsage)
  const geo=new T.BufferGeometry(),index=[]
  for(let base=0;base<vertices;base+=2*(n+1))for(let j=0;j<n;j++){
    const v=base+2*j
    index.push(v,v+2,v+1,v+1,v+2,v+3)
  }
  geo.setIndex(index)
  geo.setAttribute('position',position);geo.setAttribute('color',color)
  const material=new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true
  })
  const mesh=new T.Mesh(geo,material)
  mesh.name='Bow waves'
  mesh.userData.dynamic=true
  mesh.frustumCulled=false
  parent.add(mesh)
  const {sin,cos}=Math
  const pose={x:0,z:0,dx:0,dz:0}
  const scale=small?.46:1
  let previous=-1
  return t=>{
    let close=!camera||t===0
    for(let i=0;!close&&i<count;i++){
      sample(t,i,pose)
      const x=camera.position.x-pose.x,z=camera.position.z-pose.z
      close=x*x+z*z<105000
    }
    mesh.visible=close
    if(!close||previous===t)return
    previous=t
    let start=0
    for(let i=0;i<count;i++){
      sample(t,i,pose)
      const speed=Math.hypot(pose.dx,pose.dz)
      const power=Math.min(1,speed/(small?8:11))
      const direction=pose.dx<0?-1:1
      for(let j=0;j<=n;j++){
        const u=j/n
        const age=u*(small?1.12:2.46)
        sample(t-age,i,pose)
        const mag=Math.max(.001,Math.hypot(pose.dx,pose.dz))
        const fx=pose.dx/mag,fz=pose.dz/mag
        // A double-ended ferry changes direction at the jetty.
        const tail=small?-3-u*3:14-22*u
        const strength=(small||pose.dz!==0||pose.dx*direction>=0?1:0)*power*(1-u*u)
        const x=pose.x+fx*tail,z=pose.z+fz*tail
        for(let side=0;side<2;side++){
          const sign=2*side-1
          const phase=i*4+side*3+u*23-t*5.8
          const wake=(small?1.16:4.65)+power*scale*(Math.sqrt(u)*6.6+u*4.4)
          for(let band=0;band<strips;band++){
            const v=start+((side*strips+band)*(n+1)+j)*2
            const crest=Math.max(0,.48+.43*sin(phase+band*2.8)+.3*cos(phase*1.43))
            const radius=wake+scale*(band*1.64+.43*sin(phase*.66+band))
            const width=scale*(band===0?1.51:band===1?.85:.4)*(.3+crest)
            const alpha=strength*(band===0?.6:crest*.91)
            const y=.13+scale*(.07*band+.24*crest*strength)
            for(let edge=0;edge<2;edge++){
              const a=(radius+edge*width)*sign
              position.setXYZ(v+edge,x-fz*a,y+edge*.07,z+fx*a)
              color.setXYZW(v+edge,band===1?.9:.21,.89,1,edge?alpha*.18:alpha)
            }
          }
        }
      }
      start+=4*strips*(n+1)
    }
    position.needsUpdate=color.needsUpdate=true
  }
}

import * as T from './three.mjs'

// A water reflection is a soft silhouette. Keep walls, hulls and broad facets,
// leave out street furniture, coplanar trim, roofs and entire crowds. The
// fixed triangle budget also applies when someone adds a denser district.
export const facetLimit=12288
export function silhouettes(group,course) {
  // Baked shore lighting can put a channel outside [0, 1]. Saturate the
  // byte instead of wrapping bright highlights back to near black.
  const positions=new Float32Array(facetLimit*9), colors=new Uint8ClampedArray(facetLimit*9)
  let cursor=0
  function vertex(x,y,z,r,g,b) {
    positions[cursor]=x; colors[cursor++]=r
    positions[cursor]=y; colors[cursor++]=g
    positions[cursor]=z; colors[cursor++]=b
  }
  // The road's underside is distinctive from the water. A single ribbon
  // follows the real banking instead of drawing rails and lights again.
  const segments=Math.min(440,Math.ceil(course.length/11))
  const edge=(frame,s)=>frame.p.clone().addScaledVector(frame.right,13.4*s).addScaledVector(frame.up,-2.22)
  const deck=p=>vertex(p.x,p.y,p.z,9,12,28)
  let l,r
  for(let i=0;i<=segments;i++){
    const frame=course.at(i*course.length/segments)
    const a=edge(frame,-1),b=edge(frame,1)
    if(i){deck(l);deck(r);deck(a);deck(a);deck(r);deck(b)}
    l=a;r=b
  }
  // batch() has already baked all these vertices into world coordinates.
  // Rank by projected vertical area in logarithmic bins, without sorting
  // hundreds of thousands of JS objects each time the course changes.
  const bins=new Uint32Array(32),batches=[]
  for(const mesh of group.children){
    if(!mesh.isMesh||mesh.userData.dynamic||mesh.isInstancedMesh||mesh.material.transparent)continue
    const geo=mesh.geometry
    if(!geo.index||!geo.attributes.color||!mesh.matrixWorld.equals(identity))continue
    const a=geo.attributes.position.array,idx=geo.index.array
    const ranks=new Uint8Array(idx.length/3)
    for(let j=0;j<idx.length;j+=3){
      const u=idx[j]*3,v=idx[j+1]*3,w=idx[j+2]*3
      const top=Math.max(a[u+1],a[v+1],a[w+1])
      const low=Math.min(a[u+1],a[v+1],a[w+1])
      if(top<.38||low>185||top-low<.32&&low>2)continue
      const x=a[v]-a[u], y=a[v+1]-a[u+1], z=a[v+2]-a[u+2]
      const X=a[w]-a[u], Y=a[w+1]-a[u+1], Z=a[w+2]-a[u+2]
      const nx=y*Z-z*Y,nz=x*Y-y*X
      // Preserve thin arch webs and coloured suspension cables.
      const bridge=course.id==='maribor'||course.id==='tokyo'
      const span=bridge&&Math.abs(a[u])<25&&a[u+2]<-25&&a[u+2]>-225
      const score=(nx*nx+nz*nz)*(span?2800:low<2?14:low<25?2:1)
      if(score<10)continue
      const rank=score>1e9?31:32-Math.clz32(score)
      bins[rank]++;ranks[j/3]=rank
    }
    batches.push({a,idx,ranks,c:geo.attributes.color.array})
  }
  let min=31,remaining=facetLimit-cursor/9
  while(min>1&&bins[min]<remaining)remaining-=bins[min--]
  for(const {a,idx,ranks,c} of batches){
    for(let i=0;i<ranks.length;i++){
      const rank=ranks[i]
      if(rank<min||rank===min&&remaining--<=0)continue
      for(let j=3*i;j<3*i+3;j++){
        const p=idx[j]*3
        vertex(a[p],a[p+1],a[p+2],255*c[p],255*c[p+1],255*c[p+2])
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(positions.subarray(0,cursor),3))
  geo.setAttribute('color',new T.BufferAttribute(new Uint8Array(colors.buffer,0,cursor),3,true))
  return geo
}
const identity=new T.Matrix4()

export function mirror(renderer,group,course) {
  const scene=new T.Scene()
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,
    vertexShader:`
      varying vec3 tint;
      varying float height;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        height=p.y;
        p.y=-p.y;
        vec4 view=viewMatrix*p;
        tint=color*(1.0-smoothstep(160.,740.,-view.z)*.65);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float height;
      void main(){
        if(height<0.)discard;
        gl_FragColor=vec4(tint,1.);
      }`
  })
  const geometry=silhouettes(group,course)
  const bank=new T.Mesh(geometry,material)
  bank.frustumCulled=false
  scene.add(bank)
  const lights=group.userData.bridgeLights
  let lamps
  if(lights){
    // This small picture needs a shader of its own. A material that both shared would
    // change it twice a frame. And drawn from the start, it is there in time.
    const glow=new T.Mesh(lights.geometry,lamps=lights.material.clone())
    glow.frustumCulled=false
    glow.matrixAutoUpdate=false
    glow.matrix.makeScale(1,-1,1).multiply(lights.matrixWorld)
    scene.add(glow)
  }
  const movers=[]
  group.traverse(o=>{
    if(!o.userData.waterMirror)return
    o.traverse(part=>{
      if(!part.isMesh||!part.geometry.attributes.color||part.material.transparent)return
      const instances=part.isInstancedMesh?part.count:1
      for(let i=0;i<instances;i++){
        const copy=new T.Mesh(part.geometry,material)
        copy.frustumCulled=false
        copy.matrixAutoUpdate=false
        movers.push({copy,part,i})
        scene.add(copy)
      }
    })
  })
  // One small unlit target, no scene lights, particles, MSAA or mip chain.
  const target=new T.WebGLRenderTarget(256,160,{generateMipmaps:false})
  const clear=new T.Color(),instance=new T.Matrix4()
  function render(camera){
    for(const {copy,part,i} of movers){
      part.updateWorldMatrix(true,false)
      copy.matrix.copy(part.matrixWorld)
      if(part.isInstancedMesh){
        part.getMatrixAt(i,instance)
        copy.matrix.multiply(instance)
      }
      copy.matrixWorldNeedsUpdate=true
      let parent=part
      while(parent&&parent.visible)parent=parent.parent
      copy.visible=!parent&&copy.matrix.elements[13]<35&&
        Math.abs(camera.position.x-copy.matrix.elements[12])<260&&Math.abs(camera.position.z-copy.matrix.elements[14])<260
    }
    const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
    renderer.getClearColor(clear)
    renderer.setRenderTarget(target)
    renderer.setClearColor(0,0)
    try {renderer.render(scene,camera)}
    finally {renderer.setRenderTarget(previous);renderer.setClearColor(clear,alpha)}
    return target.texture
  }
  return {render,dispose(){geometry.dispose();material.dispose();lamps?.dispose();target.dispose()}}
}

// Lettering for a whole circuit: any number of signs on one canvas, one draw.
//
//   const signs=signwriter(group)
//   signs.add({w:22,h:4,at:[x,y,z],yaw,                    // metres. A sign faces +Z until it is turned.
//     plate:'#3b0d1c',rim:'#ff4e9c',
//     lines:[{text:'MISO LUCKY',color:'#fff6be',halo:'#ff7807'},{text:'SUSHI',font:'mono',size:.3}]})
//   signs.add({w:41,h:12,at,frame:node,art:(pen,w,h)=>{}})  // or paint the whole sheet yourself
//   signs.finish()                                         // once, after the last sign
//
// Leave out `plate` and the letters stand free, cut out of nothing. `frame` is the
// building the sign hangs on. Signs with the same words and size, or the same `art`,
// share their patch of the canvas, so forty lamp-post banners cost no more than one.
import {BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, Vector3} from './three.mjs'
import {texture} from './world.mjs'
import {glow} from './tune.mjs'

const fonts={
  sans:'900 * Arial, sans-serif', serif:'bold * Georgia, serif', thin:'* Georgia, serif', mono:'bold * monospace',
  round:'900 * "Arial Rounded MT Bold", "Exo 2", Arial, sans-serif', wide:'italic 900 * "Exo 2", Arial, sans-serif'
}

// Tall patches first, side by side on shelves. The gap keeps a neighbour's
// colours out of the smaller copies of the picture that far signs use.
const gap=8
export function pack(patches,width) {
  let x=gap, y=gap, shelf=0
  for(const patch of [...patches].sort((a,b)=>b.h-a.h||b.w-a.w)) {
    if(x+patch.w+gap>width&&x>gap) { x=gap; y+=shelf+gap; shelf=0 }
    patch.x=x
    patch.y=y
    x+=patch.w+gap
    shelf=Math.max(shelf,patch.h)
  }
  return y+shelf+gap
}

// One line of lettering, shrunk to fit. A tube is a bent neon outline with a
// pale core. A halo is the light around solid letters.
//
// All type is set in one size and scaled: a browser measures and draws its letters
// afresh for every new size, and a street has two hundred.
const type=60
export function letter(p,text,x,y,size,{font='sans',color='#fff6be',halo,tube=false,width}={}) {
  const k=size/type, wide=width===undefined?undefined:width/k
  p.font=(fonts[font]??font).replace('*',type+'px')
  p.textAlign='center'
  p.textBaseline='middle'
  p.lineJoin='round'
  // The blur of a shadow is measured on the canvas, whatever the scale.
  p.shadowBlur=halo?size*.13:0
  p.shadowColor=halo??'#0000'
  p.translate(x,y)
  p.scale(k,k)
  if(tube) {
    p.strokeStyle=color
    p.lineWidth=type*.1
    p.strokeText(text,0,0,wide)
    p.shadowBlur=0
    p.strokeStyle='#fffdf4'
    p.lineWidth=type*.034
    p.strokeText(text,0,0,wide)
  } else {
    p.fillStyle=color
    p.fillText(text,0,0,wide)
  }
  p.scale(1/k,1/k)
  p.translate(-x,-y)
  p.shadowBlur=0
}

function paint(p,w,h,{plate,rim,lines=[],art}) {
  if(plate) { p.fillStyle=plate; p.fillRect(0,0,w,h) }
  if(art) { p.save(); art(p,w,h); p.restore() }
  // Lines share the height by size, with a little air between them. A line
  // that names its own middle (`x`, `y`, from 0 to 1) goes exactly there.
  const total=lines.reduce((sum,{size=.62/lines.length})=>sum+size,0)
  const air=(1-total)/(lines.length+1)
  let down=0
  for(const {text,size=.62/lines.length,x=.5,y,width=.92,...look} of lines) {
    down+=air+size/2
    // Capitals sit a little above the middle of their type.
    letter(p,text,w*x,h*((y??down)+size*.05),h*size,{width:w*width,...look})
    down+=size/2
  }
  if(rim) {
    const edge=Math.max(3,h*.035)
    p.strokeStyle=rim
    p.lineWidth=edge
    p.strokeRect(edge*1.4,edge*1.4,w-edge*2.8,h-edge*2.8)
  }
}

export function signwriter(parent,{name='Signs',sheet=2048}={}) {
  const patches=new Map(), panels=[]
  function add({w,h,at,yaw=0,pitch=0,frame,back=false,tone=1,px=26,key,...face}) {
    const id=key??face.art??JSON.stringify([w,h,face])
    if(!patches.has(id)) {
      const k=Math.min(px,Math.min(1024,sheet-2*gap)/w,420/h)
      patches.set(id,{w:Math.max(8,Math.round(w*k)),h:Math.max(8,Math.round(h*k)),face})
    }
    const matrix=frame?.isObject3D?frame.matrix:frame
    panels.push({w,h,at,yaw,pitch,matrix,tone,patch:patches.get(id)})
    // A second face for signs that hang across the pavement.
    if(back) {
      const d=typeof back==='number'?back:.12
      panels.push({w,h,at:[at[0]-d*Math.sin(yaw),at[1],at[2]-d*Math.cos(yaw)],yaw:yaw+Math.PI,pitch:-pitch,matrix,tone,patch:patches.get(id)})
    }
  }
  function finish() {
    if(!panels.length)return null
    const list=[...patches.values()]
    // Smaller lettering rather than one sign less if a circuit has too many.
    let height=pack(list,sheet)
    while(height>sheet) {
      if(list.every(patch=>patch.w<=4&&patch.h<=4))throw new Error(name+': '+list.length+' signs do not fit on one sheet')
      for(const patch of list) { patch.w=Math.max(4,Math.floor(patch.w*.8)); patch.h=Math.max(4,Math.floor(patch.h*.8)) }
      height=pack(list,sheet)
    }
    height=2**Math.ceil(Math.log2(height))
    const xyz=[], uv=[], tones=[], ids=[], p=new Vector3()
    for(const {w,h,at:[x,y,z],yaw,pitch,matrix,tone,patch} of panels) {
      const c=Math.cos(yaw), s=Math.sin(yaw), up=Math.cos(pitch), lean=Math.sin(pitch), first=xyz.length/3
      for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        p.set(x+i*w*.5*c+j*h*.5*lean*s,y+j*h*.5*up,z-i*w*.5*s+j*h*.5*lean*c)
        if(matrix)p.applyMatrix4(matrix)
        xyz.push(p.x,p.y,p.z)
        uv.push((patch.x+patch.w*(.5+.5*i))/sheet,1-(patch.y+patch.h*(.5-.5*j))/height)
        tones.push(tone,tone,tone)
      }
      ids.push(first,first+1,first+2,first,first+2,first+3)
    }
    const geometry=new BufferGeometry().setIndex(ids)
    geometry.setAttribute('position',new Float32BufferAttribute(xyz,3))
    geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
    geometry.setAttribute('color',new Float32BufferAttribute(tones,3))
    const material=new MeshBasicMaterial({vertexColors:true,alphaTest:.3})
    material.color=glow
    // Tests build cities without a page to draw on. They still get the panels.
    if(typeof document!=='undefined')material.map=texture(sheet,height,p=>{
      for(const {x,y,w,h,face} of list) {
        p.save()
        p.beginPath()
        p.rect(x,y,w,h)
        p.clip()
        p.translate(x,y)
        paint(p,w,h,face)
        p.restore()
      }
    })
    const mesh=new Mesh(geometry,material)
    mesh.name=name
    // Its own draw: the city's bright batch has no room for a picture.
    mesh.userData.dynamic=true
    parent.add(mesh)
    return mesh
  }
  return {add,finish}
}

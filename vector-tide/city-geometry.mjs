import * as THREE from './three.mjs'

export const TAU = Math.PI * 2
export const sides = [-1, 1]
export const angle = forward => Math.atan2(-forward.x, -forward.z)
export const choose = (random, options) => options[Math.floor(random() * options.length)]

// ── Coats ─────────────────────────────────────────────────────────────────
// What a lit face is made of, so that shine.mjs can give steel a mirror and cloth a
// soft edge. The coat rides in the colour itself: the last bits of each of its three
// numbers, far below what a screen can show, hold a mark and the coat. So it comes
// along wherever a colour is copied, merged, bound to bones or drawn many times, and
// no shape needs another attribute. A colour without the mark has no coat and looks
// exactly as before. Only the story's own figures carry one.
export const coatNames = ['', 'steel', 'iron', 'gold', 'bronze', 'lacquer', 'cloth', 'leather', 'skin', 'stone', 'crystal', 'brass']
const alias = { rubber:'leather', rubble:'stone', earth:'stone', glass:'crystal', gem:'crystal' }
export const coatId = name => {
  const id = coatNames.indexOf(alias[name] ?? name)
  if (id < 1) throw Error('No such coat: ' + name)
  return id
}
// A table from paint to coat, kept beside a figure's palette:
//   const dress = coats({ steel:[silver], lacquer:[red, blue], cloth:[ink] })
export function coats(spec) {
  const table = new Map()
  for (const [name, colors] of Object.entries(spec)) for (const c of [colors].flat()) table.set(c, coatId(name))
  return table
}
const bits = new Float32Array(1), word = new Uint32Array(bits.buffer)
function mark(value, low) {
  bits[0] = value > 2 ** -18 ? value : 2 ** -18
  word[0] = (word[0] & ~255) | low
  return bits[0]
}
// The mark: 165 in the last byte of red, 90 in blue, 9 in the upper half of green's.
export function coatRgb(rgb, id) {
  return id ? [mark(rgb[0], 165), mark(rgb[1], 144 | id), mark(rgb[2], 90)] : rgb
}
const low = value => (bits[0] = value, word[0] & 255)
export function coatOf(r, g, b) {
  return low(r) === 165 && low(b) === 90 && low(g) >> 4 === 9 ? low(g) & 15 : 0
}
// A colour that has been tinted keeps the coat of the one it came from.
export function keepCoat(array, i, from) {
  const id = coatOf(from[0], from[1], from[2])
  if (id) array.set(coatRgb([array[i], array[i + 1], array[i + 2]], id), i)
}

// Each section uses up to two batches. Numerical sRGB colours are lit by the
// scene. Hex strings mark lamps, glass highlights and other self-lit surfaces.
class Surfaces {
  positions = []
  colors = []
  indices = []
  palette = new Map()
  constructor(owner) { this.owner = owner }

  face(color, vertices) {
    const gradient = Array.isArray(color)
    const rgb = gradient ? this.blend(color) : this.coated(color)
    const i = this.positions.length / 3
    for (const [j, v] of vertices.entries()) {
      this.positions.push(v[0], v[1], v[2])
      const c = gradient ? rgb[j] : rgb
      this.colors.push(c[0], c[1], c[2])
    }
    this.indices.push(i, i+1, i+2)
    if (vertices.length === 4) this.indices.push(i, i+2, i+3)
  }

  rgb(color) {
    let rgb = this.palette.get(color)
    if (!rgb) {
      rgb = new THREE.Color(color).toArray()
      this.palette.set(color, rgb)
    }
    return rgb
  }

  // Self-lit colours never have a coat. A lit one has the coat that is set, or
  // the one its table names for this paint.
  coated(color) {
    const rgb = this.rgb(color), owner = this.owner
    if (typeof color === 'string' || !owner || !(owner.coat || owner.coats)) return rgb
    return this.wear(color, owner.coat ? coatId(owner.coat) : owner.coats.get(color) ?? 0)
  }

  wear(color, id) {
    if (!id) return this.rgb(color)
    const key = id + ':' + color
    let marked = this.palette.get(key)
    if (!marked) this.palette.set(key, marked = coatRgb(this.rgb(color), id))
    return marked
  }

  // A face shades between its corners' colours, but the shader reads one coat for each
  // triangle: the face wears the coat most of its corners name, on every corner.
  blend(colors) {
    const ids = colors.map(c => { const m = this.coated(c); return coatOf(m[0], m[1], m[2]) })
    let id = 0, most = 0
    for (const n of ids) if (n) { const k = ids.filter(m => m === n).length; if (k > most) { most = k; id = n } }
    return colors.map(c => this.wear(c, id))
  }

  mesh(group, material) {
    if (!this.indices.length) return
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    geometry.setIndex(this.indices)
    geometry.computeVertexNormals()
    group.add(new THREE.Mesh(geometry, material))
  }
}

export class Section {
  lit = new Surfaces(this)
  lights = new Surfaces()
  // `coats` is a table from paint to coat (see coats()). While `coat` names one,
  // every lit face drawn gets that one instead.
  coat = null
  constructor(coats = null) { this.coats = coats }
  // The same kind of Section with a table already in hand, for a file whose figures
  // all wear one palette:  const Section = Plain.dressed(coats({ steel:[silver] }))
  static dressed(coats) {
    return class extends this { constructor(own = coats) { super(own) } }
  }

  // An optional color per corner shades an existing face without extra geometry.
  // All samples must use the same lit/unlit convention as a solid color.
  face(color, ...vertices) {
    const batch = typeof (Array.isArray(color) ? color[0] : color) === 'string' ? this.lights : this.lit
    batch.face(color, vertices)
  }

  // Bottom and top vertices loop clockwise as seen from above.
  hull(color, a, b, cap = true) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      this.face(color, a[i], b[i], b[j], a[j])
    }
    if (cap) {
      this.face(color, ...b.slice().reverse())
      this.face(color, ...a)
    }
  }

  block(color, x,y,z, w,h,d) {
    const l=x-w/2, r=x+w/2, f=z+d/2, k=z-d/2
    const ring = v => [[l,v,k],[r,v,k],[r,v,f],[l,v,f]]
    this.hull(color, ring(y-h/2), ring(y+h/2))
  }

  beam(color, a, b, w, d=w) {
    const axis = new THREE.Vector3().subVectors(
      new THREE.Vector3(...b), new THREE.Vector3(...a)).normalize()
    const u = Math.abs(axis.z) > .99 ? new THREE.Vector3(0,1,0) : new THREE.Vector3(0,0,1)
    u.cross(axis).normalize().multiplyScalar(w/2)
    const v = new THREE.Vector3().crossVectors(u,axis).normalize().multiplyScalar(d/2)
    const ring = ([x,y,z]) => [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j]) =>
      [x+i*u.x+j*v.x, y+i*u.y+j*v.y, z+i*u.z+j*v.z])
    this.hull(color, ring(a), ring(b))
  }

  // Height is measured from the base y. A zero top radius makes a spire.
  drum(color, x,y,z, radius, top, height, n=8, yaw=0) {
    const ring = (i,r,v) => {
      const a = i*TAU/n + yaw
      return [x+r*Math.cos(a), v, z+r*Math.sin(a)]
    }
    let a = ring(0,radius,y)
    let b = ring(0,top,y+height)
    for (let i=1; i<=n; i++) {
      const c = ring(i,radius,y), d = ring(i,top,y+height)
      if (top) {
        this.face(color, a,b,d,c)
        this.face(color, [x,y+height,z], d,b)
      } else {
        this.face(color, a,b,c)
      }
      this.face(color, [x,y,z], a,c)
      a=c
      b=d
    }
  }
}

export function district({course,group,random}) {
  const surface = new THREE.MeshLambertMaterial({vertexColors:true})
  const bright = new THREE.MeshBasicMaterial({vertexColors:true})
  const road = Array.from({length:Math.ceil(course.length/4)}, (_,i) => course.at(i*4))
  const sites = []

  // Keep civic buildings, lamps and treetops clear of every bend, including
  // stretches that double back behind the current one.
  function free(x,z,radius) {
    for (const {p,width} of road) {
      if ((p.x-x)**2 + (p.z-z)**2 < (width/2 + 3 + radius)**2) return false
    }
    for (const lot of sites) {
      if ((lot.x-x)**2 + (lot.z-z)**2 < (lot.radius + radius)**2) return false
    }
    return true
  }

  function reserve(x,z,radius) {
    sites.push({x,z,radius})
  }

  function place(section, x, y, z, yaw=0, dynamic=false) {
    const node = new THREE.Group()
    node.position.set(x,y,z)
    node.rotation.y = yaw
    if (dynamic) node.userData.dynamic = true
    section.lit.mesh(node, surface)
    section.lights.mesh(node, bright)
    group.add(node)
    return node
  }

  return {course, group, random, free, reserve, place}
}

// A single additive point batch for the soft edge of all the bridge lamps.
// The small radial falloff is generated once per course and disposed with it.
export function lampGlow(node,lamps,size) {
  const pixels=new Uint8Array(32*32*4).fill(255)
  for(let i=0;i<1024;i++) {
    const r=Math.hypot(i%32-15.5,Math.floor(i/32)-15.5)/16
    pixels[i*4+3]=Math.round(255*Math.pow(Math.max(0,1-r),2.75))
  }
  const map=new THREE.DataTexture(pixels,32,32)
  map.needsUpdate=true
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearFilter
  const xyz=[],colors=[]
  for(const [x,y,z,c] of lamps) {
    xyz.push(x,y,z)
    colors.push(...new THREE.Color(c).toArray())
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  node.add(new THREE.Points(geometry,new THREE.PointsMaterial({
    size,map,vertexColors:true,fog:false,opacity:.85,transparent:true,
    depthWrite:false,blending:THREE.AdditiveBlending
  })))
}

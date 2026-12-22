// What a test can say about a shader without a GPU.
import assert from 'node:assert/strict'
import * as T from '../vector-tide/three.mjs'

// The text the renderer would compile, with everything that was added to Three's
// own shader. `lib` is basic, lambert, phong or depth.
export function compiled(material,lib){
  const {vertexShader,fragmentShader}=T.ShaderLib[lib],shader={vertexShader,fragmentShader,uniforms:{}}
  material.onBeforeCompile(shader,null)
  return shader
}
// Words that GLSL keeps for itself. Chrome accepts some that Safari refuses.
const kept=new Set('asm class union enum typedef template this packed resource goto inline noinline volatile public static extern external interface long short double half fixed unsigned superp input output hvec2 hvec3 hvec4 fvec2 fvec3 fvec4 filter sizeof cast namespace using common partition active sample patch subroutine coherent restrict readonly writeonly noperspective'.split(' '))
export function sound(text,where){
  const code=text.replace(/\/\/.*$/gm,'').replace(/#include\s*<\w+>/g,'')
  for(const word of code.match(/[A-Za-z_]\w*/g))assert.ok(!kept.has(word),`${where} uses the reserved word ${word}`)
  for(const [open,close] of ['{}','()','[]'])assert.equal(code.split(open).length,code.split(close).length,`${where} is missing a ${close}`)
}

// Two things that GLSL leaves open. A Mac draws what you meant, some phones draw
// nothing: smoothstep with its edges the wrong way round, and the power of a number
// that may be negative, a square included.
export const backwards=line=>[...line.matchAll(/smoothstep\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,/g)].filter(([,a,b])=>+a>=+b).map(([all])=>all)
export function shaky(line){
  const found=[],safe=/(?<![\w.])(max|clamp|abs|fract|length|distance|smoothstep|step|exp|sqrt)\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*\)/g
  for(const {index} of line.matchAll(/(?<![\w.])pow\(/g)){
    let depth=0,end=index+4,comma=-1
    for(;end<line.length;end++){
      const c=line[end]
      if(c==='(')depth++
      else if(c===')'){if(!depth)break;depth--}
      else if(c===','&&!depth)comma=end
    }
    // Only a shader writes a number as 2. and hands it to a bare pow.
    if(comma<0||!/^\s*\d*\.\d*\s*$/.test(line.slice(comma+1,end)))continue
    let base=line.slice(index+4,comma)
    for(let k=0;k<6;k++)base=base.replace(safe,'0')
    if(/(?<!\b1\.|\be|[(,*/+]|^)\s*-|(?<![\w.])(dot|sin|cos)\(/.test(base.trim()))found.push(line.slice(index,end+1))
  }
  return found
}

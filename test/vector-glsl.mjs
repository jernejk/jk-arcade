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

// The end of a bracket that opens at `from`.
function closing(text,from){
  const open=text[from],close={'(':')','{':'}','[':']'}[open]
  for(let i=from,depth=0;i<text.length;i++){
    if(text[i]===open)depth++
    else if(text[i]===close&&!--depth)return i
  }
  return text.length
}
export function uniformsIn(text){
  const names=new Set()
  for(const [,list] of text.matchAll(/\buniform\s+(?:(?:highp|mediump|lowp)\s+)?\w+\s+([^;]+);/g))for(const name of list.split(','))names.add(name.trim().replace(/\[.*/s,''))
  return names
}
// Another thing that GLSL leaves open: how sharp a texture is read, or how fast a value
// changes, where neighbouring pixels may have gone another way. After a branch or an
// early return that depends on the pixel, only textureLod will do. A branch on uniforms
// is the same for all pixels. `text` may be a whole module: only what looks like a GLSL
// function is looked at.
export function guessed(text,known=new Set()){
  const code=text.replace(/\/\/.*$/gm,''),uniforms=new Set([...known,...uniformsIn(code)]),bodies=new Map(),found=[]
  for(const {0:head,1:name,index} of code.matchAll(/\b(?:void|bool|int|float|vec[234]|mat[234])\s+(\w+)\s*\([^(){}]*\)\s*\{/g)){
    const from=index+head.length-1
    bodies.set(name+'@'+index,{name,body:code.slice(from+1,closing(code,from))})
  }
  const asks=/\b(?:texture2D|texture|dFdx|dFdy|fwidth)\s*\(/
  // Functions that ask for a slope themselves, or call one that does.
  const slopes=new Set()
  for(let more=true;more;){
    more=false
    for(const {name,body} of bodies.values())if(!slopes.has(name)&&(asks.test(body)||[...slopes].some(s=>new RegExp(`\\b${s}\\s*\\(`).test(body)))){slopes.add(name);more=true}
  }
  const steady=condition=>(condition.replace(/\.[a-zA-Z_]\w*/g,'').match(/[A-Za-z_]\w*/g)??[]).every(word=>uniforms.has(word)||/^(?:max|min|abs|float|int|true|false|[A-Z][A-Z_\d]*)$/.test(word))
  // Read a run of statements. `apart`: whether pixels may have gone different ways here.
  // Returns whether they may have after it.
  function read(body,apart,name){
    let i=0
    const note=part=>{
      if(!apart)return
      for(const word of [...part.matchAll(/\b(\w+)\s*\(/g)].map(m=>m[1]))if(asks.test(word+'(')||slopes.has(word))found.push(`${name}: ${part.trim().slice(0,70)}`)
    }
    while(i<body.length){
      const rest=body.slice(i),space=rest.match(/^[\s;}]+/)
      if(space){i+=space[0].length;continue}
      const branch=rest.match(/^(else\s+)?(if|for|while)\s*\(/)
      if(branch||/^else\b/.test(rest)){
        let at=i,own=apart
        if(branch){
          const open=i+branch[0].length-1,close=closing(body,open),condition=body.slice(open+1,close)
          note(condition)
          if(branch[2]==='if')own=apart||!steady(condition)
          at=close+1
        }else at=i+4
        // An else is as uncertain as its if. The text before it has set `forked`.
        if(rest.startsWith('else'))own=own||read.forked
        read.forked=own
        while(/\s/.test(body[at]))at++
        const block=body[at]==='{',end=block?closing(body,at):statement(body,at),inner=body.slice(block?at+1:at,end)
        const forked=read.forked,left=read(inner,own,name)
        read.forked=forked
        if(own&&/\breturn\b/.test(inner)||left&&!own)apart=true
        i=end+1
        continue
      }
      if(rest[0]==='{'){const end=closing(body,i);apart=read(body.slice(i+1,end),apart,name);i=end+1;continue}
      const end=statement(body,i)
      note(body.slice(i,end));i=end+1
    }
    return apart
  }
  function statement(body,from){
    let i=from
    if(/^(?:if|for|while)\b/.test(body.slice(from))){
      i=closing(body,body.indexOf('(',from))+1
      while(/\s/.test(body[i]))i++
      return body[i]==='{'?closing(body,i):statement(body,i)
    }
    for(;i<body.length&&body[i]!==';';i++)if('([{'.includes(body[i]))i=closing(body,i)
    return i
  }
  for(const {name,body} of bodies.values()){read.forked=false;read(body.replace(/^\s*#.*$/gm,''),false,name)}
  return [...new Set(found)]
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

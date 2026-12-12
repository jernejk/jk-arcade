// Key Pals. Positive numbers are bot species, zero is an empty socket, -1 is a screw.
(function (root) {
  'use strict'
  const shifts = [
    ['First coffee', 4, 3, 'D', 0],
    ['Tea break', 4, 4, 'L', 0],
    ['Double tap', 4, 4, 'DR', 0],
    ['Loose screws', 4, 3, 'DL', 2],
    ['Big keyboard', 5, 4, 'D', 0],
    ['Side hustle', 5, 4, 'LR', 0],
    ['Rubber duck', 5, 5, 'DL', 1],
    ['Night owl', 5, 5, 'DLUR', 0],
    ['Cat on keys', 5, 5, 'URD', 2],
    ['Hot desk', 5, 6, 'RLUD', 1],
    ['Split shift', 5, 6, 'DULR', 3],
    ['Ship it!', 5, 6, 'ULDR', 2]
  ]
  function random(key) {
    let x = 1779033703
    for (const c of key) x = Math.imul(x ^ c.charCodeAt(0), 3432918353)
    return () => {
      x |= 0
      x = x + 0x6d2b79f5 | 0
      let y = Math.imul(x ^ x >>> 15, 1 | x)
      y ^= y + Math.imul(y ^ y >>> 7, 61 | y)
      return ((y ^ y >>> 14) >>> 0) / 4294967296
    }
  }
  function shuffle(arr, roll) {
    for (let i = arr.length - 1; i; --i) {
      const j = Math.floor(roll() * (i+1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }
  function link(state, a, b) {
    const { cells, n } = state
    if (a === b || !(cells[a] > 0) || cells[a] !== cells[b]) return 0
    if (a % n === b % n) return 1 + Math.abs(b-a) / n
    if (Math.floor(a/n) === Math.floor(b/n)) return 1 + Math.abs(b-a)
    return 0
  }
  function options(state) {
    const moves = []
    const { cells } = state
    for (let a=0; a<cells.length; ++a) {
      if (cells[a] <= 0) continue
      for (let b=a+1; b<cells.length; ++b) {
        const value = link(state, a, b)
        if (value) moves.push([a, b, value])
      }
    }
    return moves.sort((a,b) => b[2]-a[2])
  }
  // Compact each lane from the landing edge. Screws split lanes, never blocking a wire.
  function play(state, a, b) {
    const value = link(state, a, b)
    if (!value) return null
    const { n, pattern, turn } = state
    const direction = pattern[turn % pattern.length]
    const vertical = direction === 'D' || direction === 'U'
    const reverse = direction === 'R' || direction === 'D'
    const cells = state.cells.slice()
    const ids = state.ids.slice()
    cells[a] = cells[b] = ids[a] = ids[b] = 0
    for (let lane=0; lane<n; ++lane) {
      const at = k => vertical ? k*n+lane : lane*n+k
      const step = reverse ? -1 : 1
      let end = reverse ? n-1 : 0
      for (let k=end; k>=0 && k<n; k+=step) {
        const i=at(k)
        if (cells[i]<0) end=k+step
        if (cells[i]<=0) continue
        const j=at(end)
        if (i!==j) {
          cells[j] = cells[i]
          ids[j] = ids[i]
          cells[i] = ids[i] = 0
        }
        end += step
      }
    }
    return { n, pattern, turn: turn+1, cells, ids, score:state.score+value, left:state.left-1 }
  }
  // Bounded best-first DFS. An exhausted search never counts as a proof of failure.
  function solve(start, budget=12000) {
    const dead = new Set()
    function visit(state) {
      if (!state.left) return []
      if (--budget<0) return null
      const key = state.cells.join('')
      if (dead.has(key)) return null
      for (const move of options(state)) {
        const path = visit(play(state, ...move))
        if (path) return [move, ...path]
        if (budget<0) return null
      }
      dead.add(key)
      return null
    }
    const path = visit(start)
    return { path, exhausted: budget<0 }
  }
  // The original deal carries a proved winning route. At a fork, first
  // try to keep every move, then look for the latest recoverable prefix.
  // A timeout must never be described as a dead end.
  function rescue(deal,history,game,moves) {
    let uncertain=false, budget=18000
    for(let i=moves.length;i>=0;i--) {
      if (moves.slice(0,i).every(([a,b],k)=>{
        const [x,y]=deal.path[k]
        return a===x && b===y || a===y && b===x
      })) return {turn:i,move:deal.path[i],uncertain}
      if (budget<=0) continue
      const state=i===moves.length?game:history[i]
      const allowance=Math.min(i===moves.length?12000:2000,budget)
      const result=solve(state,allowance)
      if (result.path) return {turn:i,move:result.path[0],uncertain}
      if (result.exhausted) uncertain=true
      budget-=allowance
    }
  }
  function generate(key) {
    const roll = random('key-pals-1/'+key)
    const number = Number(key)
    const spec = shifts[number-1] || shifts[5+Math.floor(roll()*7)]
    const [name,n,kinds,pattern,screws] = spec
    const left = Math.floor((n*n-screws)/2)
    const palette = shuffle([1,2,3,4,5,6], roll).slice(0,kinds)
    if (number===1) palette.splice(0,3,1,2,3)
    const pieces = Array.from({ length:left }, (_,i)=>[palette[i%kinds], palette[i%kinds]]).flat()
    while (pieces.length < n*n) pieces.push(pieces.length < left*2+screws ? -1 : 0)
    for (let attempt=0; ; ++attempt) {
      // The fallback pairs fill whole rows (or columns) so the solver can peel
      // them from the landing edge even if the random deal budget runs out.
      const cells = attempt<48 ? shuffle(pieces.slice(),roll) :
        Array.from({length:n*n},(_,i)=>i<left*2 ? palette[0] : pieces[i])
      const start = { n, pattern, cells, ids:cells.map((x,i)=>x>0?i+1:0), turn:0, score:0, left }
      const moves = options(start)
      if (attempt<48 && (moves.length<5 || moves[0][2]<n)) continue
      const {path} = solve(start, 2400)
      if (!path) continue
      if (number===1 && attempt<48 && moves.some(m=>!solve(play(start,...m)).path)) continue
      const target = path.reduce((sum,m)=>sum+m[2],0)
      return { key, name, start, path, target, silver:Math.ceil((target+left*2)/2) }
    }
  }
  const stars = (deal,score) => 1 + Number(score>=deal.silver) + Number(score>=deal.target)
  const api = { shifts, link, play, options, solve, rescue, generate, stars }
  if (typeof module==='object') module.exports=api
  else root.PalsRules=api
})(globalThis)

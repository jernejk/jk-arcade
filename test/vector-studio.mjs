// A sound studio that plays nothing, for the tests of what is heard in Vector Tide.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,statSync} from 'node:fs'

export const rate=8000

// An audio context that plays nothing, writes everything down and refuses what a browser would refuse.
export function studio(){
  const sources=[],nodes=[]
  const param=value=>{
    const good=(...all)=>{for(const x of all)assert.ok(Number.isFinite(x),'a sound was given '+x)}
    const p={moves:[],goals:[],cancelScheduledValues:t=>good(t)}
    // given: what it was before anything moved it.
    Object.defineProperty(p,'value',{get:()=>value,set:x=>{good(x);value=x;p.given=x}})
    for(const name of ['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','setTargetAtTime'])
      p[name]=(x,t,time=.1)=>{good(x,t,time);assert.ok(time>0);value=x;p.moves.push([x,t]);if(name==='setTargetAtTime')p.goals.push([x,t,time])}
    return p
  }
  const node=(kind,more={})=>{
    const n={kind,to:[],connect(out){n.to.push(out);return out},disconnect(){n.to.length=0},...more}
    nodes.push(n)
    return n
  }
  const buffer=(channels,length,sampleRate)=>{
    const data=Array.from({length:channels},()=>new Float32Array(length))
    return {numberOfChannels:channels,length,sampleRate,duration:length/sampleRate,getChannelData:c=>data[c],
      copyFromChannel:(to,c,from=0)=>to.set(data[c].subarray(from,from+to.length))}
  }
  const ctx={
    currentTime:0,sources,nodes,
    createBuffer:buffer,
    createGain:()=>node('gain',{gain:param(1)}),
    createBiquadFilter:()=>node('filter',{type:'',frequency:param(350),Q:param(1)}),
    createStereoPanner:()=>node('pan',{pan:param(0)}),
    createDelay:()=>node('delay',{delayTime:param(0)}),
    createDynamicsCompressor:()=>node('limiter',Object.fromEntries(['threshold','knee','ratio','attack','release'].map(name=>[name,param(0)]))),
    createPeriodicWave:()=>({}),
    createOscillator(){
      const s=node('source',{frequency:param(440),detune:param(0),setPeriodicWave(){},start(when=0){s.started=when},stop(when){s.stopped=when}})
      sources.push(s)
      return s
    },
    createBufferSource(){
      const s=node('source',{buffer:null,loop:false,playbackRate:param(1),started:null,stopped:null,
        start(when=0,offset=0){assert.ok(Number.isFinite(when)&&offset>=0&&offset<s.buffer.duration);s.started=when;s.offset=offset},
        stop(when){s.stopped=when}})
      sources.push(s)
      return s
    },
    // Six seconds of a motor's hum with a little silence in front, as an encoder leaves it.
    decodeAudioData(name,done){
      const b=buffer(1,6*rate,rate),data=b.getChannelData(0)
      for(let i=.1*rate;i<data.length;i++)data[i]=.4*Math.sin(2*Math.PI*503.7*i/rate)+.1*Math.sin(2*Math.PI*1007.4*i/rate)
      b.name=name
      done(b)
    },
  }
  return ctx
}
// A studio in which a sound can be told by what is in it, because a loop is a copy without a name.
export function named(more={}){
  const names=[],ctx=Object.assign(studio(),more)
  ctx.decodeAudioData=(name,done)=>{
    if(!names.includes(name))names.push(name)
    const buffer=ctx.createBuffer(1,3*rate,rate)
    buffer.getChannelData(0).fill((names.indexOf(name)+1)/100)
    done(buffer)
  }
  ctx.file=source=>source.name??=names[Math.round(100*source.buffer.getChannelData(0)[rate])-1]
  return ctx
}
// How many seconds an MP3 lasts: its frames, without the first, in which the encoder says how much it put before and after.
export function seconds(file){
  const data=readFileSync(file),kbps=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]
  let at=0,frames=0,rate=0
  while(at<data.length-4){
    if(data[at]!==0xff||(data[at+1]&0xfe)!==0xfa){at++;continue}
    rate=[44100,48000,32000][data[at+2]>>2&3]
    at+=Math.floor(144e3*kbps[data[at+2]>>4]/rate)+(data[at+2]>>1&1);frames++
  }
  const info=data.indexOf('Info')<0?data.indexOf('Xing'):data.indexOf('Info'),pad=data.readUIntBE(info+141,3)
  assert.ok(info>0&&info<200,'an MP3 without its first frame')
  return ((frames-1)*1152-(pad>>12)-(pad&0xfff))/rate
}
// The files as the game would fetch them. missing: these never arrive.
export function served(t,missing=[]){
  const before=globalThis.fetch,asked=[]
  globalThis.fetch=async url=>{
    const name=String(url).split('/').pop().replace('.mp3','')
    asked.push(name)
    if(missing===true||missing.includes(name))throw new TypeError('offline')
    return {ok:true,arrayBuffer:async()=>name}
  }
  t.after(()=>{globalThis.fetch=before})
  return asked
}
// A folder holds these MP3s and foley.json, which tells the truth about them, and is light to load.
export function origins(folder,names,most){
  const files=readdirSync(folder),origin=readFileSync(new URL('foley.json',folder),'utf8'),sources=JSON.parse(origin)
  const mine=names.map(name=>name+'.mp3').sort()
  assert.deepEqual(files.filter(f=>f.endsWith('.mp3')).sort(),mine)
  assert.deepEqual(files.filter(f=>!f.endsWith('.mp3')),['foley.json'])
  assert.deepEqual(Object.keys(sources).sort(),mine)
  for(const [file,{about,layers,licence,sha256}] of Object.entries(sources)){
    assert.ok(about&&layers.length,file+' without a source')
    assert.equal(createHash('sha256').update(readFileSync(new URL(file,folder))).digest('hex'),sha256,file+' is not the file that was listed')
    // A layer is a recording in the public domain, with its maker and its page, or it was generated for this game, or calculated.
    for(const layer of layers){
      if(layer.page)assert.ok(layer.page.startsWith('https://freesound.org/')&&layer.by&&/^CC0/.test(layer.licence),file)
      else assert.ok((layer['made with']==='Codex Sound (OpenAI)'&&/^Generated for this game/.test(layer.licence)||/^arithmetic/.test(layer['made with'])&&layer.licence==='Made for this game')&&/^\w[\w/.-]+\.wav$/.test(layer.take)&&/^[0-9a-f]{64}$/.test(layer.sha256),file)
    }
    // Only what is public domain in all its layers may say so.
    assert.equal(/^CC0/.test(licence),layers.every(layer=>layer.page),file)
  }
  assert.ok(!/\/Users\/|\/home\/|\w@[a-z]|openai\.com|task|sig=/i.test(origin),'foley.json tells where it was made')
  assert.ok(files.reduce((sum,f)=>sum+statSync(new URL(f,folder)).size,0)<most)
}

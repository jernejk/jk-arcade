// A small pit for the Scenic score. All oscillators, membranes and the
// room response are synthesized locally. No sample packs or film audio.
// Partial amplitudes, attack, held level, final release, section spread (cents).
const colours={
 bow:[[.78,.59,.38,.49,.31,.28,.21,.16,.19,.12,.11,.10,.062,.075,.052,.04,.027,.03,.019,.015],.18,.84,.49,8],
 brass:[[.86,.88,.62,.42,.31,.19,.13,.074,.043,.029,.018],.063,.74,.35,4],
 reed:[[1,.14,.43,.085,.22,.032,.11,.045,.028,.014,.02],.027,.71,.16,0],
 pizz:[[1,.64,.24,.11,.27,.072,.16,.04,.03,.04],.003,.026,.095,0],
 felt:[[1,.29,.078,.103,.046,.042,.014,.01],.006,.11,.54,2],
 bass:[[1,.43,.32,.28,.12,.074,.049,.024],.042,.74,.25,0],
 bell:[[1,.045,.018,.28,.04,.027,0,0,.116],.004,.04,.32,0]
};
const hz=n=>440*2**((n-69)/12);
export function pit(ctx,bank,out){
 const stage=ctx.createGain();
 stage.connect(out);
 const seats=[-.62,-.29,0,.29,.62].map(pan=>{
  if(!ctx.createStereoPanner||!pan)return stage;
  const node=ctx.createStereoPanner();node.pan.value=pan;node.connect(stage);
  return node;
 });
 // A short diffuse stereo tail with 23 ms of pre-delay leaves space for
 // the plucks. Scale energy by sample rate for matching mobile playback.
 if(ctx.createConvolver){
  const rate=ctx.sampleRate,impulse=ctx.createBuffer(2,Math.ceil(rate*1.65),rate);
  let seed=1543;
  for(let lane=0;lane<2;lane++){
   const samples=impulse.getChannelData(lane);
   let v=0;
   for(let i=Math.ceil(rate*(.023+.004*lane));i<samples.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)|0;
    v=v*.72+seed/2147483648*.28;
    samples[i]=v*.025*Math.sqrt(44100/rate)*Math.exp(-i*4.6/rate);
   }
  }
  const room=ctx.createConvolver();
  room.normalize=false;room.buffer=impulse;stage.connect(room);room.connect(out);
 }
 const waves={};
 for(const [name,[partials]] of Object.entries(colours))
  waves[name]=ctx.createPeriodicWave(new Float32Array(partials.length+1),Float32Array.of(0,...partials));
 let serial=0;
 function pitch(t,kind,key,seconds,vol,seat=2){
  if(vol<.0005)return;
  const [,a,hold,release,spread]=colours[kind],attack=Math.min(seconds*.55,a);
  const f=hz(key),section=spread?[-1,1]:[0],variation=Math.sin(++serial*2.17);
  for(const d of section){
   const at=t+(d>0?.008:0);
   const amp=ctx.createGain(),level=vol*(d?.69:1);
   const lane=Math.min(4,Math.max(0,seat+(kind==='bow'?d:0)));
   amp.connect(seats[lane]);
   const g=amp.gain;
   g.setValueAtTime(0,at);
   g.linearRampToValueAtTime(level,at+attack);
   if(kind==='bow'||kind==='brass')
    g.linearRampToValueAtTime(level*(1.1+.06*variation),at+attack+(seconds-attack)*.46);
   g.exponentialRampToValueAtTime(level*hold,at+seconds);
   g.exponentialRampToValueAtTime(Math.min(.00001,level*hold*.1),at+seconds+release);
   const osc=ctx.createOscillator();
   osc.setPeriodicWave(waves[kind]);
   const base=(spread+.91*variation)*d;
   osc.frequency.value=f;
   osc.detune.setValueAtTime(base+(kind==='brass'?-18:kind==='pizz'?13:0),at);
   osc.detune.linearRampToValueAtTime(base,at+Math.min(.093,seconds*.5));
   if(kind==='bow'||kind==='reed'||kind==='brass')
    osc.detune.linearRampToValueAtTime(base+variation*4,at+seconds);
   osc.connect(amp);osc.start(at);osc.stop(at+seconds+release);
  }
 }
 function hit(t,name,level,rate=1,seat=2){
  if(level<.0005)return;
  const amp=ctx.createGain(),source=ctx.createBufferSource();
  source.buffer=bank[name];source.playbackRate.value=rate;
  amp.gain.value=level;source.connect(amp);amp.connect(seats[seat]);source.start(t);
 }
 function air(t,length,vol,rise=false){
  const noise=ctx.createBufferSource(),shelf=ctx.createBiquadFilter(),amp=ctx.createGain();
  noise.buffer=bank.noise;noise.loop=true;
  shelf.type='bandpass';shelf.frequency.value=rise?690:5600;shelf.Q.value=.74;
  shelf.frequency.exponentialRampToValueAtTime(rise?5200:1850,t+length);
  const g=amp.gain;g.setValueAtTime(0,t);g.linearRampToValueAtTime(vol,t+(rise?length*.91:.011));
  g.exponentialRampToValueAtTime(.00001,t+length);
  noise.connect(shelf);shelf.connect(amp);amp.connect(stage);noise.start(t);noise.stop(t+length);
 }
 return {pitch,hit,air};
}

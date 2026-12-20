// Short, tuned strikes on the same pentatonic scale. Busy machines share voices.
const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];

export class Sound {
  constructor() {
    this.last = {};
    this.beat = 0;
    this.active = false;
  }

  enable(on) {
    this.active = on;
    if (!on) {
      this.context?.suspend().catch(()=>{});
      return;
    }
    if (!window.AudioContext) return;
    try {
      if (!this.context) {
        const ctx = this.context = new AudioContext();
        this.main = ctx.createGain();
        this.main.gain.value = 0.38;
        this.main.connect(ctx.destination);
        this.noise = ctx.createBuffer(1,Math.floor(ctx.sampleRate*.3),ctx.sampleRate);
        const data = this.noise.getChannelData(0);
        for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      }
      if (this.context.state!=='running') this.context.resume().catch(()=>{});
    } catch { this.active = false; }
  }

  tone(hz, volume, length, delay=0, slope=1, wave='sine') {
    const c = this.context;
    if (!this.active || !c || document.hidden) return;
    const start = c.currentTime+delay, gain=c.createGain();
    let source;
    if (wave==='noise') {
      source=c.createBufferSource(); source.buffer=this.noise;
      const filter=c.createBiquadFilter(); filter.type='bandpass';
      filter.frequency.value=hz; filter.Q.value=1.8;
      source.connect(filter).connect(gain);
    } else {
      source=c.createOscillator(); source.type=wave;
      source.frequency.setValueAtTime(hz,start);
      source.frequency.exponentialRampToValueAtTime(hz*slope,start+length);
      source.connect(gain);
    }
    gain.gain.setValueAtTime(0.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+.003);
    gain.gain.exponentialRampToValueAtTime(.0001,start+length);
    gain.connect(this.main);
    source.start(start); source.stop(start+length+.01);
  }

  play(type,kind) {
    if (!this.active || !this.context || document.hidden) return;
    const now=this.context.currentTime;
    const gap = {grind:.12, drop:.065, bounce:.18, bump:.18, punch:.18, auto:.6}[type] ?? .04;
    if (this.last[type] > now-gap) return;
    this.last[type]=now;
    const note = scale[this.beat%5];
    switch(type) {
      case 'tap':
        this.tone(560,.24,.09,0,.42,'triangle');
        this.tone(1950,.12,.035,0,1,'noise');
        this.tone(note*1.5,.054,.17,.032);
        break;
      case 'grind':
        this.tone(2800,.087,.087,0,1,'noise');
        this.tone(note,.088,.23);
        this.tone(note*2.02,.025,.13);
        if (kind>1) this.tone(note*1.5,.095,.38,.065);
        this.beat++;
        break;
      case 'bounce':
        this.tone(1320,.033,.09,0,.96);
        this.tone(330,.059,.073,0,.8,'triangle');
        break;
      case 'bump':
        this.tone(1046.5,.06,.22);
        this.tone(1318,.05,.25,.055);
        break;
      case 'punch':
        this.tone(310,.14,.16,0,.27,'triangle');
        this.tone(720,.13,.17,0,1,'noise');
        break;
      case 'click': this.tone(735,.14,.1,0,1.4); break;
      case 'upgrade': case 'stage': case 'shower': {
        const tune = type==='stage' ? [0,2,3,5,4,5,7] : type==='upgrade' ? [2,3,5] : [0,1,2,3,4,5,6,7];
        tune.forEach((k,i)=>{
          const t = (type==='shower'?.056:.092)*i;
          this.tone(scale[k],.17,.32,t);
          this.tone(scale[k]/2,.082,.28,t,1,'triangle');
        });
        break;
      }
    }
  }
}

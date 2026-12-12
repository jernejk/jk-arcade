const chimes = {
  lift: [[390, 0, .10, .023]],
  place: [[290, 0, .13, .027]],
  pair: [[523.25, 0, .26, .04], [783.99, .08, .35, .035]],
  pour: [[330, 0, .16, .035], [440, .045, .20, .024], [620, .095, .20, .022]],
  bloom: [[329.63, 0, .26, .024], [493.88, .065, .34, .032], [659.25, .13, .55, .03], [987.77, .23, .72, .016]],
  clear: [[392, 0, .32, .04], [523.25, .09, .35, .035], [659.25, .18, .45, .03]],
};

let context;

export function playChime(name) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;

  try {
    context ??= new Audio();
    if (context.state === 'suspended') context.resume().catch(() => {});
    for (const [pitch, offset, duration, volume] of chimes[name]) {
      const start = context.currentTime + offset;
      const tone = context.createOscillator();
      const envelope = context.createGain();
      tone.type = 'sine';
      tone.frequency.value = pitch;
      envelope.gain.setValueAtTime(.001, start);
      envelope.gain.exponentialRampToValueAtTime(volume, start + .015);
      envelope.gain.exponentialRampToValueAtTime(.001, start + duration);
      tone.connect(envelope).connect(context.destination);
      tone.start(start);
      tone.stop(start + duration);
    }
  } catch {
    // Audio is optional on devices that cannot open a context.
  }
}

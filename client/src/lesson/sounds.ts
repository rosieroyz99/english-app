// Lesson sound effects, made with the Web Audio API: no audio files.
// "Rosie's combo" from the sound playground, at pitch +2:
//   right  = ranat (Thai xylophone) notes that climb with the streak,
//            plus a happy meow at 3, 5 and 10 in a row
//   wrong  = two soft, low ranat notes
//   finish = meow, collar bell jingles, ching cymbal

const PITCH = 2; // semitones up from the playground's starting pitch
const VOLUME = 1; // into the compressor
// After the compressor. Phone speakers are small and quiet, so we squash the
// loud peaks (compressor) and then turn everything up (boost). Set by
// measuring: right/wrong should be at least as loud as a plain test beep.
const BOOST = 2.5;
const MUTE_KEY = "meowdee_muted";

let ctx: AudioContext | null = null;
let master: GainNode;
let noiseBuf: AudioBuffer;

// ---------- Mute (remembered on this device) ----------
export function isMuted(): boolean {
  return localStorage.getItem(MUTE_KEY) === "1";
}
export function setMuted(muted: boolean) {
  if (muted) localStorage.setItem(MUTE_KEY, "1");
  else localStorage.removeItem(MUTE_KEY);
}

type OldSafariWindow = Window & { webkitAudioContext?: typeof AudioContext };

// Browsers only allow audio after a tap, so we create the context lazily:
// the first call always happens inside a click handler.
function audio(): AudioContext | null {
  // Older iPhones only know the old name, webkitAudioContext.
  const AudioCtx = window.AudioContext ?? (window as OldSafariWindow).webkitAudioContext;
  if (!AudioCtx) return null; // no audio support: no sound, no crash
  if (!ctx) {
    // iPhone: play even when the silent switch is on, like the spoken words do.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback";

    ctx = new AudioCtx();
    const comp = ctx.createDynamicsCompressor(); // evens out loud and quiet notes
    comp.threshold.value = -24;
    comp.knee.value = 6;
    comp.ratio.value = 8;
    comp.attack.value = 0.002;
    comp.release.value = 0.15;
    const boost = ctx.createGain();
    boost.gain.value = BOOST;
    const limiter = ctx.createDynamicsCompressor(); // last safety net against distortion
    limiter.threshold.value = -2;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.1;
    master = ctx.createGain();
    master.gain.value = VOLUME;
    master.connect(comp);
    comp.connect(boost);
    boost.connect(limiter);
    limiter.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  // iPhones can leave audio "suspended" or "interrupted" (for example after
  // a word is spoken), so wake it up whenever it isn't running.
  if (ctx.state !== "running") void ctx.resume();
  return ctx;
}

/** Call on a tap. Plays a silent blip so iOS lets us make sound later. */
export function unlockAudio() {
  if (isMuted()) return;
  const c = audio();
  if (!c) return;
  const blip = c.createBufferSource();
  blip.buffer = c.createBuffer(1, 1, 22050);
  blip.connect(c.destination);
  blip.start(0);
}

const tr = (freq: number) => freq * 2 ** (PITCH / 12);

// ---------- Building blocks ----------
// A gain node that fades in fast and dies away: the shape of a struck note.
function envelope(c: AudioContext, t: number, attack: number, peak: number, decay: number) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(master);
  return g;
}

// Real instruments ring at several pitches at once ("partials").
// Each entry: [pitch ratio, loudness, seconds it rings].
function partials(c: AudioContext, t: number, freq: number, list: [number, number, number][]) {
  for (const [ratio, amp, decay] of list) {
    const o = c.createOscillator();
    o.frequency.value = freq * ratio;
    o.connect(envelope(c, t, 0.003, amp, decay));
    o.start(t);
    o.stop(t + decay + 0.06);
  }
}

function noise(c: AudioContext, t: number, freq: number, type: BiquadFilterType, q: number, amp: number, dur: number) {
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  src.connect(f);
  f.connect(envelope(c, t, 0.002, amp, dur));
  src.start(t);
  src.stop(t + dur + 0.05);
}

// ---------- Instruments ----------
// Wooden bar: deep main tone + quick overtones + a mallet "tok".
// The octave overtone (2) adds "body" that small phone speakers can play.
function ranat(c: AudioContext, t: number, freq: number, amp = 1) {
  partials(c, t, freq, [
    [1, 0.5 * amp, 0.7], [2, 0.2 * amp, 0.3], [3.93, 0.12 * amp, 0.12], [9.2, 0.04 * amp, 0.04],
  ]);
  noise(c, t, freq * 2, "bandpass", 3, 0.15 * amp, 0.025);
}

// Ching: small Thai cymbals, bright metal partials that don't line up.
function ching(c: AudioContext, t: number, amp = 1) {
  const freq = tr(2093) * (0.98 + Math.random() * 0.04);
  partials(c, t, freq, [[1, 0.18 * amp, 1.4], [1.47, 0.12 * amp, 1], [2.09, 0.1 * amp, 0.7], [2.76, 0.07 * amp, 0.5]]);
  noise(c, t, 7000, "highpass", 1, 0.08 * amp, 0.04);
}

// Collar bell: a few tiny hits close together = jingle.
function bell(c: AudioContext, t: number) {
  for (let i = 0; i < 4; i++) {
    const at = t + i * 0.035 + Math.random() * 0.02;
    const freq = tr(3200) * (0.93 + Math.random() * 0.14);
    partials(c, at, freq, [[1, 0.12, 0.22], [2.4, 0.06, 0.12], [4.1, 0.03, 0.06]]);
  }
}

// Meow: a buzzy tone shaped by moving "mouth" filters (me-OW).
function meow(c: AudioContext, t: number) {
  const dur = 0.45;
  const base = tr(680);
  const o = c.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(base * 0.85, t);
  o.frequency.linearRampToValueAtTime(base * 1.2, t + dur * 0.3);
  o.frequency.exponentialRampToValueAtTime(base * 0.9, t + dur);

  const wobble = c.createOscillator(); // little vibrato in the voice
  wobble.frequency.value = 6;
  const wobbleDepth = c.createGain();
  wobbleDepth.gain.value = base * 0.02;
  wobble.connect(wobbleDepth);
  wobbleDepth.connect(o.frequency);

  const out = c.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(0.5, t + 0.06);
  out.gain.setValueAtTime(0.5, t + dur * 0.6);
  out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const soften = c.createBiquadFilter();
  soften.type = "lowpass";
  soften.frequency.value = 3500;
  out.connect(soften);
  soften.connect(master);

  const mouth: [number, number, number, number, number][] = [
    [500, 1100, 700, 8, 1],
    [1700, 1500, 1300, 10, 0.5],
  ];
  for (const [from, mid, to, q, gain] of mouth) {
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = q;
    bp.frequency.setValueAtTime(from, t);
    bp.frequency.linearRampToValueAtTime(mid, t + dur * 0.35);
    bp.frequency.linearRampToValueAtTime(to, t + dur);
    const g = c.createGain();
    g.gain.value = gain * 3;
    o.connect(bp);
    bp.connect(g);
    g.connect(out);
  }
  o.start(t);
  wobble.start(t);
  o.stop(t + dur + 0.05);
  wobble.stop(t + dur + 0.05);
}

// ---------- Notes ----------
// Pentatonic scale (do re mi sol la): every note sounds nice together.
const PENTA = [0, 2, 4, 7, 9];
function note(step: number) {
  const octave = Math.floor(step / 5);
  return tr(523 * 2 ** ((octave * 12 + PENTA[step % 5]) / 12));
}

const isMilestone = (streak: number) => streak === 3 || streak === 5 || streak === 10 || (streak > 10 && streak % 5 === 0);

// Runs a sound only if it's allowed (not muted, browser supports audio).
function play(sound: (c: AudioContext, t: number) => void) {
  if (isMuted()) return;
  const c = audio();
  if (c) sound(c, c.currentTime + 0.02);
}

// ---------- What the lesson player calls ----------
/** streak = right answers in a row, counting this one (1, 2, 3...). */
export function playRight(streak: number) {
  play((c, t) => {
    ranat(c, t, note(Math.min(Math.max(streak - 1, 0), 10)));
    if (isMilestone(streak)) meow(c, t + 0.15);
  });
}

export function playWrong() {
  play((c, t) => {
    // An octave higher than the playground: phone speakers can't play ~200 Hz.
    ranat(c, t, tr(392), 0.7);
    ranat(c, t + 0.14, tr(330), 0.6);
  });
}

export function playFinish() {
  play((c, t) => {
    meow(c, t);
    bell(c, t + 0.5);
    bell(c, t + 0.7);
    ching(c, t + 0.9, 0.6);
  });
}

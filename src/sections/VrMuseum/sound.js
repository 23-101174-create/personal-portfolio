import song from "../../assets/vr/lobby-time.m4a";

const introEnd = 18;
const loopStart = 37.8265;
const loopEnd = 157.8265;
const introLevel = 0.42;
const roomLevel = 0.2;

const loadSong = async () => {
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const file = await fetch(song);
  return new Offline(2, 1, 44100).decodeAudioData(await file.arrayBuffer());
};

const ramp = (ctx, gain, to, seconds) => {
  const now = ctx.currentTime;
  const from = gain.value;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(from, now);
  gain.linearRampToValueAtTime(to, now + seconds);
};

export function createSound() {
  let ctx = null;
  let main = null;
  let music = null;
  let track = null;
  let buffer = null;
  let phase = "idle";
  let on = true;
  let timer = 0;
  let wait = 0;
  let late = 0;

  const drop = (seconds) => {
    if (!track) return;
    const { source, gain } = track;
    ramp(ctx, gain.gain, 0, seconds);
    source.stop(ctx.currentTime + seconds + 0.05);
    track = null;
  };

  const playFrom = (at, seconds) => {
    drop(seconds);
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = loopStart;
    source.loopEnd = loopEnd;
    gain.gain.value = 0;
    source.connect(gain).connect(music);
    source.start(0, at);
    ramp(ctx, gain.gain, 1, seconds);
    track = { source, gain, begin: ctx.currentTime - at };
  };

  const explore = () => {
    phase = "explore";
    if (!ctx) return;
    ramp(ctx, music.gain, roomLevel, 4);
    if (!buffer) return;
    if (!track || ctx.currentTime - track.begin < introEnd - 1) playFrom(introEnd, 1.6);
  };

  loadSong()
    .then((loaded) => {
      buffer = loaded;
      if (phase === "explore") explore();
    })
    .catch(() => {});

  const start = () => {
    clearTimeout(timer);
    if (!ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      ctx = new Context();
      main = ctx.createGain();
      main.gain.value = 0;
      main.connect(ctx.destination);
      music = ctx.createGain();
      music.gain.value = introLevel;
      music.connect(main);
    }
    ctx.resume();
    if (on) ramp(ctx, main.gain, 1, 0.4);
  };

  const note = (freq, length, level, type = "sine", delay = 0) => {
    if (!ctx || !on || ctx.state !== "running") return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
    osc.connect(gain).connect(main);
    osc.start(now);
    osc.stop(now + length + 0.05);
  };

  return {
    start,
    explore,
    intro() {
      phase = "intro";
      if (!ctx) return;
      drop(0.2);
      wait = ctx.currentTime + 0.1;
      late = 0;
      ramp(ctx, music.gain, introLevel, 0.1);
    },
    follow(left) {
      if (!buffer || !ctx || ctx.state !== "running" || ctx.currentTime < wait) return;
      const at = Math.max(0, introEnd - left);
      if (!track) {
        playFrom(at, at < 0.5 ? 0.05 : 0.6);
        return;
      }
      late = Math.abs(ctx.currentTime - track.begin - at) > 0.3 ? late + 1 : 0;
      if (late < 30) return;
      late = 0;
      playFrom(at, 0.5);
    },
    toggle() {
      on = !on;
      if (ctx) ramp(ctx, main.gain, on ? 1 : 0, 0.8);
      return on;
    },
    click() {
      note(1250, 0.07, 0.06, "triangle");
    },
    open() {
      note(659.25, 0.5, 0.07);
      note(987.77, 0.7, 0.05, "sine", 0.08);
    },
    close() {
      note(783.99, 0.35, 0.05);
      note(523.25, 0.5, 0.05, "sine", 0.07);
    },
    move() {
      note(523.25, 0.45, 0.04);
      note(698.46, 0.6, 0.035, "sine", 0.09);
    },
    engine() {
      if (!ctx || !on || ctx.state !== "running") return;
      const now = ctx.currentTime;
      const out = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(140, now);
      filter.frequency.linearRampToValueAtTime(420, now + 0.7);
      filter.frequency.linearRampToValueAtTime(170, now + 2);
      out.gain.setValueAtTime(0.0001, now);
      out.gain.linearRampToValueAtTime(0.05, now + 0.35);
      out.gain.linearRampToValueAtTime(0.13, now + 0.75);
      out.gain.linearRampToValueAtTime(0.05, now + 1.9);
      out.gain.linearRampToValueAtTime(0.0001, now + 4.6);
      filter.connect(out).connect(main);
      [
        [1, "sawtooth"],
        [1.505, "triangle"],
        [2.01, "sawtooth"],
      ].forEach(([step, type]) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(26 * step, now);
        osc.frequency.linearRampToValueAtTime(74 * step, now + 0.75);
        osc.frequency.linearRampToValueAtTime(41 * step, now + 1.9);
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + 4.7);
      });
    },
    pause() {
      if (!ctx) return;
      const now = ctx;
      ramp(ctx, main.gain, 0, 0.8);
      clearTimeout(timer);
      timer = setTimeout(() => now.state === "running" && now.suspend(), 900);
    },
    stop() {
      phase = "idle";
      if (!ctx) return;
      const now = ctx;
      clearTimeout(timer);
      ramp(ctx, main.gain, 0, 0.8);
      ctx = null;
      track = null;
      setTimeout(() => now.close().catch(() => {}), 900);
    },
  };
}

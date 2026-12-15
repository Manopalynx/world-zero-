// Local procedural audio; no network assets and no context before a user gesture.
export class Soundscape {
  constructor(
    factory = () =>
      new (globalThis.AudioContext || globalThis.webkitAudioContext)(),
  ) {
    this.factory = factory;
    this.context = null;
    this.preferences = { muted: true, ambience: 25, effects: 35 };
    this.era = 0;
    this.residence = false;
    this.hidden = false;
    this.lastEffect = -Infinity;
  }
  async gesture(preferences) {
    this.preferences = { ...preferences };
    if (
      !this.context &&
      !preferences.muted &&
      (preferences.ambience > 0 || preferences.effects > 0)
    ) {
      try {
        this.initialise();
      } catch {
        this.context = null;
        return false;
      }
    }
    await this.apply();
    return !!this.context;
  }
  initialise() {
    const a = (this.context = this.factory());
    this.ambient = a.createGain();
    this.effects = a.createGain();
    this.ambient.gain.value = 0;
    this.effects.gain.value = 0;
    this.ambient.connect(a.destination);
    this.effects.connect(a.destination);
    const buffer = a.createBuffer(1, a.sampleRate * 3, a.sampleRate),
      samples = buffer.getChannelData(0);
    let seed = 71933;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      samples[i] = (seed / 4294967296 - 0.5) * 0.12;
    }
    this.noise = a.createBufferSource();
    this.noise.buffer = buffer;
    this.noise.loop = true;
    this.filter = a.createBiquadFilter();
    this.filter.type = "lowpass";
    this.noise.connect(this.filter);
    this.filter.connect(this.ambient);
    this.noise.start();
    this.tones = [0, 1].map((i) => {
      const o = a.createOscillator(),
        g = a.createGain();
      o.type = "sine";
      g.gain.value = i ? 0.016 : 0.022;
      o.connect(g);
      g.connect(this.ambient);
      o.start();
      return o;
    });
  }
  environment(era, residence = false) {
    this.era = era;
    this.residence = residence;
    this.tune();
  }
  tune() {
    if (!this.context) return;
    const a = this.context,
      t = a.currentTime,
      profiles = [
        [104, 156, 620],
        [146, 219, 1050],
        [73, 110, 340],
        [110, 165, 470],
        [174, 261, 760],
        [130, 195, 550],
      ],
      p = profiles[this.era] || profiles[0];
    this.tones.forEach((o, i) =>
      o.frequency.setTargetAtTime(p[i] * (this.residence ? 0.75 : 1), t, 0.6),
    );
    this.filter.frequency.setTargetAtTime(this.residence ? 330 : p[2], t, 0.6);
  }
  async apply() {
    if (!this.context) return;
    const a = this.context,
      p = this.preferences,
      quiet = p.muted || this.hidden || (!p.ambience && !p.effects);
    if (quiet) {
      if (a.state === "running") await a.suspend();
      return;
    }
    if (a.state === "suspended")
      try {
        await a.resume();
      } catch {
        return;
      }
    this.ambient.gain.setTargetAtTime(
      (p.ambience / 100) * (this.residence ? 0.55 : 1),
      a.currentTime,
      0.2,
    );
    this.effects.gain.setTargetAtTime(
      (p.effects / 100) * 0.16,
      a.currentTime,
      0.1,
    );
    this.tune();
  }
  async visibility(hidden) {
    this.hidden = hidden;
    await this.apply();
  }
  effect(kind) {
    const a = this.context;
    if (
      !a ||
      a.state !== "running" ||
      this.hidden ||
      this.preferences.muted ||
      !this.preferences.effects ||
      a.currentTime - this.lastEffect < 0.2
    )
      return;
    this.lastEffect = a.currentTime;
    const o = a.createOscillator(),
      g = a.createGain(),
      t = a.currentTime;
    const freq =
      { build: 260, discovery: 660, achievement: 784, story: 440 }[kind] || 330;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + 0.13);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.25, t + 0.018);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    o.connect(g);
    g.connect(this.effects);
    o.start(t);
    o.stop(t + 0.25);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }
}
export function soundControls(p) {
  return `<section class="sound-controls"><h3>Sound & atmosphere</h3><p class="form-note">Quiet procedural sound, made on this device. Audio starts only after you enable it here. On a return visit, tap Resume sound. Headphones optional; soup encouraged.</p><button class="btn secondary" data-sound-enable>${p.muted ? "Enable sound" : "Resume sound"}</button><label><input type="checkbox" data-sound="muted" ${p.muted ? "checked" : ""}> Mute all audio</label><label>Ambience <output data-volume="ambience">${p.ambience}%</output><input type="range" min="0" max="100" value="${p.ambience}" data-sound="ambience" aria-label="Ambience volume"></label><label>Effects <output data-volume="effects">${p.effects}%</output><input type="range" min="0" max="100" value="${p.effects}" data-sound="effects" aria-label="Effects volume"></label><p class="form-note" id="sound-status">Sound rests when the game is backgrounded.</p></section>`;
}

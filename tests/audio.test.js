import test from "node:test";
import assert from "node:assert/strict";
import { Soundscape } from "../src/audio.js";
function fakeAudio() {
  const param = () => ({
    value: 0,
    setTargetAtTime(v) {
      this.value = v;
    },
    setValueAtTime(v) {
      this.value = v;
    },
    exponentialRampToValueAtTime() {},
    linearRampToValueAtTime() {},
  });
  const node = () => ({
    connect() {},
    disconnect() {},
    start() {},
    stop() {},
    gain: param(),
    frequency: param(),
  });
  return {
    state: "suspended",
    currentTime: 1,
    sampleRate: 100,
    destination: {},
    createGain: node,
    createOscillator: node,
    createBiquadFilter: node,
    createBufferSource: node,
    createBuffer: () => ({ getChannelData: () => new Float32Array(300) }),
    async resume() {
      this.state = "running";
    },
    async suspend() {
      this.state = "suspended";
    },
  };
}
test("sound remains uninitialised until an explicit enabled gesture, with independent persistent controls", async () => {
  let created = 0;
  const a = fakeAudio(),
    sound = new Soundscape(() => {
      created++;
      return a;
    });
  sound.environment(4, true);
  await sound.visibility(false);
  assert.equal(created, 0);
  await sound.gesture({ muted: true, ambience: 25, effects: 35 });
  assert.equal(created, 0);
  await sound.gesture({ muted: false, ambience: 25, effects: 35 });
  assert.equal(created, 1);
  assert.equal(a.state, "running");
  assert.equal(sound.effects.gain.value, 0.35 * 0.16);
  assert.equal(sound.ambient.gain.value, 0.25 * 0.55);
  await sound.visibility(true);
  assert.equal(a.state, "suspended");
  await sound.visibility(false);
  assert.equal(a.state, "running");
  await sound.gesture({ muted: false, ambience: 0, effects: 35 });
  assert.equal(sound.ambient.gain.value, 0);
  assert.equal(a.state, "running");
  await sound.gesture({ muted: true, ambience: 17, effects: 35 });
  assert.equal(a.state, "suspended");
  await sound.visibility(false);
  assert.equal(a.state, "suspended");
  assert.equal(created, 1);
});
test("unavailable audio is optional and can be retried without affecting gameplay", async () => {
  const sound = new Soundscape(() => {
    throw Error("No audio");
  });
  assert.equal(
    await sound.gesture({ muted: false, ambience: 20, effects: 30 }),
    false,
  );
  assert.equal(sound.context, null);
  sound.effect("build");
  await sound.visibility(true);
});

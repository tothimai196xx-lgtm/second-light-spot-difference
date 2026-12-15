// SECOND LIGHT — synthesized WebAudio, no files, no network. A soft glass
// chime climbs with the combo streak; fog answers with a low thud.

'use strict';

SL.audio = (function () {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, at, dur, type, gain) {
    const ac = ensure(); if (!ac) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    const t = ac.currentTime + at;
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  // Pentatonic ladder the find-chime climbs as the streak grows.
  const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5];

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    click() { tone(660, 0, 0.07, 'triangle', 0.05); },
    found(streak) {
      const step = LADDER[Math.min(streak, LADDER.length - 1)];
      tone(step, 0, 0.34, 'sine', 0.16);
      tone(step * 2, 0.02, 0.22, 'sine', 0.05);
      tone(step * 1.5, 0.07, 0.28, 'triangle', 0.07);
    },
    wrong() {
      tone(130, 0, 0.28, 'sine', 0.18);
      tone(98, 0.03, 0.34, 'triangle', 0.12);
    },
    hint() {
      tone(880, 0, 0.5, 'sine', 0.08);
      tone(1320, 0.12, 0.5, 'sine', 0.06);
      tone(1760, 0.24, 0.6, 'sine', 0.04);
    },
    tick() { tone(1046, 0, 0.05, 'square', 0.025); },
    win() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        tone(f, i * 0.13, 0.55, 'triangle', 0.13));
      tone(2093, 0.68, 0.8, 'sine', 0.06);
    },
    lose() {
      [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.18, 0.5, 'sine', 0.11));
    },
  };
})();

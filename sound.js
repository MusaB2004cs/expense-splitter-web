/*
 * قطّة / Gatta — sound and haptics
 *
 * Off until the visitor turns it on with a .sound-toggle button; the choice is remembered (gatta_sound). Every
 * sound is synthesized (there are no audio files) and nothing is created before it is needed. Each one
 * accompanies something visible, so nothing depends on hearing it. Vibration follows the same switch.
 *
 * window.Gatta.sound: tok() a coin lands on the table, tink() a coin drops in the box, thud() the stamp.
 */
(function () {
  'use strict';

  const Gatta = (window.Gatta = window.Gatta || {});
  const KEY = 'gatta_sound';
  let on = false;
  try { on = localStorage.getItem(KEY) === 'on'; } catch (_) { /* storage off: stay silent */ }
  let context = null;
  let quietUntil = 0;

  /** The audio context, or null while sound is off or the browser hasn't had a tap or key press yet. */
  function audio() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!on || !Context || document.hidden) return null;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
    if (!context) context = new Context();
    if (context.state === 'suspended') context.resume();
    return context;
  }

  /** At most one sound every 45 ms, so a burst of coins is a patter rather than a buzz. */
  function ready() {
    const now = performance.now();
    if (now < quietUntil) return null;
    quietUntil = now + 45;
    return audio();
  }

  function envelope(ctx, level, length) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(level, ctx.currentTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + length);
    gain.connect(ctx.destination);
    return gain;
  }

  function tone(ctx, from, to, level, length, type = 'sine') {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, ctx.currentTime);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + length);
    osc.connect(envelope(ctx, level, length));
    osc.start();
    osc.stop(ctx.currentTime + length + 0.02);
  }

  function knock(ctx, frequency, level, length) {
    const frames = Math.ceil(ctx.sampleRate * length);
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = 1.4;
    source.connect(filter);
    filter.connect(envelope(ctx, level, length));
    source.start();
  }

  function buzz(pattern) {
    if (!on || !navigator.vibrate) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    navigator.vibrate(pattern);
  }

  function tok() {
    const ctx = ready();
    if (!ctx) return;
    knock(ctx, 900, 0.5, 0.05);
    tone(ctx, 420, 300, 0.08, 0.07, 'triangle');
    buzz(8);
  }
  function tink() {
    const ctx = ready();
    if (!ctx) return;
    const pitch = 1900 + Math.random() * 260;
    tone(ctx, pitch, pitch, 0.07, 0.09);
    tone(ctx, pitch * 1.51, pitch * 1.51, 0.035, 0.06);
  }
  function thud() {
    const ctx = audio();
    if (!ctx) return;
    tone(ctx, 110, 62, 0.5, 0.16);
    knock(ctx, 320, 0.35, 0.06);
    buzz([12, 40, 12]);
  }

  /* ---- The switch ---- */
  const buttons = () => document.querySelectorAll('.sound-toggle');
  const sync = () => buttons().forEach((b) => b.setAttribute('aria-pressed', String(on)));
  function set(value) {
    on = !!value;
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (_) { /* not remembered, still works */ }
    sync();
    if (on) tink(); // the first sound is the answer to the tap
  }
  buttons().forEach((b) => b.addEventListener('click', () => set(!on)));
  sync();

  Gatta.sound = { tok, tink, thud, set, get on() { return on; } };
})();

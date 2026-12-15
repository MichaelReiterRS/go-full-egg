'use strict';
(function (GFE) {
  var ctx = null;
  var master = null;
  var noiseBuf = null;
  var muted = false;

  function ensure() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.8;
      master.connect(ctx.destination);
      var len = Math.floor(ctx.sampleRate * 0.45);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return true;
    } catch (err) {
      ctx = null;
      return false;
    }
  }

  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
  }

  function setMuted(next) {
    muted = !!next;
    if (master) master.gain.value = muted ? 0 : 0.8;
  }

  function toggleMute() {
    setMuted(!muted);
    return muted;
  }

  function tone(type, freq, dur, gain, slide, when) {
    if (!ctx || muted) return;
    var t = (when == null ? ctx.currentTime : when);
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(40, freq), t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function noise(dur, freq, q, gain, when) {
    if (!ctx || muted || !noiseBuf) return;
    var t = (when == null ? ctx.currentTime : when);
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, t);
    filter.Q.setValueAtTime(q, t);
    var g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  var bassNotes = [130.81, 164.81, 196.0, 164.81, 174.61, 164.81, 220.0, 146.83];

  GFE.audio = {
    unlock: unlock,
    toggleMute: toggleMute,
    isMuted: function () { return muted; },
    setMuted: setMuted,
    beat: function (index) {
      if (!ctx || muted) return;
      if (GFE.game && GFE.game.timeScale && GFE.game.timeScale > 1.05) return;
      var step = ((index - 1) % 8 + 8) % 8;
      if (step % 2 === 0) tone('sine', 150, 0.12, 0.55, 48);
      if (step === 2 || step === 6) noise(0.09, 1800, 0.7, 0.18);
      noise(0.03, 6000, 0.6, 0.045);
      tone('square', bassNotes[step], 0.14, 0.045, bassNotes[step] * 0.85);
    },
    cluck: function () {
      tone('square', 640, 0.08, 0.16, 280);
      tone('square', 420, 0.1, 0.12, 180, ctx ? ctx.currentTime + 0.09 : 0);
    },
    crack: function () {
      noise(0.09, 2200, 0.8, 0.28);
      tone('triangle', 180, 0.07, 0.12, 70);
    },
    pour: function (rum) {
      noise(0.22, rum ? 500 : 900, 0.9, 0.16);
      tone('sine', rum ? 220 : 520, 0.18, 0.04, rum ? 140 : 300);
    },
    ding: function () {
      tone('sine', 880, 0.08, 0.16);
      tone('sine', 1320, 0.18, 0.14, null, ctx ? ctx.currentTime + 0.07 : 0);
    },
    sad: function () {
      tone('triangle', 392, 0.16, 0.12, 262);
      tone('triangle', 262, 0.22, 0.1, 175, ctx ? ctx.currentTime + 0.14 : 0);
    },
    flap: function () {
      noise(0.06, 1400, 0.5, 0.16);
      noise(0.06, 1800, 0.5, 0.12, ctx ? ctx.currentTime + 0.08 : 0);
      noise(0.08, 1100, 0.4, 0.12, ctx ? ctx.currentTime + 0.16 : 0);
    },
    bump: function () {
      tone('sine', 110, 0.1, 0.2, 55);
    },
    party: function () {
      [262, 330, 392, 523].forEach(function (f, i) {
        tone('triangle', f, 0.35, 0.05, null, ctx ? ctx.currentTime + i * 0.045 : 0);
      });
    }
  };
})(window.GFE = window.GFE || {});

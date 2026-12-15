'use strict';
(function (GFE) {
  var keys = new Set();
  var pointers = new Map();
  var actionQ = false;
  var startQ = false;
  var restartQ = false;
  var tapQ = null;

  var input = {
    left: false,
    right: false,
    action: false,
    start: false,
    restart: false,
    tap: null
  };

  function posOf(e) {
    var canvas = document.getElementById('game');
    var r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function hitButton(p) {
    var buttons = (GFE.layout && GFE.layout.buttons) || {};
    var names = ['mute', 'restart', 'start', 'left', 'action', 'right'];
    for (var i = 0; i < names.length; i++) {
      var rect = buttons[names[i]];
      if (GFE.layout.pointIn(p.x, p.y, rect)) return names[i];
    }
    return null;
  }

  function inScene(p) {
    var s = GFE.layout && GFE.layout.scene;
    if (!s || !GFE.game || GFE.game.screen !== 'play') return false;
    return p.x >= s.x && p.y >= s.y && p.x <= s.x + s.w && p.y <= s.y + s.h;
  }

  function onKeyDown(e) {
    if (e.repeat) return;
    var code = e.code;
    if (code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown' || code === 'Space') {
      e.preventDefault();
    }
    GFE.audio.unlock();
    keys.add(code);
    var screen = GFE.game ? GFE.game.screen : 'title';
    if (code === 'KeyM') {
      GFE.audio.toggleMute();
      return;
    }
    if (code === 'Space' || code === 'Enter' || code === 'KeyE') {
      if (screen === 'title') startQ = true;
      else if (screen === 'end') restartQ = true;
      else actionQ = true;
    }
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function onPointerDown(e) {
    if (!GFE.layout || !GFE.layout.ready) return;
    if (e.cancelable) e.preventDefault();
    GFE.audio.unlock();
    var p = posOf(e);
    var which = hitButton(p);
    var canvas = document.getElementById('game');
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
    if (which === 'mute') {
      GFE.audio.toggleMute();
      pointers.set(e.pointerId, 'mute');
      return;
    }
    if (which === 'start') {
      startQ = true;
      pointers.set(e.pointerId, 'start');
      return;
    }
    if (which === 'restart') {
      restartQ = true;
      pointers.set(e.pointerId, 'restart');
      return;
    }
    if (which === 'action') {
      actionQ = true;
      pointers.set(e.pointerId, 'action');
      return;
    }
    if (which === 'left' || which === 'right') {
      pointers.set(e.pointerId, which);
      return;
    }
    if (inScene(p)) {
      var s = GFE.layout.scene;
      tapQ = (p.x - s.x) / s.w;
      pointers.set(e.pointerId, 'scene');
    }
  }

  function onPointerUp(e) {
    pointers.delete(e.pointerId);
  }

  function beginFrame() {
    input.action = actionQ;
    actionQ = false;
    input.start = startQ;
    startQ = false;
    input.restart = restartQ;
    restartQ = false;
    input.tap = tapQ;
    tapQ = null;
    var left = keys.has('ArrowLeft') || keys.has('KeyA');
    var right = keys.has('ArrowRight') || keys.has('KeyD');
    pointers.forEach(function (name) {
      if (name === 'left') left = true;
      if (name === 'right') right = true;
    });
    input.left = left;
    input.right = right;
  }

  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', function () {
      keys.clear();
      pointers.clear();
    });
    var canvas = document.getElementById('game');
    if (canvas) {
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);
      canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      canvas.addEventListener('touchstart', function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
    }
  }

  GFE.input = input;
  GFE.inputBegin = beginFrame;
})(window.GFE = window.GFE || {});

'use strict';
(function (GFE) {
  var layout = {
    ready: false,
    w: 0,
    h: 0,
    dpr: 1,
    portrait: false,
    short: false,
    safe: { top: 0, right: 0, bottom: 0, left: 0 },
    hudH: 0,
    controlsH: 0,
    scene: { x: 0, y: 0, w: 1, h: 1 },
    frontF: 0.93,
    backF: 0.66,
    charH: 80,
    buttons: {},
    card: null,
    objective: null
  };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function update(w, h) {
    var safe = GFE.safe || { top: 0, right: 0, bottom: 0, left: 0 };
    var game = GFE.game;
    var screen = game ? game.screen : 'title';
    var portrait = h > w * 1.05;
    var short = h < 500;
    var hudH = portrait ? 132 : (short ? 70 : 98);
    var controlsH = portrait ? Math.min(210, Math.max(156, h * 0.23)) : (short ? 76 : 108);
    var left = Math.max(56, safe.left + 8);
    var rightPad = Math.max(10, safe.right + 8);
    var top = safe.top + (screen === 'title' ? 0 : hudH);
    var bottomChrome = screen === 'play' ? controlsH : 0;
    var sceneH = h - top - safe.bottom - bottomChrome;
    if (screen === 'play' && sceneH < 110) {
      var budget = Math.max(80, h - safe.top - safe.bottom - 110);
      var scale = clamp(budget / (hudH + controlsH), 0.5, 1);
      hudH *= scale;
      controlsH *= scale;
      top = safe.top + hudH;
      sceneH = h - top - safe.bottom - controlsH;
    }
    var scene = {
      x: left,
      y: screen === 'title' ? safe.top + 8 : top,
      w: Math.max(40, w - left - rightPad),
      h: Math.max(40, screen === 'title' ? h - safe.top - safe.bottom - 16 : sceneH)
    };
    var charH = clamp(Math.min(scene.w * 0.36, scene.h * 0.42), 64, 230);

    layout.objective = null;
    var buttons = {};
    buttons.mute = {
      x: w - safe.right - 54,
      y: safe.top + 8,
      w: 46,
      h: 40
    };

    if (screen === 'play') {
      var bandTop = scene.y + scene.h;
      var objH = portrait ? 36 : 26;
      layout.objective = {
        x: 12,
        y: bandTop + 4,
        w: w - 24,
        h: objH
      };
      var gap = 8;
      var btnH = Math.max(48, controlsH - objH - 16);
      var btnW = Math.min(170, (w - 28 - gap * 2) / 3);
      var total = btnW * 3 + gap * 2;
      var x0 = (w - total) / 2;
      var btnY = bandTop + objH + 6;
      if (btnY + btnH > h - safe.bottom - 4) {
        btnH = Math.max(44, h - safe.bottom - 4 - btnY);
      }
      buttons.left = { x: x0, y: btnY, w: btnW, h: btnH };
      buttons.action = { x: x0 + btnW + gap, y: btnY, w: btnW, h: btnH };
      buttons.right = { x: x0 + (btnW + gap) * 2, y: btnY, w: btnW, h: btnH };
    }

    if (screen === 'title') {
      var bw = Math.min(w - 48, 440);
      var bh = clamp(h * 0.09, 56, 84);
      buttons.start = {
        x: (w - bw) / 2,
        y: h - safe.bottom - bh - (portrait ? 28 : 18),
        w: bw,
        h: bh
      };
    }

    var card = null;
    if (screen === 'end') {
      var cw = Math.min(500, w - 28);
      var ch = Math.min(short ? 320 : 460, h - safe.top - safe.bottom - 20);
      card = {
        x: (w - cw) / 2,
        y: Math.max(safe.top + 10, (h - ch) / 2),
        w: cw,
        h: ch
      };
      var rbw = Math.min(cw - 48, 320);
      var rbh = clamp(ch * 0.16, 48, 70);
      buttons.restart = {
        x: card.x + (cw - rbw) / 2,
        y: card.y + ch - rbh - 16,
        w: rbw,
        h: rbh
      };
    }

    layout.ready = true;
    layout.w = w;
    layout.h = h;
    layout.portrait = portrait;
    layout.short = short;
    layout.safe = safe;
    layout.hudH = hudH;
    layout.controlsH = controlsH;
    layout.scene = scene;
    layout.charH = charH;
    layout.buttons = buttons;
    layout.card = card;
    GFE.layout = layout;
    return layout;
  }

  layout.toPx = function (fx, fy) {
    return {
      x: layout.scene.x + fx * layout.scene.w,
      y: layout.scene.y + fy * layout.scene.h
    };
  };

  layout.headF = function () {
    return layout.frontF - (layout.charH * 0.8) / layout.scene.h;
  };

  layout.handF = function () {
    return layout.frontF - (layout.charH * 0.42) / layout.scene.h;
  };

  layout.pointIn = function (px, py, r) {
    return !!r && px >= r.x && py >= r.y && px <= r.x + r.w && py <= r.y + r.h;
  };

  GFE.layout = layout;
  GFE.updateLayout = update;
})(window.GFE = window.GFE || {});

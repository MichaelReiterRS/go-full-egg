'use strict';
(function (GFE) {
  var INK = '#1c1a17';
  var PAPER = '#f6f1e3';

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function paint(ctx, fill, lw) {
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }

  function markerText(ctx, text, x, y, opt) {
    opt = opt || {};
    var size = opt.size || 28;
    var fontName = opt.display
      ? '"Permanent Marker", "Patrick Hand", cursive'
      : '"Patrick Hand", "Comic Sans MS", "Segoe Print", cursive';
    ctx.save();
    ctx.translate(x, y);
    if (opt.rot) ctx.rotate(opt.rot);
    ctx.font = '400 ' + size + 'px ' + fontName;
    ctx.textAlign = opt.align || 'center';
    ctx.textBaseline = opt.baseline || 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    var lw = Math.max(2, size * (opt.display ? 0.075 : 0.09));
    if (opt.stroke !== false) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = opt.ink || INK;
      ctx.strokeText(text, 0, 0);
    }
    ctx.fillStyle = opt.color || '#ff4d93';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function fitSize(ctx, text, maxW, size, display) {
    var fontName = display
      ? '"Permanent Marker", "Patrick Hand", cursive'
      : '"Patrick Hand", "Comic Sans MS", cursive';
    var s = size;
    while (s > 11) {
      ctx.font = '400 ' + s + 'px ' + fontName;
      if (ctx.measureText(text).width <= maxW) return s;
      s -= 1;
    }
    return s;
  }

  function markerWord(ctx, letters, x, y, size) {
    ctx.save();
    ctx.font = '400 ' + size + 'px "Permanent Marker", "Patrick Hand", cursive';
    var gap = size * 0.05;
    var widths = [];
    var total = 0;
    for (var i = 0; i < letters.length; i++) {
      var wch = ctx.measureText(letters[i][0]).width;
      widths.push(wch);
      total += wch;
    }
    total += gap * (letters.length - 1);
    var cx = x - total / 2;
    for (var j = 0; j < letters.length; j++) {
      markerText(ctx, letters[j][0], cx + widths[j] / 2, y, {
        size: size,
        color: letters[j][1],
        display: true,
        rot: (j % 2 === 0 ? -1 : 1) * 0.035
      });
      cx += widths[j] + gap;
    }
    ctx.restore();
  }

  function paper(ctx, w, h) {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(120, 168, 210, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    var gap = h < 500 ? 22 : 28;
    for (var y = 18; y < h; y += gap) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(214, 92, 92, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, 0);
    ctx.lineTo(50, h);
    ctx.stroke();
    for (var sy = 26; sy < h - 8; sy += 34) {
      ctx.strokeStyle = '#c5cad1';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(15, sy, 11, 0.4, Math.PI + 0.5, true);
      ctx.stroke();
      ctx.strokeStyle = '#e6e9ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(15, sy, 11, Math.PI + 0.5, 0.4, true);
      ctx.stroke();
      ctx.fillStyle = '#e7e2d4';
      ctx.beginPath();
      ctx.arc(40, sy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b7ad96';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function drawCup(ctx, x, y, s, phase) {
    var lw = Math.max(1.5, s * 0.08);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.42, y - s * 0.55);
    ctx.lineTo(x + s * 0.42, y - s * 0.55);
    ctx.lineTo(x + s * 0.3, y + s * 0.5);
    ctx.lineTo(x - s * 0.3, y + s * 0.5);
    ctx.closePath();
    paint(ctx, '#f3d7a4', lw);
    if (phase === 'cracked' || phase === 'milked' || phase === 'ready') {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.34, y - s * 0.18);
      ctx.lineTo(x + s * 0.34, y - s * 0.18);
      ctx.lineTo(x + s * 0.28, y + s * 0.38);
      ctx.lineTo(x - s * 0.28, y + s * 0.38);
      ctx.closePath();
      var fill = phase === 'cracked' ? '#ffe14a' : (phase === 'milked' ? '#f7f1c8' : '#e7c27a');
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (phase === 'ready') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.02, y - s * 0.55);
    ctx.lineTo(x + s * 0.08, y - s * 1.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.08, y - s * 1.35);
    ctx.lineTo(x + s * 0.72, y - s * 0.95);
    ctx.lineTo(x + s * 0.08, y - s * 0.78);
    ctx.closePath();
    paint(ctx, '#b15cff', lw);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = Math.max(1, lw * 0.6);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.18, y - s * 0.3);
    ctx.lineTo(x - s * 0.12, y + s * 0.2);
    ctx.stroke();
  }

  function drawEggShape(ctx, x, y, s, rot) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.42, s * 0.55, 0, 0, Math.PI * 2);
    paint(ctx, '#fff6d2', Math.max(1.5, s * 0.08));
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.12, -s * 0.16, s * 0.1, s * 0.16, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHost(ctx, x, y, h, opt) {
    var facing = opt.facing || 1;
    var lw = Math.max(2, h * 0.018);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    ctx.rotate(opt.lean || 0);
    var bob = Math.sin(opt.walk || 0) * h * 0.02;
    ctx.translate(0, bob);
    ctx.fillStyle = 'rgba(40, 30, 20, 0.13)';
    ctx.beginPath();
    ctx.ellipse(0, 4, h * 0.18, h * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();

    var swing = Math.sin(opt.walk || 0);
    function leg(side, ang) {
      ctx.save();
      ctx.translate(side * h * 0.06, -h * 0.34);
      ctx.rotate(ang);
      roundRect(ctx, -h * 0.045, 0, h * 0.09, h * 0.3, h * 0.03);
      paint(ctx, '#3a5fad', lw);
      roundRect(ctx, -h * 0.055, h * 0.26, h * 0.13, h * 0.07, h * 0.02);
      paint(ctx, '#e23b3b', lw);
      ctx.fillStyle = '#fff';
      roundRect(ctx, -h * 0.055, h * 0.29, h * 0.13, h * 0.018, 1);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(-h * 0.01, h * 0.3, h * 0.03, h * 0.012, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    leg(-1, swing * 0.45);
    leg(1, -swing * 0.45);

    roundRect(ctx, -h * 0.13, -h * 0.6, h * 0.26, h * 0.3, h * 0.06);
    paint(ctx, '#2f6bff', lw);
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = lw * 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.56);
    ctx.lineTo(0, -h * 0.34);
    ctx.stroke();

    ctx.save();
    ctx.translate(h * 0.13, -h * 0.52);
    ctx.rotate(0.35 + swing * 0.08);
    roundRect(ctx, -h * 0.035, 0, h * 0.07, h * 0.16, h * 0.03);
    paint(ctx, '#ffc39a', lw);
    ctx.restore();
    if (opt.phase === 'egg') drawEggShape(ctx, h * 0.28, -h * 0.42, h * 0.2, 0.2);
    else drawCup(ctx, h * 0.3, -h * 0.34, h * 0.28, opt.phase || 'empty');

    ctx.save();
    ctx.translate(-h * 0.12, -h * 0.54);
    ctx.rotate(-0.8 + Math.sin((opt.walk || 0) + 1) * 0.1);
    roundRect(ctx, -h * 0.03, 0, h * 0.06, h * 0.16, h * 0.03);
    paint(ctx, '#ffc39a', lw);
    ctx.restore();

    var hy = -h * 0.74;
    var hr = h * 0.16;
    var spikes = [-1.15, -0.72, -0.28, 0.16, 0.58, 1.02, 1.4];
    for (var i = 0; i < spikes.length; i++) {
      var bx = spikes[i] * hr * 0.72;
      var by = hy - hr * 0.72;
      var tipY = by - hr * (0.95 + (i % 2) * 0.38);
      var tipX = bx + (i - 3) * hr * 0.06;
      ctx.beginPath();
      ctx.moveTo(bx - hr * 0.22, by);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(bx + hr * 0.22, by + hr * 0.08);
      ctx.closePath();
      paint(ctx, '#ffd23a', lw);
    }

    ctx.beginPath();
    ctx.arc(0, hy, hr, 0, Math.PI * 2);
    paint(ctx, '#ffc39a', lw);
    ctx.fillStyle = '#ff9eb8';
    ctx.beginPath();
    ctx.ellipse(-hr * 0.55, hy + hr * 0.25, hr * 0.16, hr * 0.1, 0, 0, Math.PI * 2);
    ctx.ellipse(hr * 0.55, hy + hr * 0.25, hr * 0.16, hr * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();

    function eye(ex) {
      ctx.beginPath();
      ctx.ellipse(ex, hy - hr * 0.08, hr * 0.34, hr * 0.4, 0, 0, Math.PI * 2);
      paint(ctx, '#fff', lw * 0.8);
      ctx.beginPath();
      ctx.arc(ex, hy, hr * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = '#3dce55';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex, hy + hr * 0.02, hr * 0.09, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex - hr * 0.06, hy - hr * 0.08, hr * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
    eye(-hr * 0.38);
    eye(hr * 0.38);
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.7;
    ctx.beginPath();
    ctx.moveTo(-hr * 0.62, hy - hr * 0.55);
    ctx.quadraticCurveTo(-hr * 0.38, hy - hr * 0.75, -hr * 0.12, hy - hr * 0.5);
    ctx.moveTo(hr * 0.62, hy - hr * 0.55);
    ctx.quadraticCurveTo(hr * 0.38, hy - hr * 0.75, hr * 0.12, hy - hr * 0.5);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, hy + hr * 0.42, hr * 0.55, hr * 0.38, 0, 0.15, Math.PI - 0.15);
    ctx.fillStyle = '#2a1a1a';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.7;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    for (var t = -2; t <= 2; t++) {
      roundRect(ctx, t * hr * 0.16 - hr * 0.06, hy + hr * 0.28, hr * 0.12, hr * 0.14, 1);
      ctx.fill();
    }
    if (opt.sweat) {
      ctx.beginPath();
      ctx.ellipse(hr * 0.95, hy - hr * 0.1, hr * 0.1, hr * 0.16, 0.4, 0, Math.PI * 2);
      paint(ctx, '#8fd4ff', lw * 0.6);
    }
    ctx.restore();
  }

  function drawChicken(ctx, x, y, size, opt) {
    var sit = opt.sit;
    var lw = Math.max(1.5, size * 0.06);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(opt.rot || 0);
    if (opt.facing) ctx.scale(opt.facing, 1);
    var bodyY = sit ? -size * 0.55 : 0;
    var flap = opt.flap || 0;
    if (!sit) {
      ctx.strokeStyle = '#e28a2a';
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-size * 0.1, size * 0.35);
      ctx.lineTo(-size * 0.2, size * 0.62);
      ctx.moveTo(size * 0.12, size * 0.35);
      ctx.lineTo(size * 0.22, size * 0.62);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(-size * 0.15, bodyY + size * 0.05, size * 0.55, size * 0.38, -0.2, 0, Math.PI * 2);
    paint(ctx, '#f4e2c4', lw);
    ctx.save();
    ctx.translate(size * 0.05, bodyY);
    ctx.rotate(-0.6 - flap * 0.8);
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.28, size * 0.16, 0, 0, Math.PI * 2);
    paint(ctx, '#a56a3a', lw);
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(size * 0.28, bodyY - size * 0.28, size * 0.28, size * 0.26, 0.2, 0, Math.PI * 2);
    paint(ctx, '#f7ead4', lw);
    ctx.fillStyle = '#e23b3b';
    ctx.beginPath();
    ctx.moveTo(size * 0.18, bodyY - size * 0.5);
    ctx.quadraticCurveTo(size * 0.28, bodyY - size * 0.78, size * 0.38, bodyY - size * 0.5);
    ctx.quadraticCurveTo(size * 0.48, bodyY - size * 0.7, size * 0.55, bodyY - size * 0.42);
    ctx.quadraticCurveTo(size * 0.4, bodyY - size * 0.4, size * 0.18, bodyY - size * 0.5);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.7;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size * 0.5, bodyY - size * 0.28);
    ctx.lineTo(size * 0.78, bodyY - size * 0.18);
    ctx.lineTo(size * 0.5, bodyY - size * 0.12);
    ctx.closePath();
    paint(ctx, '#f0b429', lw);
    ctx.beginPath();
    ctx.arc(size * 0.34, bodyY - size * 0.34, size * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(size * 0.36, bodyY - size * 0.34, size * 0.035, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.fillStyle = '#e23b3b';
    ctx.beginPath();
    ctx.ellipse(size * 0.42, bodyY - size * 0.16, size * 0.06, size * 0.09, 0.5, 0, Math.PI * 2);
    ctx.fill();
    if (sit) {
      ctx.strokeStyle = '#e28a2a';
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-size * 0.05, bodyY + size * 0.28);
      ctx.lineTo(-size * 0.12, -size * 0.02);
      ctx.moveTo(size * 0.16, bodyY + size * 0.3);
      ctx.lineTo(size * 0.22, -size * 0.02);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPerson(ctx, x, y, h, look, bob) {
    var lw = Math.max(1.6, h * 0.02);
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.fillStyle = 'rgba(40,30,20,0.12)';
    ctx.beginPath();
    ctx.ellipse(0, 3, h * 0.16, h * 0.03, 0, 0, Math.PI * 2);
    ctx.fill();
    roundRect(ctx, -h * 0.1, -h * 0.36, h * 0.08, h * 0.32, 3);
    paint(ctx, '#35508f', lw);
    roundRect(ctx, h * 0.02, -h * 0.36, h * 0.08, h * 0.32, 3);
    paint(ctx, '#35508f', lw);
    roundRect(ctx, -h * 0.13, -h * 0.58, h * 0.26, h * 0.26, h * 0.05);
    paint(ctx, look.shirt, lw);
    ctx.save();
    ctx.translate(-h * 0.14, -h * 0.5);
    ctx.rotate(-2.2);
    roundRect(ctx, 0, 0, h * 0.06, h * 0.2, 3);
    paint(ctx, look.skin, lw);
    ctx.restore();
    ctx.save();
    ctx.translate(h * 0.14, -h * 0.5);
    ctx.rotate(2.2);
    roundRect(ctx, -h * 0.06, 0, h * 0.06, h * 0.2, 3);
    paint(ctx, look.skin, lw);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, -h * 0.72, h * 0.13, 0, Math.PI * 2);
    paint(ctx, look.skin, lw);
    ctx.beginPath();
    ctx.arc(0, -h * 0.84, h * 0.14, Math.PI, 0);
    ctx.fillStyle = look.hair;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.8;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-h * 0.05, -h * 0.74, h * 0.018, 0, Math.PI * 2);
    ctx.arc(h * 0.05, -h * 0.74, h * 0.018, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -h * 0.68, h * 0.04, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.restore();
  }

  function drawSpeakers(ctx, x, floorY, s, pulse) {
    var lw = Math.max(1.5, s * 0.035);
    var pop = 1 + pulse * 0.06;
    ctx.save();
    ctx.translate(x, floorY);
    ctx.scale(pop, pop);
    function cab(cx, cy, w, h) {
      roundRect(ctx, cx, cy, w, h, s * 0.04);
      paint(ctx, '#4b4f55', lw);
    }
    cab(-s * 0.72, -s * 0.7, s * 0.38, s * 0.7);
    cab(-s * 0.22, -s * 0.86, s * 0.44, s * 0.86);
    cab(s * 0.34, -s * 0.7, s * 0.38, s * 0.7);
    function cone(cx, cy, r) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      paint(ctx, '#2b2e33', lw);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = '#111';
      ctx.fill();
    }
    cone(-s * 0.53, -s * 0.38, s * 0.12);
    cone(s * 0.53, -s * 0.38, s * 0.12);
    cone(0, -s * 0.48, s * 0.14);
    ctx.fillStyle = '#9aa0a6';
    for (var i = 0; i < 3; i++) {
      roundRect(ctx, -s * 0.08, -s * 0.28 + i * s * 0.08, s * 0.16, s * 0.045, 2);
      ctx.fill();
    }
    if (pulse > 0.2) {
      markerText(ctx, pulse > 0.65 ? '♪' : '♫', s * 0.2, -s * 0.95, {
        size: s * 0.22,
        color: '#67c23a',
        display: true,
        rot: -0.2
      });
    }
    ctx.restore();
  }

  function drawCarton(ctx, x, y, s, label, hot) {
    var lw = Math.max(1.5, s * 0.05);
    ctx.save();
    ctx.translate(x, y);
    roundRect(ctx, -s * 0.28, -s, s * 0.56, s * 0.92, s * 0.06);
    paint(ctx, '#f7f7f2', lw);
    ctx.fillStyle = hot ? '#ff4d93' : '#2f6bff';
    ctx.fillRect(-s * 0.28, -s * 0.72, s * 0.56, s * 0.28);
    markerText(ctx, label, 0, -s * 0.56, { size: s * 0.16, color: '#fff', display: true, stroke: false });
    ctx.restore();
  }

  function drawBottle(ctx, x, y, s, hot) {
    var lw = Math.max(1.5, s * 0.05);
    ctx.save();
    ctx.translate(x, y);
    roundRect(ctx, -s * 0.08, -s * 1.05, s * 0.16, s * 0.28, s * 0.04);
    paint(ctx, '#d8d2c4', lw);
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, -s * 0.78);
    ctx.lineTo(s * 0.22, -s * 0.78);
    ctx.lineTo(s * 0.28, -s * 0.1);
    ctx.quadraticCurveTo(0, s * 0.08, -s * 0.28, -s * 0.1);
    ctx.closePath();
    paint(ctx, hot ? '#e39a3c' : '#c47a2b', lw);
    markerText(ctx, 'RUM', 0, -s * 0.4, { size: s * 0.16, color: '#fff6d2', display: true });
    ctx.restore();
  }

  function drawWorld(ctx, game, L) {
    var scene = L.scene;
    var t = game.overlayT;
    var back = L.toPx(0, L.backF);
    var front = L.toPx(0, L.frontF);
    var cfg = GFE.config;

    var lightsY = scene.y + scene.h * 0.08;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(scene.x + 10, lightsY);
    ctx.quadraticCurveTo(scene.x + scene.w * 0.5, lightsY + 16, scene.x + scene.w - 10, lightsY);
    ctx.stroke();
    var bulbColors = ['#ff4d93', '#67c23a', '#ffd84a', '#b15cff', '#2f6bff'];
    for (var b = 0; b < 9; b++) {
      var bx = scene.x + 20 + (scene.w - 40) * (b / 8);
      var by = lightsY + Math.sin((b / 8) * Math.PI) * 14;
      ctx.beginPath();
      ctx.arc(bx, by + 8, 5, 0, Math.PI * 2);
      ctx.fillStyle = bulbColors[b % bulbColors.length];
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    var sign = L.toPx(0.5, 0.2);
    roundRect(ctx, sign.x - Math.min(110, scene.w * 0.22), sign.y - 18, Math.min(220, scene.w * 0.44), 36, 6);
    paint(ctx, '#e7c27a', 2);
    markerText(ctx, "RUSTY'S", sign.x, sign.y, {
      size: fitSize(ctx, "RUSTY'S", Math.min(200, scene.w * 0.4), Math.min(28, scene.w * 0.05), true),
      color: '#e23b3b',
      display: true
    });

    var speakerAnchor = L.toPx(0.12, Math.max(0.34, L.backF - 0.28));
    drawSpeakers(ctx, speakerAnchor.x, speakerAnchor.y, Math.min(L.charH * 0.62, scene.w * 0.11), game.pulse || 0);

    var milkHot = game.player.phase === 'cracked';
    var rumHot = game.player.phase === 'milked';
    var milkPx = L.toPx(cfg.milkX, L.backF);
    var rumPx = L.toPx(cfg.rumX, L.backF);
    drawCarton(ctx, milkPx.x, milkPx.y, Math.min(54, L.charH * 0.34), 'MILK', milkHot);
    drawBottle(ctx, rumPx.x, rumPx.y, Math.min(52, L.charH * 0.32), rumHot);
    markerText(ctx, 'MILK', milkPx.x, milkPx.y - Math.min(70, L.charH * 0.42), {
      size: milkHot ? 18 : 14,
      color: milkHot ? '#ff4d93' : '#2f6bff',
      display: true,
      rot: -0.06
    });
    markerText(ctx, 'RUM', rumPx.x, rumPx.y - Math.min(72, L.charH * 0.46), {
      size: rumHot ? 18 : 14,
      color: rumHot ? '#ff4d93' : '#c47a2b',
      display: true,
      rot: 0.05
    });

    for (var di = 0; di < game.dancers.length; di++) {
      var d = game.dancers[di];
      var dp = L.toPx(d.x, L.frontF);
      var look = GFE.LOOKS[(d.look + 1) % GFE.LOOKS.length];
      var bob = Math.sin(t * 6 + d.phase) * 4;
      drawPerson(ctx, dp.x, dp.y, L.charH * 0.58, look, bob);
    }

    var counterL = L.toPx(0.7, L.backF);
    var counterR = L.toPx(0.98, L.backF);
    for (var gi = 0; gi < game.guests.length; gi++) {
      var g = game.guests[gi];
      var gp = L.toPx(g.x, L.backF);
      var gbob = Math.sin(t * 3 + g.slot) * 1.5;
      drawPerson(ctx, gp.x, gp.y, L.charH * 0.7, g.look, gbob);
    }
    var cTop = counterL.y - L.charH * 0.2;
    roundRect(ctx, counterL.x, cTop, Math.max(20, counterR.x - counterL.x), counterL.y - cTop + 6, 5);
    paint(ctx, '#c4844a', 2);
    ctx.strokeStyle = '#8a5a28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(counterL.x + 6, cTop + 8);
    ctx.lineTo(counterR.x - 6, cTop + 8);
    ctx.stroke();
    markerText(ctx, 'SERVE', (counterL.x + counterR.x) / 2, cTop - 12, {
      size: fitSize(ctx, 'SERVE', counterR.x - counterL.x, 16, true),
      color: '#fff6d2',
      display: true
    });

    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(scene.x + 6, front.y);
    ctx.lineTo(scene.x + scene.w - 6, front.y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90, 60, 30, 0.25)';
    ctx.lineWidth = 2;
    var plank = L.toPx(0, L.frontF + 0.035);
    ctx.beginPath();
    ctx.moveTo(scene.x + 6, plank.y);
    ctx.lineTo(scene.x + scene.w - 6, plank.y);
    ctx.stroke();

    var markX = nextMark(game);
    if (markX != null && game.screen === 'play') {
      var mp = L.toPx(markX, L.frontF);
      var pulseR = 14 + Math.sin(t * 6) * 3;
      ctx.strokeStyle = '#ff4d93';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(mp.x, mp.y - 2, pulseR, 0, Math.PI * 2);
      ctx.stroke();
      markerText(ctx, '▼', mp.x, mp.y - 28 - Math.sin(t * 6) * 3, {
        size: 16,
        color: '#ff4d93',
        display: true
      });
    }

    for (var si = 0; si < game.splats.length; si++) {
      var sp = game.splats[si];
      var spp = L.toPx(sp.x, sp.y);
      ctx.globalAlpha = clamp(sp.life / sp.max, 0, 1);
      ctx.fillStyle = '#ffe14a';
      ctx.beginPath();
      ctx.ellipse(spp.x, spp.y - 2, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (var ei = 0; ei < game.eggs.length; ei++) {
      var egg = game.eggs[ei];
      if (egg.resolved) continue;
      var ep = L.toPx(egg.x, egg.y);
      drawEggShape(ctx, ep.x, ep.y, Math.max(16, L.charH * 0.12), egg.t * 4);
      var lp = L.toPx(egg.landingX, L.frontF);
      ctx.strokeStyle = '#ff4d93';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ep.x, ep.y + 8);
      ctx.lineTo(lp.x, lp.y - 6);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    var p = game.player;
    var feet = L.toPx(p.x, L.frontF);
    var lean = game.chicken.mode === 'head' ? Math.sin(t * 14) * (game.wobble / 100) * 0.2 : 0;
    drawHost(ctx, feet.x, feet.y, L.charH, {
      facing: p.facing,
      walk: p.walk,
      phase: p.phase,
      lean: lean,
      sweat: game.wobble > 68 && game.chicken.mode === 'head'
    });

    var chickenSize = Math.max(28, L.charH * 0.34);
    if (game.chicken.mode === 'head') {
      var rot = Math.sin(t * 16) * (game.wobble / 100) * 0.75;
      drawChicken(ctx, feet.x + Math.sin(lean) * 6, feet.y - L.charH * 1.02, chickenSize, {
        sit: true,
        rot: rot,
        facing: p.facing,
        flap: game.chicken.flap
      });
    } else {
      var cp = L.toPx(game.chicken.x, game.chicken.y);
      drawChicken(ctx, cp.x, cp.y, chickenSize, {
        sit: false,
        rot: Math.sin(t * 10) * 0.2,
        facing: game.chicken.mode === 'return' ? 1 : (game.chicken.toX > game.player.x ? 1 : -1),
        flap: 0.8
      });
    }

    for (var fi = 0; fi < game.feathers.length; fi++) {
      var fth = game.feathers[fi];
      var fp = L.toPx(fth.x, fth.y);
      ctx.save();
      ctx.translate(fp.x, fp.y);
      ctx.rotate(fth.rot);
      ctx.globalAlpha = clamp(fth.life, 0, 1);
      ctx.fillStyle = '#f4e2c4';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    for (var gj = 0; gj < game.guests.length; gj++) {
      var guest = game.guests[gj];
      if (guest.leaving) continue;
      var gpos = L.toPx(guest.x, L.backF);
      var gh = L.charH * 0.7;
      var barW = 54;
      var barX = gpos.x - barW / 2;
      var barY = gpos.y - gh * 1.05;
      var ratio = clamp(guest.patience / guest.maxPatience, 0, 1);
      ctx.fillStyle = '#fff';
      roundRect(ctx, barX, barY, barW, 8, 3);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = ratio > 0.5 ? '#67c23a' : (ratio > 0.25 ? '#ffd84a' : '#ff4d93');
      roundRect(ctx, barX + 1, barY + 1, Math.max(0, (barW - 2) * ratio), 6, 2);
      ctx.fill();
      roundRect(ctx, gpos.x - 28, barY - 26, 56, 18, 8);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      markerText(ctx, 'NOG!', gpos.x, barY - 17, { size: 13, color: '#ff4d93', display: true });
    }

    if (game.chicken.mode !== 'head') {
      var bird = L.toPx(game.chicken.x, game.chicken.y);
      markerText(ctx, game.chicken.mode === 'perched' ? 'GRAB ME!' : 'WOO!', bird.x, bird.y - 36, {
        size: 16,
        color: '#ff4d93',
        display: true,
        rot: -0.08
      });
      markerText(ctx, 'CHICKEN FLEW OFF!', scene.x + scene.w * 0.55, scene.y + Math.max(28, scene.h * 0.3), {
        size: fitSize(ctx, 'CHICKEN FLEW OFF!', scene.w * 0.8, Math.min(36, scene.w * 0.07), true),
        color: '#ff4d93',
        display: true,
        rot: -0.04
      });
    }

    for (var n = 0; n < game.floaters.length; n++) {
      var fl = game.floaters[n];
      var flp = L.toPx(fl.x, fl.y);
      ctx.globalAlpha = clamp(fl.life / fl.max, 0, 1);
      markerText(ctx, fl.text, flp.x, flp.y, { size: 18, color: fl.color, display: true });
      ctx.globalAlpha = 1;
    }
  }

  function nextMark(game) {
    var cfg = GFE.config;
    if (game.chicken.mode === 'perched') return game.chicken.x;
    if (game.chicken.mode !== 'head') return null;
    if (game.player.phase === 'empty') {
      for (var i = 0; i < game.eggs.length; i++) {
        if (!game.eggs[i].resolved) return game.eggs[i].landingX;
      }
      return null;
    }
    if (game.player.phase === 'cracked') return cfg.milkX;
    if (game.player.phase === 'milked') return cfg.rumX;
    if (game.player.phase === 'ready') {
      var best = null;
      for (var g = 0; g < game.guests.length; g++) {
        if (!game.guests[g].leaving) best = game.guests[g];
      }
      return best ? best.x : cfg.guestX[0];
    }
    return null;
  }

  function drawHud(ctx, game, L) {
    var left = 62;
    var top = L.safe.top + 8;
    var right = L.buttons.mute.x - 8;
    var titleSize = fitSize(ctx, 'GO FULL EGG!', L.portrait ? 180 : 240, L.portrait ? 22 : 26, true);
    markerText(ctx, 'GO FULL EGG!', left, top + 14, {
      size: titleSize,
      color: '#67c23a',
      display: true,
      align: 'left',
      rot: -0.04
    });
    var clockSize = fitSize(ctx, game.clockText, 180, L.portrait ? 20 : 24, false);
    markerText(ctx, game.clockText, L.portrait ? left : L.w * 0.38, L.portrait ? top + 42 : top + 16, {
      size: clockSize,
      color: game.hurry ? '#e23b3b' : INK,
      align: 'left'
    });
    var tipText = 'TIPS $' + game.stats.tips;
    markerText(ctx, tipText, L.portrait ? left + 150 : L.w * 0.62, L.portrait ? top + 42 : top + 16, {
      size: fitSize(ctx, tipText, 140, L.portrait ? 20 : 24, true),
      color: '#2f9e32',
      display: true,
      align: 'left'
    });

    var recipeY = L.portrait ? top + 70 : top + 46;
    var recipe = [
      { name: 'EGG', on: game.player.phase === 'cracked' || game.player.phase === 'milked' || game.player.phase === 'ready' || game.player.phase === 'egg' },
      { name: 'MILK', on: game.player.phase === 'milked' || game.player.phase === 'ready' },
      { name: 'RUM', on: game.player.phase === 'ready' }
    ];
    for (var i = 0; i < recipe.length; i++) {
      var rx = left + i * 62;
      ctx.globalAlpha = recipe[i].on ? 1 : 0.45;
      markerText(ctx, recipe[i].on ? '● ' + recipe[i].name : '○ ' + recipe[i].name, rx, recipeY, {
        size: 14,
        color: recipe[i].on ? '#ff4d93' : INK,
        align: 'left',
        display: true
      });
      ctx.globalAlpha = 1;
    }

    var barX = left;
    var barY = L.portrait ? top + 96 : top + 70;
    var barW = Math.min(280, Math.max(80, right - left));
    if (!L.portrait) {
      barX = Math.min(L.w * 0.38, right - 160);
      barW = Math.min(220, right - barX);
    }
    markerText(ctx, game.chicken.mode === 'head' ? 'WOBBLE' : 'NO CHICKEN', barX, barY - 2, {
      size: 13,
      color: game.wobble > 75 ? '#ff4d93' : INK,
      align: 'left'
    });
    var labelW = 78;
    roundRect(ctx, barX + labelW, barY - 8, Math.max(20, barW - labelW), 14, 7);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    var fillW = Math.max(0, (barW - labelW - 4) * (game.wobble / 100));
    if (fillW > 0) {
      roundRect(ctx, barX + labelW + 2, barY - 6, fillW, 10, 5);
      ctx.fillStyle = game.wobble > 75 ? '#ff4d93' : (game.wobble > 40 ? '#ffd84a' : '#67c23a');
      ctx.fill();
    }
  }

  function drawButton(ctx, rect, label, fill, sub) {
    if (!rect) return;
    ctx.save();
    ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
    ctx.rotate(-0.02);
    roundRect(ctx, -rect.w / 2, -rect.h / 2, rect.w, rect.h, 14);
    paint(ctx, fill, 3);
    var size = fitSize(ctx, label, rect.w - 16, Math.min(28, rect.h * 0.38), true);
    markerText(ctx, label, 0, sub ? -6 : 0, { size: size, color: INK, display: true });
    if (sub) markerText(ctx, sub, 0, rect.h * 0.28, { size: 12, color: '#5c5346' });
    ctx.restore();
  }

  function drawControls(ctx, game, L) {
    var o = L.objective;
    if (o) {
      var size = fitSize(ctx, game.objectiveText, o.w - 8, L.portrait ? 18 : 16, false);
      markerText(ctx, game.objectiveText, o.x + o.w / 2, o.y + o.h / 2, {
        size: size,
        color: '#1c1a17'
      });
    }
    var verb = game.verb || 'WAIT';
    var fill = '#ffd84a';
    if (verb === 'MILK') fill = '#f7f7f2';
    else if (verb === 'RUM') fill = '#e7b15a';
    else if (verb === 'SERVE') fill = '#8fe07a';
    else if (verb === 'GRAB') fill = '#ff9ec4';
    else if (verb === 'CRACK') fill = '#ffe14a';
    drawButton(ctx, L.buttons.left, '◀', '#b8e986', 'A');
    drawButton(ctx, L.buttons.action, verb, fill, 'SPACE');
    drawButton(ctx, L.buttons.right, '▶', '#ffb3d1', 'D');
  }

  function drawMute(ctx, L) {
    var r = L.buttons.mute;
    if (!r) return;
    var muted = GFE.audio.isMuted();
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    paint(ctx, muted ? '#ffd0dc' : '#e7f6d4', 2);
    markerText(ctx, muted ? 'OFF' : 'SFX', r.x + r.w / 2, r.y + r.h / 2, {
      size: 13,
      color: INK,
      display: true
    });
  }

  function drawTitle(ctx, game, L) {
    var w = L.w;
    var h = L.h;
    var t = game.overlayT;
    var portrait = L.portrait;
    var short = L.short;
    var cx = portrait ? w * 0.5 : w * 0.36;
    markerText(ctx, 'GO FULL EGG!', cx, portrait ? 78 : 70, {
      size: fitSize(ctx, 'GO FULL EGG!', w * 0.8, portrait ? 34 : 42, true),
      color: '#67c23a',
      display: true,
      rot: -0.06
    });
    var nogSize = fitSize(ctx, 'NOG', w * 0.7, portrait ? 78 : (short ? 64 : 92), true);
    markerWord(ctx, [['N', '#ff4d93'], ['O', '#67c23a'], ['G', '#ff4d93']], cx, portrait ? 150 : (short ? 120 : 150), nogSize);
    var nightSize = nogSize * 0.72;
    markerWord(ctx, [
      ['N', '#67c23a'], ['I', '#ff4d93'], ['G', '#67c23a'], ['H', '#ff4d93'], ['T', '#67c23a']
    ], cx, (portrait ? 150 : (short ? 120 : 150)) + nogSize * 0.78, nightSize);
    var rustyY = (portrait ? 150 : (short ? 120 : 150)) + nogSize * 0.78 + nightSize * 0.85;
    markerText(ctx, "@ Rusty's", cx, rustyY, {
      size: fitSize(ctx, "@ Rusty's", w * 0.7, portrait ? 32 : 36, true),
      color: '#e2b000',
      display: true,
      rot: -0.03
    });

    if (!short) {
      var lines = [
        'Catch the egg. Crack it. Milk. Rum. Serve.',
        'Guests want a proper nog before they walk.',
        'Move wild or shove a dancer and the chicken bails.'
      ];
      var ly = rustyY + (portrait ? 36 : 32);
      for (var i = 0; i < lines.length; i++) {
        markerText(ctx, lines[i], portrait ? w * 0.5 : 70, ly + i * 22, {
          size: fitSize(ctx, lines[i], (portrait ? w * 0.9 : w * 0.48), 16, false),
          color: INK,
          align: portrait ? 'center' : 'left'
        });
      }
      if (portrait) {
        markerText(ctx, 'WE GOT RUM!', 64, h * 0.5, { size: 18, color: '#67c23a', display: true, rot: -0.1, align: 'left' });
        markerText(ctx, 'YES! PROPER NOG!', 64, h * 0.55, { size: 16, color: '#ff4d93', display: true, rot: 0.04, align: 'left' });
      } else {
        markerText(ctx, 'WE GOT RUM!', 90, h * 0.58, { size: 22, color: '#67c23a', display: true, rot: -0.1 });
        markerText(ctx, 'YES! PROPER NOG!', w * 0.32, h * 0.72, { size: 18, color: '#ff4d93', display: true, rot: 0.06 });
        markerText(ctx, 'AN ENTIRE EGG IN EVERY CUP!', w * 0.3, h * 0.8, {
          size: fitSize(ctx, 'AN ENTIRE EGG IN EVERY CUP!', w * 0.4, 16, false),
          color: '#7a5cff',
          rot: -0.03
        });
      }
    }

    var hostH = portrait ? Math.min(210, h * 0.26) : Math.min(250, h * 0.42);
    var hostX = portrait ? w * 0.68 : w * 0.78;
    var hostY = portrait ? h * 0.72 : h * 0.7;
    if (short) {
      hostH = Math.min(140, h * 0.4);
      hostX = w * 0.84;
      hostY = h * 0.62;
    }
    drawHost(ctx, hostX, hostY, hostH, {
      facing: 1,
      walk: t * 2,
      phase: 'ready',
      lean: Math.sin(t * 2) * 0.03
    });
    drawChicken(ctx, hostX, hostY - hostH * 1.02, hostH * 0.34, {
      sit: true,
      rot: Math.sin(t * 3) * 0.08,
      facing: 1,
      flap: (Math.sin(t * 4) > 0.6 ? 0.6 : 0)
    });
    if (!short) {
      drawSpeakers(ctx, portrait ? w * 0.22 : 120, portrait ? h * 0.78 : h * 0.78, portrait ? 70 : 90, 0.4 + Math.sin(t * 6) * 0.2);
    }

    var start = L.buttons.start;
    if (start) {
      var bob = Math.sin(t * 5) * 2;
      ctx.save();
      ctx.translate(0, bob);
      drawButton(ctx, start, 'START THE NIGHT', '#ffd84a', null);
      ctx.restore();
    }
    markerText(ctx, 'Arrows or A/D  ·  Space  ·  or the big buttons', w / 2, h - (L.safe.bottom + 8), {
      size: fitSize(ctx, 'Arrows or A/D  ·  Space  ·  or the big buttons', w - 70, 14, false),
      color: '#5c5346'
    });
  }

  function drawEnd(ctx, game, L) {
    ctx.fillStyle = 'rgba(246, 241, 227, 0.55)';
    ctx.fillRect(0, 0, L.w, L.h);
    var card = L.card;
    if (!card) return;
    ctx.save();
    ctx.translate(card.x + card.w / 2, card.y + card.h / 2);
    ctx.rotate(-0.012);
    roundRect(ctx, -card.w / 2, -card.h / 2, card.w, card.h, 16);
    ctx.fillStyle = PAPER;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();

    var y = card.y + 36;
    markerText(ctx, 'MIDNIGHT!', card.x + card.w / 2, y, {
      size: fitSize(ctx, 'MIDNIGHT!', card.w - 30, L.short ? 32 : 42, true),
      color: '#ff4d93',
      display: true,
      rot: -0.03
    });
    y += L.short ? 28 : 36;
    markerText(ctx, game.rankText || '', card.x + card.w / 2, y, {
      size: fitSize(ctx, game.rankText || 'HOST', card.w - 36, 18, true),
      color: '#67c23a',
      display: true
    });
    y += L.short ? 32 : 42;
    markerText(ctx, '$' + game.stats.tips + ' IN TIPS', card.x + card.w / 2, y, {
      size: fitSize(ctx, '$' + game.stats.tips + ' IN TIPS', card.w - 30, L.short ? 28 : 36, true),
      color: '#2f9e32',
      display: true
    });
    var lines = [
      'Served  ' + game.stats.served + '     Walked out  ' + game.stats.lost,
      'Eggs caught  ' + game.stats.caught + '     Smashed  ' + game.stats.smashed,
      'Chicken fly-offs  ' + game.stats.flyoffs + '     Best streak  ' + game.stats.bestStreak
    ];
    y += 28;
    for (var i = 0; i < lines.length; i++) {
      if (y > L.buttons.restart.y - 28) break;
      markerText(ctx, lines[i], card.x + card.w / 2, y, {
        size: fitSize(ctx, lines[i], card.w - 36, 16, false),
        color: INK
      });
      y += 24;
    }
    drawButton(ctx, L.buttons.restart, 'ONE MORE NIGHT', '#ffd84a', null);
  }

  function frame(ctx) {
    var game = GFE.game;
    var L = GFE.layout;
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    paper(ctx, L.w, L.h);
    if (game.screen === 'title') {
      drawTitle(ctx, game, L);
      drawMute(ctx, L);
      return;
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(L.scene.x, L.scene.y, L.scene.w, L.scene.h);
    ctx.clip();
    drawWorld(ctx, game, L);
    ctx.restore();
    drawHud(ctx, game, L);
    if (game.screen === 'play') drawControls(ctx, game, L);
    if (game.screen === 'end') drawEnd(ctx, game, L);
    drawMute(ctx, L);
  }

  GFE.drawFrame = frame;
})(window.GFE = window.GFE || {});

'use strict';
(function (GFE) {
  var INK = '#1c1a17';
  var PINK = '#f07ab0';
  var GREEN = '#6fcf5a';
  var CREAM = '#f6efe4';
  var HAIR = '#ffe14a';

  // Chicken feet sit on the hair, which is this far above the host's shoes.
  // Egg spawns use the same fraction of charH, so the egg still leaves the hen.
  var HAIR_TOP = 0.84;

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

  function ink(ctx, lw) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function fillInk(ctx, fill, lw) {
    ctx.fillStyle = fill;
    ctx.fill();
    ink(ctx, lw);
  }

  // Beige nog cup with a purple cocktail umbrella. Liquid tint follows the recipe.
  function drawCup(ctx, x, y, s, phase) {
    var lw = Math.max(1.6, s * 0.09);
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-s * 0.46, -s * 0.42);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.62, -s * 0.28, -s * 0.66);
    ctx.lineTo(s * 0.28, -s * 0.66);
    ctx.quadraticCurveTo(s * 0.5, -s * 0.62, s * 0.46, -s * 0.42);
    ctx.lineTo(s * 0.32, s * 0.48);
    ctx.quadraticCurveTo(0, s * 0.66, -s * 0.32, s * 0.48);
    ctx.closePath();
    fillInk(ctx, '#f3d7a6', lw);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.5, s * 0.34, s * 0.1, 0, 0, Math.PI * 2);
    fillInk(ctx, '#f8e6c4', lw * 0.8);
    var liquid = null;
    if (phase === 'cracked') liquid = '#ffe56a';
    else if (phase === 'milked') liquid = '#f7f3e4';
    else if (phase === 'ready' || phase === 'empty' || !phase) liquid = '#e8c48a';
    if (liquid && phase !== 'egg') {
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.46, s * 0.26, s * 0.07, 0, 0, Math.PI * 2);
      ctx.fillStyle = liquid;
      ctx.fill();
    }
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, -s * 0.3);
    ctx.quadraticCurveTo(-s * 0.16, s * 0.1, -s * 0.1, s * 0.28);
    ctx.lineTo(-s * 0.02, s * 0.22);
    ctx.quadraticCurveTo(-s * 0.08, 0, -s * 0.12, -s * 0.28);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(s * 0.02, -s * 0.58);
    ctx.lineTo(s * 0.06, -s * 1.28);
    ink(ctx, lw * 0.75);
    ctx.beginPath();
    ctx.moveTo(s * 0.06, -s * 1.28);
    ctx.quadraticCurveTo(s * 0.42, -s * 1.42, s * 0.7, -s * 1.02);
    ctx.quadraticCurveTo(s * 0.4, -s * 0.92, s * 0.06, -s * 0.86);
    ctx.closePath();
    fillInk(ctx, '#b15cff', lw * 0.85);
    ctx.beginPath();
    ctx.moveTo(s * 0.22, -s * 1.22);
    ctx.quadraticCurveTo(s * 0.36, -s * 1.16, s * 0.48, -s * 1.0);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = Math.max(1, lw * 0.35);
    ctx.stroke();
    ctx.restore();
  }

  function drawHost(ctx, x, y, h, opt) {
    opt = opt || {};
    var lw = Math.max(2.2, h * 0.03);
    var swing = Math.sin(opt.walk || 0);
    var lean = (opt.lean || 0) + ((opt.facing || 1) > 0 ? 0.03 : -0.03);
    ctx.save();
    ctx.translate(x, y + Math.abs(swing) * h * 0.012);
    ctx.rotate(lean * 0.35);

    ctx.fillStyle = 'rgba(40, 40, 50, 0.12)';
    ctx.beginPath();
    ctx.ellipse(0, h * 0.012, h * 0.2, h * 0.028, 0, 0, Math.PI * 2);
    ctx.fill();

    function leg(side, ang) {
      ctx.save();
      ctx.translate(side * h * 0.07, -h * 0.36);
      ctx.rotate(ang);
      roundRect(ctx, -h * 0.05, 0, h * 0.1, h * 0.3, h * 0.04);
      fillInk(ctx, '#7ec0f0', lw);
      ctx.beginPath();
      ctx.ellipse(side * h * 0.012, h * 0.14, h * 0.028, h * 0.1, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(40, 110, 180, 0.28)';
      ctx.fill();
      roundRect(ctx, -h * 0.055, h * 0.24, h * 0.11, h * 0.04, h * 0.015);
      fillInk(ctx, '#d7efff', lw * 0.7);
      roundRect(ctx, -h * 0.07, h * 0.275, h * 0.155, h * 0.07, h * 0.02);
      fillInk(ctx, '#e23b3b', lw);
      ctx.fillStyle = '#fff';
      roundRect(ctx, -h * 0.07, h * 0.325, h * 0.155, h * 0.02, 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(h * 0.03, h * 0.3, h * 0.028, h * 0.012, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    leg(-1, swing * 0.28);
    leg(1, -swing * 0.28);

    roundRect(ctx, -h * 0.15, -h * 0.58, h * 0.3, h * 0.26, h * 0.07);
    fillInk(ctx, '#2f6bff', lw);
    ctx.beginPath();
    ctx.ellipse(-h * 0.05, -h * 0.46, h * 0.07, h * 0.09, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 40, 140, 0.22)';
    ctx.fill();
    roundRect(ctx, -h * 0.2, -h * 0.57, h * 0.09, h * 0.12, h * 0.04);
    fillInk(ctx, '#2f6bff', lw * 0.85);
    roundRect(ctx, h * 0.11, -h * 0.57, h * 0.09, h * 0.11, h * 0.04);
    fillInk(ctx, '#2f6bff', lw * 0.85);

    ctx.save();
    ctx.translate(-h * 0.16, -h * 0.5);
    ctx.rotate(-0.5 + swing * 0.15);
    roundRect(ctx, -h * 0.03, 0, h * 0.06, h * 0.16, h * 0.03);
    fillInk(ctx, '#ffc49a', lw * 0.8);
    ctx.beginPath();
    ctx.arc(0, h * 0.17, h * 0.035, 0, Math.PI * 2);
    fillInk(ctx, '#ffc49a', lw * 0.7);
    ctx.restore();

    var hy = -h * 0.66;
    var hr = h * 0.13;
    ctx.beginPath();
    ctx.ellipse(0, hy - hr * 0.15, hr * 1.05, hr * 0.95, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(hr * 0.2, hy - hr * 0.2);
    ctx.closePath();
    fillInk(ctx, HAIR, lw * 0.7);
    var spikeBase = hy - hr * 0.85;
    var spikes = [
      [-1.25, 0.7, -0.14],
      [-0.95, 1.05, -0.1],
      [-0.62, 0.82, -0.04],
      [-0.32, 1.2, -0.02],
      [-0.02, 0.95, 0],
      [0.28, 1.32, 0.02],
      [0.55, 0.88, 0.04],
      [0.82, 1.15, 0.08],
      [1.12, 0.72, 0.12]
    ];
    for (var i = 0; i < spikes.length; i++) {
      var bx = spikes[i][0] * hr * 0.85;
      var by = spikeBase;
      var tipX = bx + spikes[i][2] * hr;
      var tipY = by - hr * spikes[i][1];
      var half = hr * 0.26;
      ctx.beginPath();
      ctx.moveTo(bx - half, by);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(bx + half, by);
      ctx.closePath();
      fillInk(ctx, HAIR, Math.max(1.4, lw * 0.5));
    }

    ctx.beginPath();
    ctx.arc(0, hy, hr, 0, Math.PI * 2);
    fillInk(ctx, '#ffc49a', lw);
    ctx.beginPath();
    ctx.ellipse(-hr * 0.35, hy + hr * 0.15, hr * 0.45, hr * 0.55, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(230, 140, 90, 0.16)';
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(-hr * 1.05, hy + hr * 0.05, hr * 0.16, hr * 0.22, -0.2, 0, Math.PI * 2);
    fillInk(ctx, '#ffc49a', lw * 0.7);
    ctx.beginPath();
    ctx.ellipse(hr * 1.05, hy + hr * 0.05, hr * 0.16, hr * 0.22, 0.2, 0, Math.PI * 2);
    fillInk(ctx, '#ffc49a', lw * 0.7);

    function eye(ex, dir) {
      var ey = hy - hr * 0.12;
      var rx = hr * 0.48;
      var ry = hr * 0.56;
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
      fillInk(ctx, '#fff', lw * 0.95);
      ctx.beginPath();
      ctx.arc(ex + dir * rx * 0.08, ey + ry * 0.06, rx * 0.62, 0, Math.PI * 2);
      ctx.fillStyle = '#3dce55';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + dir * rx * 0.12, ey + ry * 0.1, rx * 0.32, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex - rx * 0.18, ey - ry * 0.22, rx * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
    eye(-hr * 0.42, -1);
    eye(hr * 0.42, 1);

    ctx.strokeStyle = INK;
    ctx.lineWidth = lw * 0.7;
    ctx.beginPath();
    ctx.moveTo(-hr * 0.82, hy - hr * 0.72);
    ctx.quadraticCurveTo(-hr * 0.45, hy - hr * 0.98, -hr * 0.05, hy - hr * 0.7);
    ctx.moveTo(hr * 0.82, hy - hr * 0.72);
    ctx.quadraticCurveTo(hr * 0.45, hy - hr * 0.98, hr * 0.05, hy - hr * 0.7);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 120, 150, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-hr * 0.72, hy + hr * 0.28, hr * 0.16, hr * 0.1, 0, 0, Math.PI * 2);
    ctx.ellipse(hr * 0.72, hy + hr * 0.28, hr * 0.16, hr * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-hr * 0.82, hy + hr * 0.18);
    ctx.quadraticCurveTo(0, hy + hr * 1.25, hr * 0.82, hy + hr * 0.18);
    ctx.quadraticCurveTo(0, hy + hr * 0.55, -hr * 0.82, hy + hr * 0.18);
    ctx.closePath();
    fillInk(ctx, '#2a1c1c', lw * 0.7);
    var toothW = hr * 0.15;
    var teeth = 7;
    for (var t = 0; t < teeth; t++) {
      var tx = -hr * 0.58 + t * (hr * 1.16 / teeth);
      roundRect(ctx, tx + toothW * 0.12, hy + hr * 0.28, toothW * 0.72, hr * 0.28, 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.lineWidth = Math.max(1, lw * 0.28);
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    if (opt.sweat) {
      ctx.beginPath();
      ctx.ellipse(hr * 1.25, hy - hr * 0.2, hr * 0.1, hr * 0.16, 0.5, 0, Math.PI * 2);
      fillInk(ctx, '#8fd4ff', lw * 0.55);
    }

    var cupS = h * 0.2;
    ctx.save();
    ctx.translate(h * 0.2, -h * 0.46);
    ctx.rotate(0.35);
    roundRect(ctx, -h * 0.028, 0, h * 0.056, h * 0.12, h * 0.02);
    fillInk(ctx, '#ffc49a', lw * 0.75);
    ctx.restore();
    if (opt.phase === 'egg') {
      ctx.save();
      ctx.translate(h * 0.24, -h * 0.4);
      ctx.rotate(0.3);
      ctx.beginPath();
      ctx.ellipse(0, 0, h * 0.055, h * 0.07, 0, 0, Math.PI * 2);
      fillInk(ctx, '#fff6d2', lw * 0.7);
      ctx.restore();
    }
    drawCup(ctx, h * 0.26, -h * 0.34, cupS, opt.phase === 'egg' ? 'empty' : (opt.phase || 'ready'));
    ctx.beginPath();
    ctx.ellipse(h * 0.2, -h * 0.36, h * 0.035, h * 0.028, 0.4, 0, Math.PI * 2);
    fillInk(ctx, '#ffc49a', lw * 0.65);

    ctx.restore();
  }

  function henFace(ctx, hx, hy, r, lw, look) {
    ctx.beginPath();
    ctx.arc(hx, hy, r, 0, Math.PI * 2);
    fillInk(ctx, CREAM, lw);
    ctx.fillStyle = '#e23b3b';
    ctx.beginPath();
    ctx.arc(hx - r * 0.15, hy - r * 0.95, r * 0.38, 0, Math.PI * 2);
    ctx.arc(hx + r * 0.28, hy - r * 1.05, r * 0.42, 0, Math.PI * 2);
    ctx.arc(hx + r * 0.7, hy - r * 0.82, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ink(ctx, lw * 0.7);
    ctx.beginPath();
    ctx.moveTo(hx + r * 0.7, hy - r * 0.05);
    ctx.lineTo(hx + r * 1.25, hy + r * 0.12);
    ctx.lineTo(hx + r * 0.65, hy + r * 0.28);
    ctx.closePath();
    fillInk(ctx, '#f0a020', lw * 0.75);
    ctx.beginPath();
    ctx.ellipse(hx + r * 0.35, hy + r * 0.45, r * 0.22, r * 0.32, 0.4, 0, Math.PI * 2);
    fillInk(ctx, '#e23b3b', lw * 0.65);
    var ex = hx + look * r * 0.08;
    var ey = hy - r * 0.05;
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.55, 0, Math.PI * 2);
    fillInk(ctx, '#fff', lw * 0.85);
    ctx.beginPath();
    ctx.arc(ex + r * 0.1, ey + r * 0.06, r * 0.26, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ex - r * 0.08, ey - r * 0.1, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawChicken(ctx, x, y, size, opt) {
    opt = opt || {};
    var sit = !!opt.sit;
    var lw = Math.max(1.7, size * 0.055);
    var flap = opt.flap || 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(opt.rot || 0);
    if (!sit && opt.facing) ctx.scale(opt.facing, 1);

    if (sit) {
      ctx.strokeStyle = '#e09030';
      ctx.lineWidth = lw * 0.8;
      ctx.beginPath();
      ctx.moveTo(-size * 0.12, -size * 0.08);
      ctx.lineTo(-size * 0.28, 0);
      ctx.moveTo(-size * 0.18, 0);
      ctx.lineTo(-size * 0.08, 0);
      ctx.moveTo(size * 0.08, -size * 0.08);
      ctx.lineTo(size * 0.02, 0);
      ctx.lineTo(size * 0.16, 0);
      ctx.lineTo(size * 0.26, -size * 0.02);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(-size * 0.02, -size * 0.42, size * 0.48, size * 0.3, -0.08, 0, Math.PI * 2);
      fillInk(ctx, CREAM, lw);
      ctx.beginPath();
      ctx.ellipse(-size * 0.05, -size * 0.36, size * 0.28, size * 0.16, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-size * 0.42, -size * 0.4, size * 0.16, size * 0.12, 0.4, 0, Math.PI * 2);
      fillInk(ctx, '#f3e4cc', lw * 0.7);
      ctx.save();
      ctx.translate(size * 0.02, -size * 0.42);
      ctx.rotate(-0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.22, size * 0.13, 0, 0, Math.PI * 2);
      fillInk(ctx, '#c4894a', lw * 0.75);
      ctx.restore();
      henFace(ctx, size * 0.3, -size * 0.7, size * 0.22, lw, 1);
    } else {
      var lift = 0.7 + flap * 0.6;
      ctx.save();
      ctx.translate(-size * 0.15, -size * 0.02);
      ctx.rotate(-1.15 - lift * 0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.52, size * 0.16, 0, 0, Math.PI * 2);
      fillInk(ctx, '#c4894a', lw * 0.75);
      ctx.restore();
      ctx.save();
      ctx.translate(size * 0.15, -size * 0.02);
      ctx.rotate(1.15 + lift * 0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.52, size * 0.16, 0, 0, Math.PI * 2);
      fillInk(ctx, '#c4894a', lw * 0.75);
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.46, size * 0.28, -0.1, 0, Math.PI * 2);
      fillInk(ctx, CREAM, lw);
      ctx.beginPath();
      ctx.ellipse(-size * 0.05, size * 0.04, size * 0.24, size * 0.12, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fill();
      ctx.strokeStyle = '#e09030';
      ctx.lineWidth = lw * 0.7;
      ctx.beginPath();
      ctx.moveTo(-size * 0.08, size * 0.2);
      ctx.lineTo(-size * 0.16, size * 0.42);
      ctx.moveTo(size * 0.1, size * 0.22);
      ctx.lineTo(size * 0.18, size * 0.44);
      ctx.stroke();
      henFace(ctx, size * 0.34, -size * 0.22, size * 0.2, lw, 1);
    }
    ctx.restore();
  }

  function drawSpeakers(ctx, x, floorY, s, pulse) {
    var lw = Math.max(1.8, s * 0.04);
    var pop = 1 + (pulse || 0) * 0.07;
    ctx.save();
    ctx.translate(x, floorY);
    ctx.scale(pop, pop);
    function cab(cx, top, w, h) {
      roundRect(ctx, cx, top, w, h, s * 0.06);
      fillInk(ctx, '#8b9098', lw);
      roundRect(ctx, cx + w * 0.08, top + h * 0.08, w * 0.84, h * 0.84, s * 0.04);
      fillInk(ctx, '#5e646c', lw * 0.75);
    }
    function cone(cx, cy, r) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      fillInk(ctx, '#3c4148', lw * 0.8);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
      ctx.strokeStyle = '#2a2e33';
      ctx.lineWidth = Math.max(1, lw * 0.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = '#1a1c1f';
      ctx.fill();
      ctx.stroke();
    }
    var sideW = s * 0.42;
    var sideH = s * 0.78;
    var midW = s * 0.5;
    var midH = s * 0.98;
    cab(-s * 0.78, -sideH, sideW, sideH);
    cab(-midW / 2, -midH, midW, midH);
    cab(s * 0.36, -sideH, sideW, sideH);
    cone(-s * 0.57, -sideH * 0.48, s * 0.13);
    cone(s * 0.57, -sideH * 0.48, s * 0.13);
    cone(0, -midH * 0.62, s * 0.15);
    ctx.fillStyle = '#d5d8de';
    for (var k = 0; k < 2; k++) {
      ctx.beginPath();
      ctx.arc(-s * 0.08, -midH * 0.28 + k * s * 0.1, s * 0.035, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    roundRect(ctx, s * 0.02, -midH * 0.34, s * 0.16, s * 0.08, 2);
    fillInk(ctx, '#2e3238', 1.2);
    if (pulse > 0.25) {
      ctx.fillStyle = GREEN;
      ctx.font = '700 ' + Math.round(s * 0.16) + 'px "Patrick Hand", cursive';
      ctx.textAlign = 'center';
      ctx.fillText(pulse > 0.7 ? '♪' : '♫', s * 0.55, -sideH - s * 0.08);
    }
    ctx.restore();
  }

  GFE.art = {
    INK: INK,
    PINK: PINK,
    GREEN: GREEN,
    HAIR_TOP: HAIR_TOP,
    drawHost: drawHost,
    drawChicken: drawChicken,
    drawCup: drawCup,
    drawSpeakers: drawSpeakers
  };
})(window.GFE = window.GFE || {});

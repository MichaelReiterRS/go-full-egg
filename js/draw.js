'use strict';
(function (GFE) {
  var INK = '#1c1a17';
  var PAPER = '#f4f8fc';
  var PINK = '#f07ab0';
  var GREEN = '#6fcf5a';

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
    var fontName = opt.script
      ? '"Pacifico", "Patrick Hand", cursive'
      : (opt.display
        ? '"Luckiest Guy", "Patrick Hand", cursive'
        : '"Patrick Hand", "Comic Sans MS", cursive');
    ctx.save();
    ctx.translate(x, y);
    if (opt.rot) ctx.rotate(opt.rot);
    ctx.font = '400 ' + size + 'px ' + fontName;
    ctx.textAlign = opt.align || 'center';
    ctx.textBaseline = opt.baseline || 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    var lw = Math.max(opt.script ? 1.5 : 2, size * (opt.script ? 0.045 : opt.display ? 0.07 : 0.085));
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
      ? '"Luckiest Guy", "Patrick Hand", cursive'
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
    ctx.font = '400 ' + size + 'px "Luckiest Guy", "Patrick Hand", cursive';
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
    ctx.strokeStyle = 'rgba(120, 176, 214, 0.72)';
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
    GFE.art.drawCup(ctx, x, y, s, phase);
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
    opt = opt || {};
    var onHead = opt.chicken !== false;
    var name = 'host_idle';
    if (!onHead) name = 'host_nochicken';
    else if (opt.cheer) name = 'host_cheer';
    else if (opt.moving) name = (Math.floor((opt.walk || 0) / 1.7) % 2 === 0) ? 'host_walk' : 'host_idle';
    var bob = opt.moving ? Math.sin((opt.walk || 0) * 2) * Math.min(3, h * 0.015) : 0;
    GFE.drawSpriteFeet(ctx, name, x, y + bob, h * 1.22, (opt.facing || 1) < 0);
  }

  function drawChicken(ctx, x, y, size, opt) {
    opt = opt || {};
    if (opt.sit) return;
    var img = GFE.sprites && GFE.sprites.chicken_fly;
    var idle = GFE.sprites && GFE.sprites.host_idle;
    if (!img || !idle || !img.complete || !idle.naturalHeight || !img.naturalWidth) return;
    var dh = Math.max(36, size * 1.45);
    var dw = dh * (img.naturalWidth / img.naturalHeight);
    ctx.save();
    ctx.translate(x, y + Math.sin((opt.rot || 0) * 6) * 2);
    ctx.rotate((opt.rot || 0) * 0.35);
    if ((opt.facing || 1) < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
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
    GFE.art.drawSpeakers(ctx, x, floorY, s, pulse);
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
    markerText(ctx, "Rusty's", sign.x, sign.y, {
      size: fitSize(ctx, "Rusty's", Math.min(200, scene.w * 0.4), Math.min(30, scene.w * 0.055), false),
      color: '#e2b000',
      script: true
    });

    var speakerAnchor = L.toPx(0.065, L.backF);
    drawSpeakers(ctx, speakerAnchor.x, speakerAnchor.y, Math.min(L.charH * 0.72, scene.w * 0.072), game.pulse || 0);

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
    drawHost(ctx, feet.x, feet.y, L.charH, {
      facing: p.facing,
      walk: p.walk,
      moving: Math.abs(p.vx) > 0.03,
      cheer: !!(game.cheerUntil && game.overlayT < game.cheerUntil),
      chicken: game.chicken.mode === 'head'
    });

    if (game.chicken.mode !== 'head') {
      var cp = L.toPx(game.chicken.x, game.chicken.y);
      var airborne = game.chicken.mode === 'flying' || game.chicken.mode === 'return';
      var chickenSize = Math.max(34, L.charH * 0.46);
      drawChicken(ctx, cp.x, cp.y, chickenSize, {
        sit: false,
        rot: airborne ? Math.sin(t * 14) * 0.45 : Math.sin(t * 5) * 0.12,
        facing: game.chicken.mode === 'return' ? 1 : (game.chicken.toX > game.player.x ? 1 : -1)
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
    var titleSize = fitSize(ctx, 'GO FULL EGG!', L.portrait ? 200 : 260, L.portrait ? 22 : 26, false);
    markerText(ctx, 'GO FULL EGG!', left, top + 14, {
      size: titleSize,
      color: GREEN,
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
    var start = L.buttons.start;
    var cx = portrait ? w * 0.46 : w * 0.34;
    var top = (L.safe.top || 0) + (portrait ? 54 : 36);

    markerText(ctx, 'GO FULL EGG!', portrait ? 70 : 86, top + 8, {
      size: fitSize(ctx, 'GO FULL EGG!', portrait ? w * 0.55 : 280, portrait ? 26 : 32, false),
      color: GREEN,
      align: 'left',
      rot: -0.12
    });
    if (!portrait) {
      markerText(ctx, 'WE GOT RUM!', w * 0.62, top + 6, {
        size: 26,
        color: GREEN,
        rot: 0.08
      });
    }

    var nogSize = fitSize(ctx, 'NOG', portrait ? w * 0.78 : w * 0.42, portrait ? 86 : (short ? 60 : 100), true);
    var nogY = top + (portrait ? 78 : 78);
    markerWord(ctx, [['N', PINK], ['O', GREEN], ['G', PINK]], cx, nogY, nogSize);
    var nightSize = nogSize * 0.72;
    var nightY = nogY + nogSize * 0.78;
    markerWord(ctx, [
      ['N', GREEN], ['I', PINK], ['G', GREEN], ['H', PINK], ['T', GREEN]
    ], cx, nightY, nightSize);
    var rustyY = nightY + nightSize * 0.72;
    markerText(ctx, "@ Rusty's", cx, rustyY, {
      size: fitSize(ctx, "@ Rusty's", portrait ? w * 0.7 : 360, portrait ? 34 : 40, false),
      color: '#e2b000',
      script: true,
      rot: -0.04
    });

    if (!short) {
      markerText(ctx, 'LIKE, AN ENTIRE EGG IN EVERY CUP!', cx, rustyY + (portrait ? 28 : 32), {
        size: fitSize(ctx, 'LIKE, AN ENTIRE EGG IN EVERY CUP!', portrait ? w * 0.7 : 380, portrait ? 13 : 16, false),
        color: PINK,
        rot: -0.02
      });
    }

    var hostH = portrait ? Math.min(260, h * 0.3) : Math.min(270, h * 0.48);
    var hostX = portrait ? w * 0.72 : w * 0.8;
    var hostY = portrait ? h * 0.64 : h * 0.7;
    if (short) {
      hostH = Math.min(150, h * 0.46);
      hostX = w * 0.86;
      hostY = h * 0.58;
    }
    if (start && hostY > start.y - 8) hostY = start.y - 8;
    drawHost(ctx, hostX, hostY, hostH, {
      facing: 1,
      walk: t * 2,
      moving: false,
      cheer: false,
      chicken: true
    });

    if (!short) {
      var spX = portrait ? w * 0.24 : 150;
      var spY = start ? start.y - 8 : h * 0.84;
      drawSpeakers(ctx, spX, spY, portrait ? 78 : 100, 0.35 + Math.sin(t * 6) * 0.25);
      markerText(ctx, 'YES!', portrait ? 68 : 78, spY - (portrait ? 118 : 150), {
        size: portrait ? 22 : 28,
        color: GREEN,
        align: 'left',
        rot: -0.08
      });
      markerText(ctx, 'PROPER NOG!', portrait ? 68 : 78, spY - (portrait ? 92 : 118), {
        size: portrait ? 18 : 24,
        color: GREEN,
        align: 'left',
        rot: -0.04
      });
      if (!portrait) {
        markerText(ctx, 'REAL MILK', w * 0.58, h * 0.62, { size: 18, color: GREEN, rot: 0.06 });
        markerText(ctx, 'REAL EGG', w * 0.6, h * 0.68, { size: 18, color: GREEN, rot: 0.04 });
      } else {
        markerText(ctx, 'WE GOT RUM!', w * 0.3, rustyY + 56, { size: 16, color: GREEN, rot: -0.08 });
        markerText(ctx, 'REAL MILK', w * 0.42, h * 0.5, { size: 15, color: GREEN, rot: 0.08 });
        markerText(ctx, 'REAL EGG', w * 0.44, h * 0.54, { size: 15, color: GREEN, rot: 0.05 });
      }
    }

    if (start && !portrait && !short) {
      var how = 'Catch the egg, crack it, add milk and rum, serve.';
      markerText(ctx, how, start.x + start.w / 2, start.y - 18, {
        size: fitSize(ctx, how, start.w, 15, false),
        color: INK
      });
    }
    if (start) {
      ctx.save();
      ctx.translate(0, Math.sin(t * 5) * 2);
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

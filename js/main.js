'use strict';
(function (GFE) {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  function readSafe() {
    var el = document.getElementById('safe');
    if (!el || !window.getComputedStyle) return { top: 0, right: 0, bottom: 0, left: 0 };
    var cs = getComputedStyle(el);
    return {
      top: parseFloat(cs.paddingTop) || 0,
      right: parseFloat(cs.paddingRight) || 0,
      bottom: parseFloat(cs.paddingBottom) || 0,
      left: parseFloat(cs.paddingLeft) || 0
    };
  }

  function resize() {
    var w = window.innerWidth || document.documentElement.clientWidth || 800;
    var h = window.innerHeight || document.documentElement.clientHeight || 600;
    if (window.visualViewport) {
      w = window.visualViewport.width;
      h = window.visualViewport.height;
    }
    w = Math.max(1, Math.round(w));
    h = Math.max(1, Math.round(h));
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    GFE.safe = readSafe();
    GFE.view = { w: w, h: h, dpr: dpr };
    if (GFE.game) GFE.updateLayout(w, h);
  }

  function showError(err) {
    try {
      var w = GFE.view ? GFE.view.w : 400;
      var h = GFE.view ? GFE.view.h : 300;
      ctx.setTransform(GFE.view ? GFE.view.dpr : 1, 0, 0, GFE.view ? GFE.view.dpr : 1, 0, 0);
      ctx.fillStyle = '#f6f1e3';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#e23b3b';
      ctx.font = '20px sans-serif';
      ctx.fillText('Something cracked.', 24, 48);
      ctx.fillStyle = '#1c1a17';
      ctx.font = '14px sans-serif';
      var msg = (err && err.stack) ? err.stack : String(err);
      var lines = msg.split('\n').slice(0, 8);
      for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i].slice(0, 90), 24, 80 + i * 18);
    } catch (e2) {}
  }

  GFE.createGame();
  resize();
  window.addEventListener('resize', resize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);

  if (document.fonts && document.fonts.load) {
    document.fonts.load('42px "Luckiest Guy"').catch(function () {});
    document.fonts.load('32px Pacifico').catch(function () {});
    document.fonts.load('24px "Patrick Hand"').catch(function () {});
  }

  var last = performance.now();
  function loop(now) {
    var dt = Math.min(0.1, (now - last) / 1000);
    if (dt < 0) dt = 0;
    last = now;
    try {
      GFE.inputBegin();
      GFE.updateLayout(GFE.view.w, GFE.view.h);
      GFE.gameUpdate(dt);
      ctx.setTransform(GFE.view.dpr, 0, 0, GFE.view.dpr, 0, 0);
      GFE.drawFrame(ctx);
    } catch (err) {
      console.error(err);
      showError(err);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})(window.GFE = window.GFE || {});

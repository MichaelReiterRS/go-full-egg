'use strict';
(function (GFE) {
  var cfg = GFE.config;
  var nextId = 1;

  var LOOKS = [
    { shirt: '#ff4d93', hair: '#3a2a1a', skin: '#ffc39a' },
    { shirt: '#67c23a', hair: '#f2d15a', skin: '#f0c09a' },
    { shirt: '#7a5cff', hair: '#2c2c2c', skin: '#e8b090' },
    { shirt: '#ff8a3a', hair: '#6a3a22', skin: '#ffd0b0' },
    { shirt: '#3ecfdb', hair: '#4a2a6a', skin: '#f0b898' }
  ];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function create() {
    var game = {
      screen: 'title',
      paused: false,
      timeScale: 1,
      elapsed: 0,
      anim: 0,
      overlayT: 0,
      beatAcc: 0,
      beatIndex: 0,
      pulse: 0,
      spawnIn: cfg.GUEST_FIRST_SPAWN,
      wobble: 0,
      bumpCd: 0,
      nightSeconds: cfg.NIGHT_SECONDS,
      clockText: '11:57:30 PM',
      hurry: false,
      objectiveText: '',
      verb: 'WAIT',
      player: null,
      chicken: null,
      eggs: [],
      splats: [],
      feathers: [],
      floaters: [],
      guests: [],
      dancers: [],
      stations: {
        milk: cfg.milkX,
        rum: cfg.rumX,
        guestX: cfg.guestX.slice(),
        perchX: cfg.perchX.slice()
      },
      stats: emptyStats()
    };
    resetWorld(game);
    GFE.game = game;
    return game;
  }

  function emptyStats() {
    return {
      tips: 0,
      served: 0,
      lost: 0,
      laid: 0,
      caught: 0,
      smashed: 0,
      flyoffs: 0,
      streak: 0,
      bestStreak: 0
    };
  }

  function resetWorld(game) {
    game.player = {
      x: 0.16,
      vx: 0,
      facing: 1,
      phase: 'empty',
      dest: null,
      autoAct: false,
      lastDir: 0,
      walk: 0
    };
    game.chicken = {
      mode: 'head',
      x: 0.16,
      y: 0.4,
      fromX: 0.16,
      fromY: 0.4,
      toX: 0.12,
      toY: 0.28,
      flyT: 0,
      returnIn: 0,
      flap: 0
    };
    game.eggs = [];
    game.splats = [];
    game.feathers = [];
    game.floaters = [];
    game.guests = [];
    game.dancers = cfg.dancer.map(function (d) {
      return {
        base: d.base,
        amp: d.amp,
        freq: d.freq,
        phase: d.phase,
        look: d.look,
        x: d.base,
        bob: 0
      };
    });
    game.wobble = 0;
    game.bumpCd = 0;
    game.elapsed = 0;
    game.beatAcc = 0;
    game.beatIndex = 0;
    game.pulse = 0;
    game.spawnIn = cfg.GUEST_FIRST_SPAWN;
    game.stats = emptyStats();
    game.hurry = false;
    refreshReadout(game);
  }

  function beginNight(game) {
    resetWorld(game);
    game.screen = 'play';
    game.paused = false;
    game.nightSeconds = cfg.NIGHT_SECONDS;
    GFE.audio.party();
    if (GFE.updateLayout && GFE.view) GFE.updateLayout(GFE.view.w, GFE.view.h);
    refreshReadout(game);
  }

  function endNight(game) {
    if (game.screen !== 'play') return;
    game.screen = 'end';
    game.player.dest = null;
    game.player.autoAct = false;
    if (GFE.updateLayout && GFE.view) GFE.updateLayout(GFE.view.w, GFE.view.h);
  }

  function aboveHost(game) {
    var y = GFE.layout.headF() - 0.2;
    if (y < 0.05) y = 0.05;
    var x = game.player.x + 0.14;
    if (x > 0.88) x = game.player.x - 0.14;
    return { x: x, y: y };
  }

  function floater(game, text, x, y, color) {
    game.floaters.push({
      text: text,
      x: x,
      y: y,
      color: color || '#ff4d93',
      life: 1.05,
      max: 1.05
    });
    if (game.floaters.length > 14) game.floaters.shift();
  }

  function rankFor(stats) {
    if (stats.tips >= 280) return 'FULL EGG LEGEND';
    if (stats.tips >= 160) return 'PROPER NOG HERO';
    if (stats.tips >= 70) return "RUSTY'S HELPER";
    if (stats.served > 0) return 'WARM, BUT IT COUNTS';
    return 'THE CHICKEN SAW EVERYTHING';
  }

  function clockString(remain) {
    var secs = Math.max(0, remain);
    var now = 24 * 3600 - secs;
    if (secs <= 0) return '12:00:00 AM';
    var hh = Math.floor(now / 3600) % 24;
    var mm = Math.floor((now % 3600) / 60);
    var ss = Math.floor(now % 60);
    var ampm = hh >= 12 ? 'PM' : 'AM';
    var h12 = hh % 12;
    if (h12 === 0) h12 = 12;
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return h12 + ':' + pad(mm) + ':' + pad(ss) + ' ' + ampm;
  }

  function refreshReadout(game) {
    var remain = Math.max(0, game.nightSeconds - game.elapsed);
    game.clockText = clockString(remain);
    game.hurry = remain <= 10 && game.screen === 'play';
    game.verb = verbFor(game);
    game.objectiveText = objectiveFor(game);
    game.rankText = rankFor(game.stats);
  }

  function verbFor(game) {
    var c = game.chicken;
    var p = game.player;
    if (c.mode === 'perched' && Math.abs(p.x - c.x) < cfg.GRAB_RADIUS) return 'GRAB';
    if (p.phase === 'egg') return 'CRACK';
    if (p.phase === 'cracked') return 'MILK';
    if (p.phase === 'milked') return 'RUM';
    if (p.phase === 'ready') return 'SERVE';
    if (c.mode !== 'head') return 'GRAB';
    return 'WAIT';
  }

  function objectiveFor(game) {
    var c = game.chicken;
    var p = game.player;
    if (c.mode === 'flying') return 'THE CHICKEN IS MAKING A BREAK FOR IT';
    if (c.mode === 'return') return 'CHICKEN INCOMING — HOLD STILL';
    if (c.mode === 'perched') return 'CHASE THE CHICKEN  ·  OR WAIT ' + Math.ceil(c.returnIn) + 's';
    var eggLive = game.eggs.some(function (e) { return !e.resolved; });
    if (p.phase === 'empty' && eggLive) return 'CATCH THAT EGG — STAND ON THE MARK';
    if (p.phase === 'empty') return 'WAIT FOR THE BEAT. THE CHICKEN LAYS ON IT.';
    if (p.phase === 'egg') return 'CRACK THE EGG INTO THE CUP';
    if (p.phase === 'cracked') return 'WALK TO MILK AND POUR';
    if (p.phase === 'milked') return 'WALK TO THE RUM AND POUR';
    if (p.phase === 'ready') {
      var waiting = game.guests.some(function (g) { return !g.leaving; });
      return waiting ? 'SERVE THE GUEST AT THE COUNTER' : 'NOG IS READY — A GUEST IS ON THE WAY';
    }
    return 'GO FULL EGG';
  }

  function layEgg(game) {
    if (game.chicken.mode !== 'head') return;
    var layout = GFE.layout;
    if (!layout || !layout.scene || layout.scene.h < 10) return;
    var y0 = layout.headF();
    var y1 = layout.frontF - 0.008;
    var flight = 1.15;
    var g = 2.05;
    var vy = (y1 - y0 - 0.5 * g * flight * flight) / flight;
    var apexT = vy < 0 ? -vy / g : 0;
    var apexY = y0 + vy * apexT + 0.5 * g * apexT * apexT;
    if (apexY < 0.05) {
      g = 1.15;
      vy = (y1 - y0 - 0.5 * g * flight * flight) / flight;
    }
    var travel = 0.11 + (game.wobble / 100) * 0.24;
    var sign = 1;
    if (game.wobble > 52 && Math.random() < (game.wobble - 52) / 70) sign = -1;
    var landing = clamp(game.player.x + travel * sign, cfg.PLAYER_MIN_X, cfg.PLAYER_MAX_X);
    var egg = {
      x0: game.player.x,
      y0: y0,
      x: game.player.x,
      y: y0,
      vx: (landing - game.player.x) / flight,
      vy: vy,
      g: g,
      flight: flight,
      landingX: landing,
      t: 0,
      resolved: false,
      golden: false
    };
    if (cfg.features.goldenEggs) GFE.systems.goldenEggs.decorate(game, egg);
    game.eggs.push(egg);
    game.stats.laid += 1;
    game.chicken.flap = 1;
    GFE.audio.cluck();
  }

  function catchEgg(game, egg) {
    egg.resolved = true;
    game.player.phase = 'egg';
    game.stats.caught += 1;
    var got = aboveHost(game);
    floater(game, 'GOT IT!', got.x, got.y, '#6fcf5a');
  }

  function smashEgg(game, egg) {
    egg.resolved = true;
    game.stats.smashed += 1;
    game.splats.push({ x: egg.x, y: GFE.layout.frontF, life: 0.9, max: 0.9 });
    var full = game.player.phase !== 'empty';
    floater(game, full ? 'HANDS FULL!' : 'SPLAT!', egg.x, GFE.layout.frontF - 0.05, '#e23b3b');
    GFE.audio.crack();
  }

  function burstFeathers(game, x, y) {
    for (var i = 0; i < 8; i++) {
      var a = (Math.PI * 2 * i) / 8;
      game.feathers.push({
        x: x,
        y: y,
        vx: Math.cos(a) * (0.08 + Math.random() * 0.08),
        vy: -0.15 - Math.random() * 0.2,
        life: 0.9,
        rot: Math.random() * 6
      });
    }
  }

  function flyOff(game) {
    var c = game.chicken;
    if (c.mode !== 'head') return;
    var options = cfg.perchX;
    var best = options[0];
    var bestD = -1;
    for (var i = 0; i < options.length; i++) {
      var d = Math.abs(options[i] - game.player.x);
      if (d > bestD) {
        bestD = d;
        best = options[i];
      }
    }
    c.mode = 'flying';
    c.fromX = game.player.x;
    c.fromY = GFE.layout.headF();
    c.toX = best;
    c.toY = best < 0.3 ? 0.42 : 0.2;
    c.x = c.fromX;
    c.y = c.fromY;
    c.flyT = 0;
    c.returnIn = cfg.CHICKEN_RETURN_SEC;
    game.wobble = 100;
    game.stats.flyoffs += 1;
    burstFeathers(game, c.fromX, c.fromY);
    var bail = aboveHost(game);
    floater(game, 'BAIL!', bail.x, bail.y, '#f07ab0');
    GFE.audio.flap();
  }

  function recallChicken(game) {
    var c = game.chicken;
    if (c.mode !== 'perched' && c.mode !== 'flying') return;
    c.mode = 'return';
    c.fromX = c.x;
    c.fromY = c.y;
    c.flyT = 0;
    GFE.audio.flap();
  }

  function landChicken(game) {
    game.chicken.mode = 'head';
    game.wobble = 18;
    game.chicken.flap = 0.6;
    var backOn = aboveHost(game);
    floater(game, 'BACK ON!', backOn.x, backOn.y, '#6fcf5a');
  }

  function nearestGuest(game, x, radius) {
    var best = null;
    var bestD = radius;
    for (var i = 0; i < game.guests.length; i++) {
      var g = game.guests[i];
      if (g.leaving || g.arrived < 0.85) continue;
      var d = Math.abs(g.x - x);
      if (d <= bestD) {
        // Prefer the impatient one when both are in reach.
        if (!best || d < bestD - 0.01 || g.patience < best.patience) {
          best = g;
          bestD = d;
        }
      }
    }
    return best;
  }

  function serveGuest(game, guest) {
    var ratio = clamp(guest.patience / guest.maxPatience, 0, 1);
    var tip = Math.round(8 + ratio * 22);
    game.stats.streak += 1;
    if (game.stats.streak > 1) tip += (game.stats.streak - 1) * 2;
    if (game.stats.streak > game.stats.bestStreak) game.stats.bestStreak = game.stats.streak;
    game.stats.tips += tip;
    game.stats.served += 1;
    game.player.phase = 'empty';
    guest.leaving = true;
    guest.leaveT = 0;
    game.cheerUntil = game.overlayT + 1.15;
    floater(game, '+$' + tip, guest.x, GFE.layout.backF - 0.22, '#2f9e32');
    var nogPop = aboveHost(game);
    floater(game, 'PROPER NOG!', nogPop.x, nogPop.y, '#f07ab0');
    GFE.audio.ding();
    if (cfg.features.frenzyMeter) GFE.systems.frenzy.onServe(game);
  }

  function tryAction(game) {
    var p = game.player;
    var c = game.chicken;
    if ((c.mode === 'perched') && Math.abs(p.x - c.x) < cfg.GRAB_RADIUS) {
      recallChicken(game);
      return;
    }
    if (p.phase === 'egg') {
      p.phase = 'cracked';
      var crackAt = aboveHost(game);
      floater(game, 'CRACK!', crackAt.x, crackAt.y, '#ffe14a');
      GFE.audio.crack();
      return;
    }
    if (p.phase === 'cracked' && Math.abs(p.x - cfg.milkX) < cfg.STATION_RADIUS) {
      p.phase = 'milked';
      floater(game, 'MILK!', cfg.milkX, GFE.layout.backF - 0.16, '#f7f7f2');
      GFE.audio.pour(false);
      return;
    }
    if (p.phase === 'milked' && Math.abs(p.x - cfg.rumX) < cfg.STATION_RADIUS) {
      p.phase = 'ready';
      floater(game, 'RUM!', cfg.rumX, GFE.layout.backF - 0.16, '#c47a2b');
      GFE.audio.pour(true);
      return;
    }
    if (p.phase === 'ready') {
      var ready = true;
      if (cfg.features.specialCustomers) {
        var g0 = nearestGuest(game, p.x, cfg.SERVE_RADIUS);
        ready = g0 ? GFE.systems.specialCustomers.satisfied(g0, p.phase) : false;
      }
      if (ready) {
        var g = nearestGuest(game, p.x, cfg.SERVE_RADIUS);
        if (g) {
          serveGuest(game, g);
          return;
        }
      }
    }
    if (c.mode === 'perched') {
      var closer = aboveHost(game);
      floater(game, 'GET CLOSER!', closer.x, closer.y, '#f07ab0');
      return;
    }
    if (c.mode !== 'head') return;
    var hintAt = aboveHost(game);
    if (p.phase === 'empty') floater(game, 'NEED AN EGG', hintAt.x, hintAt.y, '#1c1a17');
    else if (p.phase === 'cracked') {
      floater(game, Math.abs(p.x - cfg.rumX) < cfg.STATION_RADIUS ? 'MILK FIRST!' : 'TO THE MILK!', hintAt.x, hintAt.y, '#f07ab0');
    } else if (p.phase === 'milked') floater(game, 'TO THE RUM!', hintAt.x, hintAt.y, '#c47a2b');
    else if (p.phase === 'ready') floater(game, 'TO THE COUNTER!', hintAt.x, hintAt.y, '#6fcf5a');
  }

  function spawnGuest(game) {
    var used = {};
    game.guests.forEach(function (g) { used[g.slot] = true; });
    var slot = -1;
    for (var i = 0; i < cfg.guestX.length; i++) {
      if (!used[i]) { slot = i; break; }
    }
    if (slot < 0) return;
    var look = LOOKS[(game.stats.served + game.stats.lost + slot) % LOOKS.length];
    var patience = cfg.GUEST_PATIENCE;
    if (game.elapsed > 80) patience = 16;
    else if (game.elapsed > 40) patience = 18;
    var guest = {
      id: nextId++,
      slot: slot,
      slotX: cfg.guestX[slot],
      x: 1.08,
      patience: patience,
      maxPatience: patience,
      look: look,
      leaving: false,
      leaveT: 0,
      arrived: 0,
      order: 'nog'
    };
    if (cfg.features.specialCustomers) GFE.systems.specialCustomers.decorateGuest(game, guest);
    game.guests.push(guest);
  }

  function updateChicken(game, dt) {
    var c = game.chicken;
    c.flap = Math.max(0, c.flap - dt * 2.2);
    if (c.mode === 'head') {
      c.x = game.player.x;
      c.y = GFE.layout.headF();
      return;
    }
    if (c.mode === 'flying' || c.mode === 'return') {
      var dur = c.mode === 'flying' ? cfg.CHICKEN_FLY_SEC : 0.75;
      c.flyT += dt / dur;
      var t = clamp(c.flyT, 0, 1);
      var ease = t * t * (3 - 2 * t);
      var targetX = c.mode === 'return' ? game.player.x : c.toX;
      var targetY = c.mode === 'return' ? GFE.layout.headF() : c.toY;
      c.x = c.fromX + (targetX - c.fromX) * ease;
      c.y = c.fromY + (targetY - c.fromY) * ease - Math.sin(t * Math.PI) * 0.16;
      if (t >= 1) {
        if (c.mode === 'flying') {
          c.mode = 'perched';
          c.x = c.toX;
          c.y = c.toY;
          c.returnIn = cfg.CHICKEN_RETURN_SEC;
        } else {
          landChicken(game);
        }
      }
      return;
    }
    if (c.mode === 'perched') {
      c.returnIn -= dt;
      if (c.returnIn <= 0) recallChicken(game);
    }
  }

  function updateWobble(game, dt, dir, speedBefore) {
    var p = game.player;
    var w = cfg.wobble;
    if (game.chicken.mode !== 'head') return;
    var speedRatio = cfg.PLAYER_MAX_SPEED > 0 ? Math.abs(p.vx) / cfg.PLAYER_MAX_SPEED : 0;
    if (speedRatio > w.sprintAt) game.wobble += (speedRatio - w.sprintAt) * w.sprintGain * dt;
    else game.wobble -= (w.sprintAt - speedRatio) * w.coastDecay * dt;
    if (dir !== 0 && p.lastDir !== 0 && dir !== p.lastDir && speedBefore > w.reverseMinSpeed) {
      game.wobble += w.reverseSpike;
    }
    if (dir !== 0) p.lastDir = dir;
    game.bumpCd = Math.max(0, game.bumpCd - dt);
    if (game.bumpCd <= 0 && speedRatio > w.bumpMinSpeed) {
      for (var i = 0; i < game.dancers.length; i++) {
        if (Math.abs(game.dancers[i].x - p.x) < w.bumpRadius) {
          game.wobble += w.bumpSpike;
          game.bumpCd = w.bumpCooldown;
          var hey = aboveHost(game);
          floater(game, 'HEY!', hey.x, hey.y, '#f07ab0');
          GFE.audio.bump();
          break;
        }
      }
    }
    game.wobble = clamp(game.wobble, 0, 100);
    if (game.wobble >= 100) flyOff(game);
  }

  function tick(game, dt) {
    var input = GFE.input;
    var p = game.player;
    var features = cfg.features;

    if (input.tap != null) {
      p.dest = clamp(input.tap, cfg.PLAYER_MIN_X, cfg.PLAYER_MAX_X);
      p.autoAct = true;
      input.tap = null;
    }

    var dir = 0;
    if (input.left && !input.right) dir = -1;
    else if (input.right && !input.left) dir = 1;

    var arrived = false;
    if (dir !== 0) {
      p.dest = null;
      p.autoAct = false;
    } else if (p.dest != null) {
      var dx = p.dest - p.x;
      if (Math.abs(dx) <= 0.012) {
        p.x = p.dest;
        p.dest = null;
        arrived = true;
      } else dir = Math.sign(dx);
    }

    var speedMul = features.rumMeter ? GFE.systems.rumMeter.speedMul(game) : 1;
    var speedBefore = cfg.PLAYER_MAX_SPEED > 0 ? Math.abs(p.vx) / cfg.PLAYER_MAX_SPEED : 0;
    var targetV = dir * cfg.PLAYER_MAX_SPEED * speedMul;
    var blend = clamp(cfg.PLAYER_ACCEL * dt, 0, 1);
    p.vx += (targetV - p.vx) * blend;
    if (Math.abs(p.vx) < 0.002) p.vx = 0;
    p.x = clamp(p.x + p.vx * dt, cfg.PLAYER_MIN_X, cfg.PLAYER_MAX_X);
    if (p.vx > 0.02) p.facing = 1;
    else if (p.vx < -0.02) p.facing = -1;
    p.walk += Math.abs(p.vx) * dt * 14;

    updateWobble(game, dt, dir, speedBefore);
    if (features.rumMeter) GFE.systems.rumMeter.update(game, dt);

    for (var di = 0; di < game.dancers.length; di++) {
      var d = game.dancers[di];
      d.bob += dt;
      d.x = d.base + Math.sin(game.elapsed * d.freq + d.phase) * d.amp;
    }

    updateChicken(game, dt);

    game.beatAcc += dt;
    var every = cfg.EGG_EVERY_BEATS * (features.frenzyMeter ? GFE.systems.frenzy.eggIntervalMul() : 1);
    while (game.beatAcc >= cfg.BEAT_SEC) {
      game.beatAcc -= cfg.BEAT_SEC;
      game.beatIndex += 1;
      game.pulse = 1;
      GFE.audio.beat(game.beatIndex);
      if (features.bassDrops) GFE.systems.bassDrops.onBeat(game, game.beatIndex);
      var first = cfg.FIRST_EGG_BEAT;
      if (game.beatIndex === first || (game.beatIndex > first && (game.beatIndex - first) % every === 0)) {
        layEgg(game);
      }
    }

    var handF = GFE.layout.handF();
    for (var ei = game.eggs.length - 1; ei >= 0; ei--) {
      var egg = game.eggs[ei];
      if (egg.resolved) {
        game.eggs.splice(ei, 1);
        continue;
      }
      var prevY = egg.y;
      egg.t += dt;
      var t = egg.t;
      egg.x = egg.x0 + egg.vx * t;
      egg.y = egg.y0 + egg.vy * t + 0.5 * egg.g * t * t;
      var falling = (egg.vy + egg.g * t) > 0;
      if (!egg.resolved && falling && prevY < handF && egg.y >= handF - 0.02 && p.phase === 'empty') {
        if (Math.abs(egg.x - p.x) < cfg.CATCH_RADIUS) catchEgg(game, egg);
      }
      if (!egg.resolved && t >= egg.flight) {
        egg.x = egg.landingX;
        egg.y = GFE.layout.frontF;
        if (p.phase === 'empty' && Math.abs(p.x - egg.landingX) < cfg.CATCH_RADIUS + 0.012) catchEgg(game, egg);
        else smashEgg(game, egg);
      }
    }

    game.spawnIn -= dt;
    var activeGuests = game.guests.filter(function (g) { return !g.leaving; }).length;
    if (game.spawnIn <= 0 && activeGuests < cfg.MAX_GUESTS) {
      spawnGuest(game);
      game.spawnIn = cfg.GUEST_SPAWN_GAP * (game.elapsed > 70 ? 0.75 : 1);
    }
    for (var gi = game.guests.length - 1; gi >= 0; gi--) {
      var guest = game.guests[gi];
      if (guest.leaving) {
        guest.leaveT += dt;
        guest.x += dt * 0.35;
        if (guest.leaveT > 0.7) game.guests.splice(gi, 1);
        continue;
      }
      if (guest.x > guest.slotX) {
        guest.x = Math.max(guest.slotX, guest.x - dt * 0.45);
      }
      guest.arrived = clamp(guest.arrived + dt * 2, 0, 1);
      if (guest.arrived >= 1 && Math.abs(guest.x - guest.slotX) < 0.01) {
        guest.patience -= dt;
        if (guest.patience <= 0) {
          guest.leaving = true;
          guest.leaveT = 0;
          game.stats.lost += 1;
          game.stats.streak = 0;
          floater(game, 'BYE!', guest.x, GFE.layout.backF - 0.2, '#e23b3b');
          GFE.audio.sad();
        }
      }
    }

    var want = false;
    if (arrived && p.autoAct) {
      p.autoAct = false;
      want = true;
    }
    if (input.action) want = true;
    if (want) {
      input.action = false;
      tryAction(game);
    }

    for (var fi = game.floaters.length - 1; fi >= 0; fi--) {
      game.floaters[fi].life -= dt;
      game.floaters[fi].y -= dt * 0.05;
      if (game.floaters[fi].life <= 0) game.floaters.splice(fi, 1);
    }
    for (var si = game.splats.length - 1; si >= 0; si--) {
      game.splats[si].life -= dt;
      if (game.splats[si].life <= 0) game.splats.splice(si, 1);
    }
    for (var fe = game.feathers.length - 1; fe >= 0; fe--) {
      var fth = game.feathers[fe];
      fth.life -= dt;
      fth.x += fth.vx * dt;
      fth.y += fth.vy * dt;
      fth.vy += dt * 0.35;
      fth.rot += dt * 6;
      if (fth.life <= 0) game.feathers.splice(fe, 1);
    }

    game.pulse = Math.max(0, game.pulse - dt * 3.2);
    if (features.frenzyMeter) GFE.systems.frenzy.update(game, dt);

    game.elapsed += dt;
    if (game.elapsed >= game.nightSeconds) endNight(game);
    refreshReadout(game);
  }

  function update(realDt) {
    var game = GFE.game;
    game.overlayT += realDt;
    if (game.screen === 'title') {
      if (GFE.input.start) beginNight(game);
      refreshReadout(game);
      return;
    }
    if (game.screen === 'end') {
      if (GFE.input.restart) beginNight(game);
      return;
    }
    if (game.paused) return;
    var scale = game.timeScale > 0 ? game.timeScale : 1;
    var remaining = Math.min(0.05, realDt) * scale;
    remaining = Math.min(remaining, 0.45);
    while (remaining > 0 && game.screen === 'play' && !game.paused) {
      var step = Math.min(0.033, remaining);
      tick(game, step);
      remaining -= step;
    }
    game.anim += realDt;
  }

  GFE.createGame = create;
  GFE.beginNight = beginNight;
  GFE.rankFor = rankFor;
  GFE.LOOKS = LOOKS;
  GFE.gameUpdate = update;
})(window.GFE = window.GFE || {});

import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = path.join(root, 'docs', 'screenshots');
mkdirSync(shots, { recursive: true });

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.md': 'text/markdown'
};

function startServer() {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      let rel = decodeURIComponent(url.pathname);
      if (rel === '/') rel = '/index.html';
      const file = path.join(root, rel);
      if (!file.startsWith(root)) {
        res.writeHead(403);
        res.end();
        return;
      }
      const data = await readFile(file);
      const ext = path.extname(file);
      res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream' });
      res.end(data);
    } catch (err) {
      res.writeHead(404);
      res.end('missing');
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function track(page, bucket) {
  page.on('pageerror', (err) => bucket.push('pageerror: ' + err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') bucket.push('console: ' + msg.text());
  });
}

async function readState(page) {
  return page.evaluate(() => {
    const g = window.GFE.game;
    const cfg = window.GFE.config;
    const near = (a, b, r) => Math.abs(a - b) < r;
    let egg = null;
    for (const e of g.eggs) if (!e.resolved) egg = e;
    let guest = null;
    for (const gst of g.guests) {
      if (gst.leaving || gst.arrived < 0.85) continue;
      if (!guest || gst.patience < guest.patience) guest = gst;
    }
    let target = g.player.x;
    let act = false;
    if (g.chicken.mode === 'perched') {
      target = g.chicken.x;
      act = near(g.player.x, g.chicken.x, cfg.GRAB_RADIUS);
    } else if (g.player.phase === 'empty' && egg) {
      target = egg.landingX;
    } else if (g.player.phase === 'egg') {
      act = true;
    } else if (g.player.phase === 'cracked') {
      target = cfg.milkX;
      act = near(g.player.x, cfg.milkX, cfg.STATION_RADIUS);
    } else if (g.player.phase === 'milked') {
      target = cfg.rumX;
      act = near(g.player.x, cfg.rumX, cfg.STATION_RADIUS);
    } else if (g.player.phase === 'ready') {
      target = guest ? guest.x : cfg.guestX[0];
      act = !!(guest && near(g.player.x, guest.x, cfg.SERVE_RADIUS));
    }
    return {
      screen: g.screen,
      phase: g.player.phase,
      x: g.player.x,
      target,
      act,
      chicken: g.chicken.mode,
      wobble: Math.round(g.wobble),
      stats: Object.assign({}, g.stats),
      clock: g.clockText,
      objective: g.objectiveText
    };
  });
}

async function release(page) {
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('KeyA');
  await page.keyboard.up('KeyD');
}

async function bounds(page) {
  return page.evaluate(() => {
    const L = window.GFE.layout;
    const bad = [];
    const rects = Object.assign({}, L.buttons);
    rects.scene = L.scene;
    if (L.objective) rects.objective = L.objective;
    if (L.card) rects.card = L.card;
    Object.keys(rects).forEach((name) => {
      const r = rects[name];
      if (!r) return;
      const overflow = r.x < -1 || r.y < -1 || r.x + r.w > L.w + 1 || r.y + r.h > L.h + 1;
      if (overflow) bad.push({ name, x: r.x, y: r.y, w: r.w, h: r.h });
    });
    const canvas = document.getElementById('game');
    const box = canvas.getBoundingClientRect();
    return {
      bad,
      w: L.w,
      h: L.h,
      screen: window.GFE.game.screen,
      canvas: { w: box.width, h: box.height },
      inner: { w: window.innerWidth, h: window.innerHeight },
      scroll: {
        w: document.documentElement.scrollWidth,
        h: document.documentElement.scrollHeight
      },
      dpr: window.devicePixelRatio,
      backing: { w: canvas.width, h: canvas.height }
    };
  });
}

function assertFit(info, label) {
  if (info.bad.length) {
    throw new Error(label + ' UI outside canvas ' + JSON.stringify(info.bad));
  }
  if (Math.abs(info.canvas.w - info.inner.w) > 2 || Math.abs(info.canvas.h - info.inner.h) > 2) {
    throw new Error(label + ' canvas does not match window ' + JSON.stringify(info));
  }
  if (info.scroll.w > info.inner.w + 2 || info.scroll.h > info.inner.h + 2) {
    throw new Error(label + ' page scrolls ' + JSON.stringify(info.scroll));
  }
}

async function shot(page, name) {
  const file = path.join(shots, name);
  await page.screenshot({ path: file });
  console.log('shot', name);
}

const server = await startServer();
const port = server.address().port;
const base = 'http://127.0.0.1:' + port + '/';
const errors = [];
const browser = await chromium.launch({ headless: true });

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  track(page, errors);
  await page.goto(base, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => window.GFE && window.GFE.game && window.GFE.game.screen === 'title');
  await page.waitForFunction(() => {
    var s = window.GFE.sprites;
    return s && s.host_idle.complete && s.host_idle.naturalWidth > 0 && s.chicken_fly.complete && s.host_nochicken.complete;
  });
  await page.waitForTimeout(200);
  assertFit(await bounds(page), 'desktop title');
  await shot(page, 'desktop-start.png');

  await page.setViewportSize({ width: 448, height: 998 });
  await page.waitForTimeout(200);
  assertFit(await bounds(page), 'phone title');
  const title = await page.evaluate(() => window.GFE.game.screen);
  if (title !== 'title') throw new Error('expected title screen');
  await shot(page, 'phone-start.png');

  const start = await page.evaluate(() => window.GFE.layout.buttons.start);
  await page.mouse.click(start.x + start.w / 2, start.y + start.h / 2);
  await page.waitForFunction(() => window.GFE.game.screen === 'play');
  await page.waitForFunction(() => window.GFE.game.stats.laid >= 1, { timeout: 8000 });

  const t0 = Date.now();
  let servedState = null;
  while (Date.now() - t0 < 45000) {
    const s = await readState(page);
    if (s.stats.served >= 1 && s.stats.caught >= 1 && s.stats.laid >= 1) {
      servedState = s;
      break;
    }
    if (s.screen !== 'play') throw new Error('left play early ' + JSON.stringify(s));
    if (s.act) {
      await release(page);
      await page.keyboard.press('Space');
      await page.waitForTimeout(40);
      continue;
    }
    if (Math.abs(s.target - s.x) < 0.035) {
      await release(page);
      await page.waitForTimeout(40);
      continue;
    }
    const key = s.target < s.x ? 'ArrowLeft' : 'ArrowRight';
    const other = key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
    await page.keyboard.up(other);
    await page.keyboard.down(key);
    await page.waitForTimeout(45);
  }
  await release(page);
  if (!servedState) {
    await shot(page, 'phone-play-failed.png');
    throw new Error('did not complete a serve: ' + JSON.stringify(await readState(page)));
  }
  console.log('served', servedState.stats, servedState.clock, servedState.objective);
  await page.waitForTimeout(150);
  assertFit(await bounds(page), 'phone play');
  await shot(page, 'phone-play.png');

  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForTimeout(200);
  assertFit(await bounds(page), 'desktop play');
  await shot(page, 'desktop-play.png');

  await page.mouse.click(90, 36);
  const xBefore = await page.evaluate(() => window.GFE.game.player.x);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(350);
  await page.keyboard.up('ArrowRight');
  const xAfter = await page.evaluate(() => window.GFE.game.player.x);
  if (xAfter <= xBefore + 0.02) {
    throw new Error('keyboard move did not register ' + xBefore + ' -> ' + xAfter);
  }
  let flown = false;
  for (let i = 0; i < 28; i++) {
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(220);
    await page.keyboard.up('ArrowRight');
    await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(220);
    await page.keyboard.up('ArrowLeft');
    const mode = await page.evaluate(() => window.GFE.game.chicken.mode);
    if (mode !== 'head') {
      flown = true;
      break;
    }
  }
  await release(page);
  if (!flown) {
    const wob = await page.evaluate(() => ({ wobble: window.GFE.game.wobble, mode: window.GFE.game.chicken.mode, fly: window.GFE.game.stats.flyoffs }));
    throw new Error('chicken did not fly off ' + JSON.stringify(wob));
  }
  await page.waitForFunction(() => window.GFE.game.chicken.mode === 'perched', { timeout: 4000 });
  await page.evaluate(() => { window.GFE.game.paused = true; });
  await page.waitForTimeout(80);
  await shot(page, 'desktop-flyoff.png');
  await page.setViewportSize({ width: 448, height: 998 });
  await page.waitForTimeout(150);
  assertFit(await bounds(page), 'phone flyoff');
  await shot(page, 'phone-flyoff.png');

  await page.evaluate(() => {
    const g = window.GFE.game;
    g.paused = false;
    g.timeScale = 1;
    g.elapsed = Math.max(g.elapsed, g.nightSeconds - 0.08);
  });
  await page.waitForFunction(() => window.GFE.game.screen === 'end', { timeout: 20000 });
  await page.waitForTimeout(200);
  const endStats = await page.evaluate(() => ({
    screen: window.GFE.game.screen,
    tips: window.GFE.game.stats.tips,
    rank: window.GFE.game.rankText,
    clock: window.GFE.game.clockText
  }));
  console.log('end', endStats);
  if (endStats.tips < 1) throw new Error('end screen lost the tips');
  assertFit(await bounds(page), 'phone end');
  await shot(page, 'phone-end.png');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForTimeout(150);
  assertFit(await bounds(page), 'desktop end');
  await shot(page, 'desktop-end.png');

  const again = await page.evaluate(() => window.GFE.layout.buttons.restart);
  await page.mouse.click(again.x + again.w / 2, again.y + again.h / 2);
  await page.waitForFunction(() => window.GFE.game.screen === 'play' && window.GFE.game.stats.served === 0 && window.GFE.game.elapsed < 0.5);
  console.log('restart ok');

  if (errors.length) throw new Error('console errors:\n' + errors.join('\n'));
  await context.close();

  const hi = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  const hiPage = await hi.newPage();
  const hiErrors = [];
  track(hiPage, hiErrors);
  await hiPage.goto(base, { waitUntil: 'load' });
  await hiPage.waitForFunction(() => window.GFE && window.GFE.game.screen === 'title');
  await hiPage.waitForTimeout(200);
  const hiInfo = await bounds(hiPage);
  assertFit(hiInfo, '150% title');
  if (Math.abs(hiInfo.dpr - 1.5) > 0.05) throw new Error('expected devicePixelRatio 1.5, got ' + hiInfo.dpr);
  const expectedBacking = Math.round(1280 * Math.min(1.5, 2));
  if (Math.abs(hiInfo.backing.w - expectedBacking) > 2) {
    throw new Error('backing store did not follow dpr ' + JSON.stringify(hiInfo.backing));
  }
  await hiPage.keyboard.press('Enter');
  await hiPage.waitForFunction(() => window.GFE.game.screen === 'play');
  await hiPage.waitForTimeout(200);
  assertFit(await bounds(hiPage), '150% play');
  if (hiErrors.length) throw new Error('dpr console errors:\n' + hiErrors.join('\n'));
  await hi.close();

  const fileUrl = 'file://' + path.join(root, 'index.html');
  const fileCtx = await browser.newContext({ viewport: { width: 448, height: 998 } });
  const filePage = await fileCtx.newPage();
  const fileErrors = [];
  track(filePage, fileErrors);
  await filePage.goto(fileUrl, { waitUntil: 'load' });
  await filePage.waitForFunction(() => window.GFE && window.GFE.game.screen === 'title', { timeout: 5000 });
  await filePage.keyboard.press('Space');
  await filePage.waitForFunction(() => window.GFE.game.screen === 'play');
  await filePage.waitForTimeout(300);
  assertFit(await bounds(filePage), 'file play');
  const fontErr = fileErrors.filter((e) => !/Failed to load resource/i.test(e));
  if (fontErr.length) throw new Error('file:// errors:\n' + fontErr.join('\n'));
  console.log('file:// ok', fileErrors);
  await fileCtx.close();

  console.log('PLAYTHROUGH OK');
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

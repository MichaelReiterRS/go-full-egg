import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

global.window = global;
global.addEventListener = () => {};
global.removeEventListener = () => {};
global.performance = global.performance || { now: () => Date.now() };
global.document = {
  getElementById() { return null; },
  addEventListener() {},
  fonts: { load: () => Promise.resolve() }
};

function load(rel) {
  const file = path.join(root, rel);
  require(file);
}

load('js/config.js');
load('js/systems.js');
load('js/audio.js');
load('js/layout.js');
load('js/input.js');
load('js/game.js');

const GFE = global.GFE;
GFE.safe = { top: 0, right: 0, bottom: 0, left: 0 };
GFE.view = { w: 1280, h: 720, dpr: 1 };
const game = GFE.createGame();
GFE.beginNight(game);

function step(sec) {
  const frames = Math.max(1, Math.round(sec / (1 / 60)));
  for (let i = 0; i < frames; i++) GFE.gameUpdate(1 / 60);
}

function fail(msg) {
  console.error('FAIL', msg);
  console.error(JSON.stringify({
    phase: game.player.phase,
    x: game.player.x,
    chicken: game.chicken.mode,
    wobble: game.wobble,
    stats: game.stats,
    eggs: game.eggs.map((e) => ({ t: e.t, landingX: e.landingX, resolved: e.resolved, y: e.y })),
    guests: game.guests.map((g) => ({ x: g.x, patience: g.patience, leaving: g.leaving, arrived: g.arrived }))
  }, null, 2));
  process.exit(1);
}

step(2.3);
if (game.stats.laid < 1) fail('egg was not laid on the beat');
const egg = game.eggs.find((e) => !e.resolved);
if (!egg) fail('no live egg after lay');
game.player.x = egg.landingX;
game.player.vx = 0;
let guard = 0;
while (game.player.phase === 'empty' && guard < 180) {
  game.player.x = egg.landingX;
  game.player.vx = 0;
  GFE.gameUpdate(1 / 60);
  guard++;
}
if (game.player.phase !== 'egg') fail('player on the mark did not catch the egg');
if (game.stats.caught < 1) fail('catch was not counted');

GFE.input.action = true;
GFE.gameUpdate(1 / 60);
if (game.player.phase !== 'cracked') fail('crack action failed');

game.player.x = GFE.config.milkX;
GFE.input.action = true;
GFE.gameUpdate(1 / 60);
if (game.player.phase !== 'milked') fail('milk pour failed');

game.player.x = GFE.config.rumX;
GFE.input.action = true;
GFE.gameUpdate(1 / 60);
if (game.player.phase !== 'ready') fail('rum pour failed');

if (game.guests.length === 0) {
  step(2);
}
const guest = game.guests.find((g) => !g.leaving);
if (!guest) fail('no guest showed up');
guest.x = guest.slotX;
guest.arrived = 1;
game.player.x = guest.x;
GFE.input.action = true;
GFE.gameUpdate(1 / 60);
if (game.stats.served < 1) fail('serve failed');
if (game.stats.tips <= 0) fail('no tips');
if (game.player.phase !== 'empty') fail('cup was not cleared');

const before = game.stats.flyoffs;
game.player.vx = GFE.config.PLAYER_MAX_SPEED;
game.player.lastDir = 1;
for (let i = 0; i < 30 && game.chicken.mode === 'head'; i++) {
  const dir = i % 2 === 0 ? -1 : 1;
  GFE.input.left = dir < 0;
  GFE.input.right = dir > 0;
  game.player.vx = dir * GFE.config.PLAYER_MAX_SPEED;
  game.player.lastDir = -dir;
  GFE.gameUpdate(1 / 30);
}
GFE.input.left = false;
GFE.input.right = false;
if (game.chicken.mode === 'head' && game.stats.flyoffs === before) {
  fail('thrashing did not launch the chicken, wobble=' + game.wobble);
}

game.paused = false;
game.timeScale = 40;
let endGuard = 0;
while (game.screen !== 'end' && endGuard < 400) {
  GFE.gameUpdate(1 / 30);
  endGuard++;
}
if (game.screen !== 'end') fail('night never reached midnight');

GFE.input.restart = true;
GFE.gameUpdate(1 / 60);
if (game.screen !== 'play') fail('restart did not start a new night');
if (game.stats.tips !== 0 || game.elapsed > 0.2) fail('restart did not reset the night');

console.log('logic ok', {
  served: 1,
  flyoffs: game.stats.flyoffs,
  rank: GFE.rankFor({ tips: 200, served: 8 })
});

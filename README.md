# Go Full Egg!

A one-night HTML5 bar game in the style of a marker doodle on lined notebook paper. You are the spiky-haired host of Nog Night at Rusty's. The chicken on your head is the only egg supply. Serve a proper nog — an entire egg, milk, and rum — before midnight.

Open `index.html` in a browser, or serve the folder statically. No build step and no runtime CDN.

```bash
python3 -m http.server 8080
```

The repo root is ready for GitHub Pages (`index.html` on `main`, with `.nojekyll`). The address will be https://michaelreiterrs.github.io/go-full-egg/ after Pages is switched on: Settings → Pages → Deploy from a branch → `main` and `/ (root)`.

## How to play

The clock runs from 11:57:30 PM to midnight (two and a half minutes).

1. The chicken lays an egg on the beat. Stand on the pink mark and catch it.
2. Press action to crack the egg into the cup.
3. Walk to **MILK** and pour.
4. Walk to **RUM** and pour.
5. Serve the guest waiting at the counter before their patience runs out.

Tips go up when the nog is still hot. If you sprint, spin, or shove a dancer, the wobble meter climbs. Max it out and the chicken flaps off. Chase it and grab it, or wait for it to come back. No chicken, no eggs.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Arrow keys or A / D | Hold the arrow buttons, or tap the floor |
| Crack, pour, serve, grab | Space, Enter, or E | Middle button, or tap a station |
| Mute | M | SFX button |

The canvas scales to the window, including 150% display scaling, in portrait and landscape. Buttons stay on screen.

## Screenshots

- `docs/screenshots/desktop-start.png`
- `docs/screenshots/desktop-play.png`
- `docs/screenshots/desktop-flyoff.png`
- `docs/screenshots/desktop-end.png`
- `docs/screenshots/phone-start.png`
- `docs/screenshots/phone-play.png`
- `docs/screenshots/phone-flyoff.png`
- `docs/screenshots/phone-end.png`

## Later, not in this build

The core loop is the whole game for now. `js/config.js` flags and `js/systems.js` are the plug-in points for a rum meter with tipsy controls, bass drops, golden eggs, special guests, and a GO FULL EGG frenzy meter.

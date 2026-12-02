# SCRAPLINE

A third person zombie shooter that builds to **one self contained HTML file**.
No network calls at runtime, no asset files, nothing to install to play it.
Every model, texture and sound is generated in code.

## Play it

**https://alexherm.github.io/Scrapline-/**

That is `docs/index.html`, served by GitHub Pages. Works on a phone or a
laptop, nothing to install. You can also grab that one file and open it
straight off your desktop, with the wifi off if you like.

## Running it

```bash
npm run dev      # http://localhost:5173, rebuilds and reloads as you edit
npm run build    # writes dist/scrapline-3d.html
npm test         # builds, then runs all 31 test suites
npm test t29     # just one suite
```

No dependencies. Plain node, nothing to `npm install`.

## How the build works

There is no bundler and no module system. `src/game/*.js` is **one shared
scope**, concatenated in filename order, exactly as it ran when it was a single
file. That matters:

- **Order is execution order.** `01-` runs before `02-`. A `const` in file 20
  cannot be read by top level code in file 10, though a *function* in file 10
  can use it, because functions only run later.
- **Renaming a file moves when it runs.** Keep the numbers unless you mean to
  reorder. To slot a new file in without renumbering everything, add a letter:
  `51a-logo.js` runs between `51-input.js` and `52-screens.js`.
- **Every file parses on its own**, so your editor will not scream at you, but
  they are not modules. No imports, no exports.

`build.mjs` glues `src/` back into one HTML: the shell, the stylesheet,
three.js, then the game. `src/shell.json` holds the bits of HTML around the
scripts, so you rarely touch it.

## Where things are

Every file is named for what is in it. The ones you are most likely to want:

| file | what is in it |
|---|---|
| `03-graphics-setting.js` | PLAIN / NORMAL / FULL, and what each turns on |
| `07-sky.js` | the sky shader: gradient, sun disc, stars |
| `08-environment-map.js` | the reflection probe. The reason metal looks like metal |
| `09-lights.js` | sun, sky light, the day and night clock, exposure |
| `10-surface-detail.js` | normal maps generated from the textures |
| `12-ground.js` | the 24 km ground and the ocean shader |
| `17-your-house.js` | the five storey procedural house and the lift |
| `32-vehicle-models.js` | how a car, bike, tank, plane, heli and jet are built |
| `33-landing-gear.js` | wheels, struts, retraction |
| `34-airfield.js`, `35-hangar.js` | the runway, the hangar, where everything parks |
| `43-fleet-100.js`, `44-fleet-150.js` | all 150 vehicles and their numbers |
| `41-pets-daily-50.js`, `42-pets-daily-40.js` | the 120 pets and their release days |
| `52-screens.js` | every menu screen |
| `58-frame-loop.js` | the per frame update, in order |
| `src/vendor/three.r128.js` | three.js r128, MIT, unmodified. See `src/LICENSES.txt` |

To change how it looks, start with `03`, `07`, `08`, `09`, `10` and the ocean
shader in `12`.

## Things worth knowing before you change them

**The graphics setting.** `GFXN()` returns 0 PLAIN, 1 NORMAL, 2 FULL, and it is
read while the world is being built, so a change takes effect on the next load.
It lives in its own localStorage key, not in the save, for exactly that reason.
The expensive parts behind FULL are the environment map (`refreshEnv`), the
normal maps (`addDetail`) and the bigger shadow map.

**Saves are per origin.** Opened as a file from your downloads, every copy of
the HTML gets its own storage, which is why progress used to vanish. Served over
http, or from the dev server, it is stable. `grantFleet()` tops every save up to
the full fleet, level 9 and 1.2 million scrap on load.

**The world has no edge.** The ground is 24 km across and scenery streams in
around you (`updateChunks`, `fillChunk`) and is handed back behind you. Anything
you place must go through `free()` or `spotNear()`, and the airfield box
(`onField`) is kept bare on purpose.

**One scope means name collisions are real.** `grep` before you add a global.

## Tests

`test/` runs the real game script inside a stubbed browser: three.js, the DOM
and the audio are faked, the game is not. A suite can click real buttons, press
real keys and step real frames. If you change behaviour, the suite that covers
it will tell you.

Start with `test/t31.js` for the graphics and `test/t28.js` for aircraft
landings, which is the slow one.

## Licence

The game is yours. three.js is MIT and credited in `src/LICENSES.txt` and in the
game's own CREDITS screen.

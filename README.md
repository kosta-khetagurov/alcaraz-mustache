# Alcaraz Mustache Under the Hood
## Усы Алькараса изнутри

Work in progress. This is a development checkpoint for switching machines. The HTML shell references `docs/app.js` and `docs/style.css`, which have not been implemented yet. The site is not ready for publication.

## Continue locally

Use a recent Node.js version (tested on 24) and Python 3. No npm install is required.

```sh
git clone https://github.com/kosta-khetagurov/alcaraz-mustache.git
cd alcaraz-mustache
npm test
npm start
```

Open http://127.0.0.1:8080/ to inspect the shell. Serve the files over HTTP for ES modules and the Three.js import map. The tests cover lesson data and motion calculations, not the rendered UI.

## What is here

- HTML layout and a tennis-ball mustache logo.
- Eight right-handed stroke sequences in `docs/motion.js`. Time runs from 0 to 1 with contact at 0.55. `marks` and `phaseAt` map the timeline to preparation, loading, contact, follow-through and recovery.
- `docs/view.js` implements an illustrative athletic mannequin, court, racket, ball, orbit camera and visual overlays. Use `createViewer(sceneElement, onAngleChange)`, then `select(lesson.id)` and `show(t, phaseAt(t))`. Also exposes `preset`, `zoom` and `layers`.
- `docs/lessons.js` contains 40 phases. Each row pairs English and Russian for the observation, mechanics and practice cue, in that order.
- Local Three.js r180 modules and OrbitControls from mrdoob/three.js, with the MIT license in `docs/vendor`.

## Remaining work

1. Wire the viewer, icons, phase controls and lesson picker in app.js. Open on the forehand at contact. Add play, pause, frame stepping, slow motion, loop, seeking, preset views, zoom, reset, fullscreen and toggles for the racket path, joints, shoulder and hip axes, and labels.
2. Localize all interface text, infer EN or RU from the browser, remember the preference and preserve time and camera on language changes. Show a coaching cue and expandable biomechanics for each phase.
3. Style the responsive studio in style.css. Use a midnight-blue court, white type and tennis-yellow accents. Put the viewer and timeline beside the phase notes on desktop and stack them on mobile.
4. Verify and credit embeddable Carlos Alcaraz videos. Map five timestamps per clip to the teaching phases. Compare forehands with Aslan Karatsev when suitable footage is verified, and Novak Djokovic as the other option. No footage or player-specific observations have been verified yet. Keep the illustrative 3D model usable without any video.
5. Test the rendered motion and controls on desktop and touch screens. Once ready, publish the static site from the `master` branch and `/docs` directory on GitHub Pages. Use relative links for the project subpath.

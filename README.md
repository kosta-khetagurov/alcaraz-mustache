# Alcaraz Mustache Under the Hood
## Усы Алькараса изнутри

The bilingual 3D studio opens on the forehand at contact. Run `npm start` with Python 3 available, then open [the studio](http://127.0.0.1:8080/). Use Node.js 20 or newer for `npm test`. The app uses local modules and needs no package installation.

Choose **All strokes** for the eight lessons. Select a phase to pause at its key pose, or expand **Biomechanics** for more detail. Use Space to play or pause, the arrow keys to step by 1/60 second, 1–5 to jump to a phase and F for fullscreen.

## Comparing practice footage

Open [Compare](https://kosta-khetagurov.github.io/alcaraz-mustache/#compare) or [run it locally](http://127.0.0.1:8080/#compare) on desktop or mobile. Choose a forehand or two-handed backhand and then Example 1 or 2. Alcaraz appears on the left and Karatsev on the right. The player names link to the original recordings. The times above the videos refer to those recordings.

The local clips open paused at estimated contact. Playback keeps the original relative timing at the selected speed. Phase buttons pause each player at a separately marked pose. Step with the arrow keys to inspect both poses frame by frame. Play or scrub to realign the clips by contact. Full court shows the entire source frame.

The eight short comparison clips ship with the site. The full downloads, chapters and standalone comparison exports stay local under `analysis/`. The 3D studio works independently.

- `analysis/originals/` holds both complete downloads, source metadata and separate track files.
- `analysis/chapters/index.csv` lists the ten source chapters. Stream copying preserves quality. Chapter boundaries may include keyframe overlap.
- `docs/clips/index.csv` lists the eight silent 1080p stroke clips and their approximate source times.
- `analysis/comparisons/` holds four silent side-by-side MP4s and `phases.csv` with the refined times and zero-based frame numbers. Clips use a 60 fps timeline. Timestamps are visual estimates.

To reproduce the exports from the original MP4 and info JSON files, run `node scripts/chapters.mjs`, `node scripts/clips.mjs` and `node scripts/pairs.mjs` from the repository root with FFmpeg on PATH or the FF environment variable set to its executable. Each script skips existing files.

<details>
<summary>Original online footage and 3D phase table</summary>

**Footage** loads [Carlos Alcaraz at Indian Wells by Slow-Mo Tennis](https://www.youtube.com/watch?v=-sD-pIZ3-R8&t=7s) on demand. **Compare** includes [Aslan Karatsev at the Australian Open by COURT LEVEL TENNIS – Liam Apilado](https://www.youtube.com/watch?v=74WuAVSrZp4&t=7s), whose upload has YouTube embedding disabled. On smaller screens, open **Compare** from **Footage**.

The forehand and two-handed backhand tables give approximate times from each original upload. Selecting a phase opens the corresponding illustrative 3D pose from behind. The other six strokes have 3D lessons only. Only the eight short excerpts used for comparison are included in Git.

</details>

<details>
<summary>Original development checkpoint and handoff</summary>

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

</details>

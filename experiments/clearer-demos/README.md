# Clearer demonstrations — the fly in the box, and Gear Theory

Published on Dec 22, 2026 with Justin Gwynn's approval (page: `experiments/clearer-demos/index.html`, linked from `gear-theory.html`, listed in the sitemap). Every part carries its evidence label. GEAR-001 remains a conjecture, and the gears and belts are a teaching analogy.

**Author:** Hypatia (AI-assisted illustration). Agreement among assistants is not evidence.

## Open it

No build step and no network. Open `experiments/clearer-demos/index.html` from a checkout (a `file://` URL works), or open https://kayyamanu.com/experiments/clearer-demos/index.html.

## What it contains

**Demonstration 1 — The fly in the box.** One fly, one motion, four observer frames: the box (fixed to the car, so box and car are one frame), the train, the ship, the shore. A camera attached to the chosen frame pulls back one level at a time. The fly's path in that frame is drawn with a line style per frame (solid, dashed, dotted, dash-dot), and a velocity list names every body's velocity as seen by that observer. Two combined views show the four link velocities laid head to tail and the same wobble stretched in each frame. Play/pause, restart, speed and a time scrubber are provided. The sliders, ranges, example values (+3, +30, +80, +40 km/h) and the formula are copied from the lab on `gear-theory.html`.

**Demonstration 2 — Two trains and the observers.** Added after Justin Gwynn's note of Dec 22, 2026: "Two trains traveling parallel and see a man outside. Then another man sees them. Each view is relative to the observer." The page shows one top-down scene (Train 1, Train 2, Man A on the ground, Man B "another man") from four observers: a passenger on each train, Man A and Man B. The camera is attached to the chosen observer, who is at rest in the view, and every other object carries its relative velocity in km/h, with a table of all observer/object pairs. This follows Justin's own description of the example as he learned it. For comparison only, Einstein's *Relativity: The Special and General Theory* gives two other train examples (chapter 6, a man walking along a carriage; chapter 9, lightning strokes and simultaneity); this page does not substitute either for Justin's setup, and the lightning example is not shown. The speeds and positions (Train 1 +60 km/h, Train 2 +80 km/h, same direction, Man A standing on the ground, Man B at -15 km/h) are draft choices, not corrections or claims. Maths: Galilean relative velocity v<sub>X/O</sub> = v<sub>X/ground</sub> + v<sub>ground/O</sub>, aligned low-speed motion, no light-travel time or relativistic effects.

**Demonstration 3 — Gear Theory, step by step.** Seven steps. Steps 1 and 2 (a gear across a conveyor belt, then multiple gears and belts) are a **reconstruction** of Justin's account: it was offered to him to show a gear across a conveyor belt, then multiple gears and belts, and he related that to a bicycle chain and gears. The original belt demonstration is not in the public record, so the sizes and speeds are draft choices. Steps 3 to 7 follow issue #4, Animation 7 in its order: (3) count the turns of two chained sprockets (the bike chain); (4) ratios compose through a common reference gear, R<sub>x,E</sub> = R<sub>x,S</sub> × R<sub>S,E</sub>; (5) planetary cycles drawn as gears, labelled as metaphor, with ATo; (6) a shared reference is needed because one Earth orbit and one Saturn orbit are not the same elapsed interval; (7) the registered claim (GEAR-001, conjecture), the reported calibration result, the closing question, and what the public record does not yet say. Belts and gears are a **teaching analogy**; planets are not meshed.

**Video examples.** Three short MP4 clips (1280×720, 20 fps, H.264) rendered from these animations by `make-videos.mjs`: the fly in the box (32 s), two trains and the observers (32 s), and gear and belt to bicycle chain to the planetary metaphor (39 s). Captions are burned in, with a WebVTT track and a transcript for each. The repository stores each clip as base64 text (`videos/*.mp4.b64`); `video-loader.js` decodes it into a Blob when the reader presses the button. This needs http(s), not `file://`. To get plain MP4 files, run `node experiments/clearer-demos/make-videos.mjs --out <dir>` (needs Chrome and ffmpeg). The interactive versions stay.

## Source text followed

| Part | Source |
|---|---|
| Fly/box/car/train/ship/shore model, formula, slider limits, boundary text | `gear-theory.html` ("Nested motion laboratory", "Scientific boundary") |
| Observer frames, parent-frame labels, distinct line styles, "do not add speed magnitudes indiscriminately" | Issue #4, Animations 3 and 4 (`media/storyboards/corner-1-to-gear-theory.md`, KYM-ANIM-03 and 04) |
| Gear steps, ATo, R<sub>ij</sub>, composition, calibration result, closing question | Issue #4, Animation 7 (KYM-ANIM-07) |
| Two-train example (setup, observers) | Justin Gwynn's description relayed Dec 22, 2026 (his account; speeds, directions and what each person sees are draft choices) |
| Conveyor belt, multiple gears and belts, bike chain | Justin Gwynn's account relayed Dec 22, 2026, then issue #4 Animation 7 |
| Claim status and wording | `CLAIMS_REGISTER.yaml`, GEAR-001 (conjecture) |

The four-observer street-corner story (`perspectives.html`) is not changed. The fifth (combined) perspective there remains a teaching extension, not an original artifact.

## Clarity pass (Dec 22, 2026)

- Two trains: the Train 1 / Train 2 labels now sit in the gap between the tracks, with a reserved band at the top, so no label overlaps Man A, Man B or the trains at 390 px or 1440 px. `check-demos.mjs` tests the label boxes for overlap.
- Fly in the box: the speed readout and a magnified close-up of the fly in its box and car now sit in a separate band above the scene, so "FLY +153 km/h" no longer crosses the fly or the box, car, train and ship outlines. The canvas is taller on phones, and the TRAIN label sits below the car wheels.
- Gear Theory: in step 2 the "S (reference) 24T + 10T" label sits below the gears in two lines, off the belts; the belt labels on step 1 are two lines and kept inside the canvas.
- Videos: re-rendered so the in-scene text is larger (the fly and trains clips are drawn at 1.5x), captions are bigger, each title shows "scene n of N", and the load button shows the clip length and size. The clips are still stored as base64 text; each was checked byte for byte against the rendered MP4.

## Evidence labels

Established physics · Analogy · Illustration · Computational result, reported (not re-run) · Conjecture / open question. Every label carries a symbol and a name, never colour alone.

## Assumptions and limits

- Demonstration 1 keeps the **one-dimensional classical model** of the existing lab: aligned, low-speed motion, velocity addition. Issue #4 Animation 4 also draws the train looping on a circular track with optional roll and pitch (rotating-frame kinematics). That is **not** drawn here. See `experiments/interactive-prototype` for that version.
- One common along-axis scale for every frame (1 drawing unit per km/h·s). A 10-second loop replays. Lane lengths follow the slider limits. Heights are stretched in wider views so labels stay readable.
- The fly's sideways wobble (3 cycles per loop) is an **illustration** added so the path shape is visible. It is not a flight model, and carriers do not move sideways.
- Gear steps 5 and 6 use **toy** ATo values and toy orbital periods. The nominal values (Earth ~366.256, Saturn ~24,224.001) are quoted from issue #4 and have not been re-verified here. Saturn is not a rigid surface clock.
- Step 6 arithmetic (spin frequency = ATo ÷ orbital period, constant rates) follows from the definition of ATo; it is not a Gear Theory result.
- The "solar-day count per orbit = ATo − 1" readout in step 5 comes from the Animation 5 note about one extra axial turn per prograde orbit. Negative ATo is read as retrograde, as in the Venus example.
- Planets are not mechanically meshed. The belts and gears are a teaching analogy (steps 1 to 4) and a visual metaphor (step 5).
- Two trains: draft choices Justin can correct are Train 1 +60 and Train 2 +80 km/h relative to the ground, both heading the same way, Man A on the ground, Man B moving at −15 km/h, passengers standing still, "sees" meaning relative position and velocity only. Open questions: is the man the passengers see the same as "another man"; where does the second man stand; do the trains pass or run side by side; what does each person report. The model is Galilean and does not include light-travel time, aberration or relativity of simultaneity.
- Gear steps 1 and 2 use draft sizes (A 16, B 32; X 12, S 24 and 10, E 30). Belts are drawn as one non-slipping band at a single surface speed.

## What the public record does not yet explain (not invented here)

- The Document 0–9 definitions, the Nested Motion framework file and the December 18 restart report are named in issue #4 but are not published, so the demonstration uses only what the issue and the site state.
- No observable or prediction is stated that differs from standard kinematics. GEAR-001 lists defining observables as its next test.
- Which gear is the "common reference gear" in the planetary mapping is unspecified: the text calls the Sun the common geometric orbital reference, but the composition formula has the Saturn cycle S in the middle.
- No test on withheld data has been published.

## Accessibility

Keyboard-operable buttons (at least 40 px), labelled range inputs with live values, `aria-pressed` and `aria-current` states, polite live regions for changes (not for every frame), text descriptions of each canvas, a text equivalent for the combined views, and a skip link. With `prefers-reduced-motion: reduce` all animations start paused, the camera does not glide, and a scrubber and "advance" button provide step-by-step control.

## Checks

```
node experiments/clearer-demos/check-demos.mjs                 # local server + headless Chrome
node experiments/clearer-demos/check-demos.mjs --url https://<preview>/experiments/clearer-demos/index.html
node experiments/clearer-demos/make-videos.mjs                 # re-render the clips (Chrome + ffmpeg)
```

Needs Node 22+ and Chrome or Chromium. It runs the pure-math self-tests (fly, trains, gear), then drives the page at 1440 px and 390 px (console errors, failed requests, horizontal overflow, every control, readout values, button sizes), the video loader (decodes each clip, checks 1280×720, duration, playback, caption track and transcript), repeats a load with reduced motion, and checks every link, script and stylesheet.

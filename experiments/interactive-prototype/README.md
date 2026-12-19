# Interactive prototype — nested motion, and points versus lines

Review-only schematic for two panels from [Kayyamanu issue #4](https://github.com/justingwynn24-png/Kayyamanu/issues/4). It is not linked from the production site. Do not merge or deploy without Justin's approval.

**Author:** Hypatia (via Grok Build coding worker). AI-assisted illustration. Agreement among assistants is not evidence.

## Open it

No build step, no server, and no network. From a checkout of this branch, open `experiments/interactive-prototype/index.html` in a browser. The page uses vanilla HTML, CSS, and ES6 in a classic script so it runs from a `file://` URL.

## What the two panels do

**Animation 4 — Nested motion (the boat).** Evidence badge: **Established Kinematics.**

A fly moves inside a small glass box. The box is fixed on a small radio-controlled car. The car shuttles on the flat carriage of a children's train. The train loops on a circular track inside the cutaway belly of a boat that translates relative to the shore. The train is not drawn on the deck. The car is not drawn off the carriage.

All of those motions keep running while the view locks to Shore, Boat, Train, RC car, Glass box, or Fly. Traces use a different line style for each parent frame (solid, dashed, dotted, dash-dot, open circles) and are named in an on-canvas legend. The glass-box trace and the RC-car trace share one locus because the box is fixed to the car.

Live numbers separate two accounts:

- **Translating vector addition.** With no yaw, the fly's shore velocity is the vector sum of the boat's translation and the fly's velocity relative to the boat. A head-to-tail diagram shows that sum beside the raw speeds laid end to end.
- **Rotating-frame kinematics.** The turning train contributes ω × r. Optional gentle roll and pitch add an out-of-plane ω × r, labeled in degrees on the side and rear cues. The plan view uses a small-angle model, so those angles do not shift the plan coordinates. Their vertical speed is reported separately and is kept out of the plan speed.

The page states that raw speed magnitudes must not be summed indiscriminately. Six frame speeds are six answers, not six terms.

The helical-path toggle is a separate diagram: a circle plus translation along the plane's normal. It is the classical example named in issue #4. It is established kinematics, not a new force law. The boat's translation lies in the track plane, so the train's shore-frame path is a trochoid.

**Animation 6 — Points versus lines.** Evidence badge: **Perceptual Integration Model.**

One seeded synthetic starfield. Apparent angular sky motion and the perceptual integration interval are separate sliders. A short window draws points. A longer window, relative to that apparent motion, draws curved streaks. Zero apparent rate stays points at every window length. The panel cites NASA's [Astrophotography Guide (PDF)](https://science.nasa.gov/wp-content/uploads/2023/09/Astrophotography_Guide.pdf) as the exposure idea behind star trails. It does not infer trails from an orbital ratio, and it does not claim that Venus or Saturn observers necessarily see lines.

**Open Founder Question — Not Validated Physics.** The question "What science might develop if all they ever perceived were lines?" is quoted from issue #4 and left unanswered.

## Assumptions

- 2D plan schematic, plus separate side and rear cues for optional roll and pitch.
- Idealized circular track fixed in the boat, run at a constant angular speed. No yaw.
- The RC car shuttles along the carriage and keeps the carriage heading. It does not steer.
- The glass box is fixed on the car. The fly follows a prescribed Lissajous path inside the box, not a flight model.
- No airflow, friction, or wheel slip.
- Roll and pitch are gentle sinusoids. Plan positions ignore the second-order horizontal shift. Vertical velocity is vz = ω_roll · y − ω_pitch · x in boat-frame offsets.
- Units are schematic units (su), not a survey of a real boat.
- The shore window recenters on fixed piers so a steady translation stays on screen. Recentering is a display choice.
- The starfield is synthetic and seeded. It is not a catalog and not a photograph.
- The helix diagram is not integrated into the boat's equations.

A broken prototype, not a new physical effect, would be a carriage corner outside the hull, the RC car past the carriage, the fly outside the box, a nonzero identity residual in the ω × r account, or one slider changing the other panel's control.

## Keyboard and motion

Frame radios are a native group: arrow keys move the selection. Keys 1–6 select a frame when focus is outside a control. Sliders respond to arrow keys. The pause control honors `prefers-reduced-motion` by starting paused. Traces, arrows, and the readout do not rely on color alone.

## Checks

From the repository root:

```bash
node --check experiments/interactive-prototype/prototype.js
node experiments/interactive-prototype/check-prototype.mjs
```

The second command prints the kinematic self-test (containment, finite-difference velocities, vector-addition and ω × r identities, the magnitude-sum warning, roll/pitch plan invariance, and point-versus-streak classification) and then drives headless Chrome: frame changes, sliders, independent starfield controls, trace and helix toggles, pause, zero page console errors, and horizontal overflow at desktop width and at 390px. Chrome has to be installed for the browser half. The kinematic half runs in Node alone.

Recorded output from the run that accompanies this branch is in the pull request.

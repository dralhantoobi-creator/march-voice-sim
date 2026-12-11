# Source layout

The app's main script is written as ordered sections in `src/js/`. `node tools/build.mjs` joins them, in file-name order, into `app.js`, which `index.html` loads. The build wraps every file except `00-version.js` in **one block**, so the script's names stay private instead of becoming globals on `window`. The browser runs the same single script it always has.

**To change the app:**
1. Edit the file in `src/js/`.
2. Run `node tools/build.mjs`.
3. Commit the source and `app.js` together.

CI (*checks*) fails if `app.js` does not match the sources. Bump `VERSION` in `sw.js` so phones download the update.

| File | What it holds |
| --- | --- |
| `00-version.js` | `APP_VERSION` (see RELEASING.md) |
| `01-base.js` | Helpers, interface text, labels |
| `02-scenarios.js` | The 59 cases (`SCN`) |
| `03-rules.js` | Error rules (`RULES`) |
| `04-physiology.js` | Blood volume, causes of death, physiology helpers |
| `05-flow.js` | Guided node graph (`N`), run state, rendering, voice prompts |
| `06-tiers.js` | The four tiers and scope of practice |
| `07-monitor.js` | Monitor and findings: what the trainee can know |
| `08-picker-results.js` | Case picker, trainee results, CSV |
| `09-instructor-link.js` | Live instructor control through the relay |
| `10-phone-check.js` | Phone self-test |
| `11-aar.js` | After-action report |
| `12-research.js` | Research kit |
| `13-case-editor.js` | Case editor |
| `14-stress.js` | Stress inoculation |
| `15-scene-sound.js` | Environment and soundscape |
| `16-lesson.js` | Narrated lesson, and the guideline source `GL` |
| `17-ai-tutor.js` | AI tutor chat |
| `18-variation.js` | Seeded run-to-run variation |
| `19-assessment.js` | Assessment mode and the competency record |
| `20-class.js` | Joining a class, consent, outbox |
| `21-dashboard.js` | Instructor dashboard and accounts |
| `22-practice.js` | Spaced repetition and the practice plan |
| `23-team.js` | Team mode |
| `24-unguided.js` | Unguided mode: actions, findings, expected care, scoring |
| `25-scoring-views.js` | Guided scoring and static views |
| `26-speech-input.js` | Speech recognition and matching |
| `27-speech-output.js` | Speech output, mic check, `window.MARCH` exports |
| `28-wiring.js` | Install, offline, event wiring, start-up |

The 3D casualty is in `visual.js`, the class server in `tutor-server/`, and the tests in `tests/`.

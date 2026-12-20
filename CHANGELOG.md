# Changelog

Version numbers follow `MAJOR.MINOR.PATCH`:
- **MAJOR:** scoring or content changes that make results incomparable with earlier versions.
- **MINOR:** new features or cases.
- **PATCH:** fixes.

Each scored run, assessment and export records the app version (`app`) and the clinical content review date (`cv`). Research data can then say exactly which version each trainee used. How to make a release: [RELEASING.md](RELEASING.md).

## 1.0.2 (20 December 2026)

AI tutor usability. Scoring and content are unchanged.
- **Thinking indicator:** while waiting, the tutor shows "Thinking… (up to 45 s)" with animated dots. It used to show only "…", which looked as if nothing was happening.
- **Error messages now name the cause:**
  - API key missing on Netlify;
  - server not found (deploy or base directory);
  - Claude unreachable (key or account credit);
  - code not accepted;
  - no answer after 45 seconds;
  - server unreachable.

  The status code is shown too, to help fix it.

## 1.0.1 (19 December 2026)

Accessibility fixes found by a full audit (axe-core, English and Arabic, light and dark mode). Scoring and clinical content are unchanged, so results are comparable with 1.0.0.
- **Light mode:** panel headings, form labels and the voice status text were drawn in dark-mode colours, and some labels were almost invisible on the light background. They now adapt to the phone's light or dark setting, while the simulator screen stays dark.
- **Chart legend:** the vital-signs legend colours meet contrast standards in both modes. The kit phase strip's inactive steps are easier to read.
- **Screen readers:**
  - the kit tabs and the tutor's Lesson/Ask tabs use proper tab roles;
  - the kit tabs' spoken names now include their visible label;
  - the Assessment, Class, Dashboard and Tutorial panels are named;
  - the instructor PIN and trainee-code boxes have labels.
- **New automated accessibility test** (`tests/test_accessibility.py`) runs on every change.

## 1.0.0 (11 December 2026)

This is the first numbered release. Clinical content follows the CoTCCC TCCC Guidelines (25 January 2024) with Change 24-1 (airway) and Change 25-1 (antibiotics), reviewed 7 December 2026.

**Simulator**
- **App:** a bilingual (English and Arabic) phone and tablet app that works offline. You control it by voice (hands-free or push-to-talk), by tapping, or with an on-body kit.
- **Casualty:** a rigged 3D casualty, and physiology that changes in real time: bleeding, shock, tension pneumothorax, airway and hypothermia.
- **Phases and tiers:** all three TCCC phases, and four tiers, each with its own kit and scope of practice.
- **Cases:** 59, covering bleeding, airway and breathing, circulation, head and spine, environmental and special situations, evacuation, prolonged care, multiple casualties, children and extra casualties. Run-to-run variation is optional.
- **Unguided mode:** the trainee works out the care with no prompts and asks for findings, and the run is scored afterwards. 31 cases are supported.
- **Stress inoculation:** a battlefield soundscape, a decision timer, radio interruptions and night view.

**Teaching and assessment**
- A narrated seven-chapter TCCC lesson, an AI tutor, and an "Ask the tutor why" debrief for each run.
- After-action report with a timeline, missed items and flagged errors.
- Assessment mode: stations, a pass rule and a printable competency record, plus an unguided assessment.
- Spaced-repetition suggestions and a practice plan: the weakest MARCH step, repeated mistakes, and a calendar reminder for the next review.
- Team mode (two medics on two phones), a live instructor link, and a case editor for custom cases.

**Classes and data protection**
- Class results with an instructor dashboard.
- Instructor accounts with personal keys, a code for each class, trainee consent, deletion dates, deletion by the trainee or the instructor, and an audit log.
- Privacy notice in English and Arabic.

**Research and quality**
- Research kit: consent, parallel pre/post knowledge tests, a confidence scale, the System Usability Scale, and export.
- Clinical content check in CI. Tutor evaluation set (62 questions). Automated browser and server tests on every change.

**Security and backups**
- **Escaping fix:** a trainee's name shown in an instructor's confirmation message is now escaped. Before, a crafted name could run code in the instructor's dashboard.
- **Request limits:** request size is capped, and each class holds at most 5000 results.
- **Tutor access:** the AI tutor now refuses requests unless the shared tutor code or an open class code is given, so it can no longer run open by mistake.
- **Admin key warning:** the administrator is warned if the admin key is weak.
- **Backups:** a daily backup is kept for 7 days. The administrator can back up now, download a backup, and restore a deleted class.

**Code**
- The app is split into markup (`index.html`), styles (`app.css`) and a script built from 29 ordered source files in `src/js/`. The browser runs exactly the same script as before. CI checks that the built file matches its sources.

**Fixes in this release**
- Unguided Helicopter handover: the tension pneumothorax was timed after the 40-minute limit and never appeared. It now develops after the casualty is loaded for evacuation.

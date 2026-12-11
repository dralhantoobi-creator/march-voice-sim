# MARCH Voice Simulator: phone app

A bilingual (English / Arabic) TCCC MARCH voice-assistant training simulator that installs on iPhone and Android from the browser. It works offline, keeps the screen awake during a run, vibrates on alerts (Android) and listens for spoken keywords through the phone microphone.

**Training tool only.** It is not a clinical device; local protocol and medical direction govern.

## What's in the folder

| File | Purpose |
|---|---|
| `index.html` | The page markup; loads `app.css` and `app.js` |
| `app.js` | The app's main script, **built** from `src/js/` by `node tools/build.mjs`. Do not edit it directly. |
| `app.css` | Styles |
| `src/js/` | The main script's source, in 29 ordered sections (see `src/README.md`) |
| `manifest.webmanifest` | App name, icons and colours, so phones can install it |
| `sw.js` | Offline support: caches the app after the first visit |
| `icons/` | Home-screen icons (192, 512, maskable 512, Apple 180) |

## 1. Put it online (free, about 5 minutes)

The microphone and offline support need HTTPS, so the folder has to be hosted. Either option is free.

**Option A: Netlify Drop (quickest, no account needed to try)**
1. Go to app.netlify.com/drop.
2. Drag the whole `march-pwa` folder onto the page.
3. Netlify gives you an `https://….netlify.app` address. Create a free account to keep it permanently.

**Option B: GitHub Pages**
1. Create a new repository on github.com (it can be private if your plan allows Pages on private repos).
2. Click **Add file → Upload files**, and drag in everything inside `march-pwa` (keep the `icons` folder).
3. Go to **Settings → Pages**, set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
4. After a minute the app is at `https://<your-user>.github.io/<repo>/`.

Anyone with the link can open the app, so share it only with the people you want to use it.

## 2. Install on a phone

- **iPhone (Safari):** open the link → **Share** → **Add to Home Screen**.
- **Android (Chrome):** open the link → tap **Install app** in the banner, or menu ⋮ → **Install app**.

Open it once while online so it is saved for offline use.

## Phases, physiology and cases

Every case now runs through the three TCCC phases:

1. **Care Under Fire**: return fire, take cover, tourniquet high and tight.
2. **Tactical Field Care**: MARCH (including the pelvic-binder decision in C), then PAWS: monitoring, pain (combat wound medication pack, or ketamine), antibiotics (cefadroxil PO or ceftriaxone IV/IO/IM), wounds, evisceration and burns (Rule of Nines, %TBSA × 10 ml/hr), splints, and the evacuation request.
3. **Tactical Evacuation Care**: the platform arrives after about 15 minutes. You re-assess everything (shock and tension can come back), decide on oxygen, attach full monitoring, fly 20 minutes, and hand over with a MIST report.

**The casualty is alive.** Blood volume, bleeding rate, tension pneumothorax, airway obstruction and body temperature are modelled every second. Heart rate, blood pressure, saturation, breathing, mental status and radial pulse follow from them. Untreated, he dies: an untreated amputation in about 4 minutes, an unpacked groin wound in about 3.5, an unbound pelvic fracture in about 15, and tension or an obstructed airway over several minutes. The clock now runs in real time (1×) by default.

**Patient monitor:** the pulse oximeter shows SpO2 and a pleth trace. In evacuation care the full monitor adds ECG, NIBP, temperature and respiratory rate, with alarms.

**Debrief:** a vital-sign timeline (heart rate, systolic BP, SpO2) with markers for each intervention, plus scores for all seven sections (M, A, R, C, H, PAWS, EVAC). If the casualty dies, the debrief gives the cause and the score is capped at 40.

**59 cases:** dismounted IED amputation, arm gunshot wound, groin gunshot wound, chest gunshot wound with tension, vehicle rollover (unconscious with TBI), night blast with multiple wounds, mounted IED pelvic fracture, abdominal evisceration, eye fragment, vehicle fire with 30% burns, delayed evacuation with a buddy tourniquet, bilateral leg amputations, triple amputation, thigh wound with tourniquet failure during the drag, near-amputation of the lower leg, burns with a leg bleed, and head injury with hemorrhagic shock; and for airway and breathing: facial gunshot wound, airway burns, penetrating neck wound, unconscious and vomiting, conscious casualty protecting his own airway, tension without a wound, failed first decompression, traumatic arrest, exit wound on the back, blast lung and flail chest; and for head, spine and fractures: severe head injury with a blown pupil, penetrating head wound, both eyes injured, fall from a roof with neck pain, closed femur fracture, open tibia fracture, and crush injury under rubble; and environmental and special cases: armpit wound, neck wound with external bleeding, scalp laceration, tourniquet on for 7 hours, small burns to the hands and face, circumferential forearm burn, hypothermia in shock, heat casualty, cold-water immersion, gunshot wound in a chemical area, dog bite to the hand, and a fracture where he can still fight; and evacuation and multi-casualty cases: penetrating abdominal wound, shock with no whole blood, shock that comes back in flight, helicopter handover, tension at altitude, ambush during ground evacuation, overnight hold, two casualties and one medic, mass casualty triage, a child casualty, a wounded enemy detainee, and the medic who is hit.

**Evacuation and multiple casualties:** every run now ends with the casualty card before the handover. In evacuation care you can report a *rebleed* from a loosened tourniquet. Teams without whole blood give *plasma*. A ground evacuation can be ambushed, which puts you back under care-under-fire rules. An overnight hold asks for serial reassessment. Multi-casualty cases start with triage (who first, buddy aid, triage categories, evacuation order) and the second casualty is treated before evacuation. The child case needs weight-based TXA (about 300 mg). A detainee is secured before treatment, and a wounded medic directs his buddy.

**Environmental and special:** the bleeding sweep has a new answer, *dressing*, for bleeding a pressure dressing can control (scalp, hand); a tourniquet where none is needed is flagged. The temperature step now offers *cooling* for heat illness (wrapping an overheated casualty is a critical error) and tracks body temperature for wet, cold and heat cases. Chemical areas start with your own mask, then his, and decontamination before field care. Circumferential burns must be elevated and reported for escharotomy. A tourniquet found after 6 hours stays on and is reassessed straight away.

**Head, spine and fractures:** the head-injury step now asks whether there are herniation signs (blown pupil or posturing) and, if so, starts hypertonic saline. Penetrating head wounds get a loose dressing, never packing. Blunt mechanisms bring a spinal motion restriction decision (restrict for neck pain, a neurological deficit or altered consciousness; not for penetrating trauma alone). Femur fractures can take a traction splint. In the crush case, fluids must be running before the slab is lifted; release first and his pulse becomes slow and irregular.

**Airway and breathing:** at A you can now answer *compromised* for a conscious casualty whose airway is threatened (blood, swelling, burns, stridor): let him sit up and lean forward, suction, and go to a surgical airway only if the obstruction persists. Unconscious casualties with vomit need rolling and suction. At R, every sealed chest wound is followed by a log-roll to check the back; a flail segment is its own answer. Some cases need a second decompression at the other site; in traumatic arrest with torso trauma, the second needle goes on the other side, and the pulse only returns once both sides are done. New tool in the aid bag: suction.

**Several bleeding limbs:** bleeding, tourniquets and timing are tracked per limb. Under fire you keep placing tourniquets until every bleeding limb is controlled; the speed score counts the time until *all* bleeding stops (target 60 s plus 30 s for each extra limb). In the tourniquet-failure case the tourniquet loosens while he is dragged to cover: the app interrupts with "fresh bleeding below the tourniquet", and you tighten it or add a second one side by side above it. Fractures must be splinted. Burn fluid choices follow the burn size.

The full 61-case TCCC library and build order are in the separate case-library document.

Clinical content follows the TCCC Guidelines dated 01 May 2026. Local protocol and medical direction govern.

## 3D casualty and aid bag

The simulator page opens with a 3D casualty for the chosen scenario: wounds, arterial bleeding and a growing blood pool, breathing rate, pallor in shock, and a night-vision view for the night blast.

- **Move around him:** drag to rotate, pinch or scroll to zoom, or use the view buttons (head, chest, groin, legs, left, right).
- **Use the aid bag:** tap an item, then tap where it goes, or drag it straight onto the body. Tabs: Bleeding, Airway & breathing, Circulation & meds, Assess & care.
- **Everything is checked:** wrong limb, a tourniquet that isn't high and tight under fire or isn't above the wound, the wrong chest side, a needle medial to the nipple line, an IV below a tourniquet, or an item for a different MARCH step is refused, explained and scored.
- **Measure to see the vitals:** in 3D mode the vitals stay hidden until you check them with the hands (pulse, breathing, responsiveness), the pulse oximeter, the stethoscope or the pen torch. Tick **Show all vitals** to reveal them (instructor view).
- **Voice still works** alongside: answer the questions by voice or with the keypad, and apply the treatments with the kit.

Untick **3D casualty** to go back to the voice-and-keypad view.

## 3. Talk to it

**Conversation mode (default):** press **Start** once. The app reads each prompt, gives a short **beep**, then listens for your answer, so there's no need to touch the screen again. If you say nothing, it repeats the prompt after 15 seconds (30 under fire), up to twice. Tap the mic bar to stop or restart the conversation.

You can answer with:
- the **keyword** on the button ("bleeding", "controlled" / "نزيف"، "مسيطر"), or a natural variant ("still bleeding", "under control", "ما في", "يسولف", "خلها")
- the **option number**: "one", "two", "three" / "واحد"، "اثنين"، "ثلاثة"
- **"affirm / negative"** (also "yes", "correct" / "نعم"، "تمام"، "ايوه") when it reads a critical action back
- **"say again" / "أعد"** to hear the prompt again, **"quiet" / "صمت"** to mute it for 2 minutes

If it isn't sure what it heard (a close but not exact match), it asks you to confirm instead of guessing.

**For clearer recognition:**
- wait for the beep, then say **one** keyword
- hold the phone about a hand-width from your mouth, or use a headset
- keep the app language the same as the language you speak (English or عربي button)
- on iPhone, add the language you speak to dictation: Settings → General → Keyboard → Dictation Languages

Other input modes: **Microphone, push to talk** (tap the mic bar for each answer) and **Tap (simulated noise)**.

## If the app does not respond to your voice

The mic bar shows the reason in a line underneath it. The usual causes:

| What you see | Fix |
|---|---|
| "blocked inside the Claude preview" | The page inside Claude can't use the microphone. Host the folder (step 1) and open that link. |
| "only works … from an https:// link" | You opened the downloaded `index.html` file directly. Host it (step 1). |
| "Microphone permission is blocked" | iPhone: Settings → Safari → Microphone → Allow, and Settings → Privacy & Security → Speech Recognition → Safari on. Android: Chrome → ⋮ → Settings → Site settings → Microphone → Allow. |
| "Speech recognition was refused" (iPhone) | Turn on dictation: Settings → General → Keyboard → Enable Dictation. If you opened from the home-screen icon, try the same link in Safari. |
| "needs an internet connection" | The phone's speech service is online-only. Use taps offline. |
| "does not support this language" | Add Arabic (or English) to the phone's dictation/keyboard languages. |
| Nothing happens while the app is talking | Tap the mic bar: it now cuts the spoken prompt off and listens straight away. |

## Important limitations

- **Voice recognition uses the phone's speech service, not an on-device model.** Chrome on Android sends audio to Google's speech servers, and Safari uses Apple's speech recognition, which may also go to Apple servers. That means:
  - voice input may not work with no network (the rest of the app, including tap mode, works offline);
  - spoken audio leaves the device, so **do not use real patient details or operationally sensitive information** with the microphone.
  The cueing-logic tab describes the target design for a fielded device, which would run recognition on the device. This prototype doesn't.
- **iPhone:** speech recognition in a home-screen app has been unreliable on some iOS versions. If the mic bar says recognition is unavailable, open the same link in Safari itself, or use tap mode.
- **Arabic voice prompts** need an Arabic text-to-speech voice on the phone (iPhone: Settings → Accessibility → Spoken Content → Voices → Arabic; Android: Settings → Text-to-speech → install Arabic voice data).
- Training history is stored on that phone only.

## Updating the app

Edit the files, then change `VERSION` at the top of `sw.js` (for example `march-v2`) and upload again. Phones pick up the new version the next time the app is opened online.

## Choosing cases and tracking results

**Browse cases** opens all 59 scenarios grouped by MARCH category, with the case-library code, level (basic, intermediate, advanced) and where the case starts. Search by name or code, filter by level, or show only cases not yet done. Enter the trainee's name there: every scored run is saved on this phone under that name.

**Results** shows runs scored, mean score, cases done, deaths, the mean score by category and recent runs, for one trainee or everyone. **Export CSV** downloads all results (date, trainee, case code, score, outcome, language, input mode) for an instructor's records. Results stay on the device they were run on.

## Instructor link (live control from a second phone)

On the trainee's phone, tap **Instructor link → Create a link** and send the link (or the 8-letter code) to the instructor. The instructor opens it on their own phone, or enters the code under *Are you the instructor?*, to get the **instructor console**: the case, step, phase, time, vital signs and recent events, updated every few seconds.

From the console the instructor can loosen a tourniquet, start a tension pneumothorax, make the casualty vomit, start hidden bleeding (shock), make him cold and wet, put the team back under fire, move the clock on 10 minutes, pause or resume, and send a text message. Each event interrupts the trainee with a cue and the question *what has changed?* — the trainee has to name the problem (rebleed, tension, airway, shock, cold) and then treat it; recognised events are scored. Messages travel through the free public relay **ntfy.sh** under a random code; only the case status is sent. Both phones need an internet connection.

## Before a training session: real-phone checklist

Run **Phone check** on every phone you will use, in the room you will train in. Then, once per phone model:

1. Open the GitHub Pages link with internet, add it to the home screen, close it and reopen it from the icon.
2. Phone check: all items green, or amber with the reason understood. Arabic voice present if you will train in Arabic.
3. Mic tests: *tourniquet* (English) and *نزيف* (Arabic) are both heard.
4. Run **Arm gunshot wound** in hands-free mode, English, to the handover without touching the screen except to start.
5. Run the same case in Arabic.
6. Turn on airplane mode, reopen the app, and start a case: it must work offline.
7. With two phones online, create an instructor link, open the console on the second phone, and send *Loosen a tourniquet* and a message. Both should arrive within a few seconds.
8. Finish one scored case, open **Results**, and export the CSV.

The instructor link sends a status update when the trainee moves to a new step and every 30 seconds otherwise (about 2 to 4 messages a minute), to stay within the free relay's limits.

## After-action report

After a scored run, tap **After-action report** (on the score panel, or **Report** next to any run in Results). It shows the trainee, date, score and outcome; phase scores; vital signs over time with key interventions marked; what was missed or late and why; each error flagged with the TCCC guidance behind it; instructor events; a full timeline of what the medic said and what happened; and space for instructor notes and signatures. **Print or save PDF** produces a clean A4 report (on iPhone, use Share › Print, then pinch out the preview to save as PDF). Notes typed into the report are saved with it. The last 60 reports are kept on the phone.

## Research kit (pre/post validation study)

**Research** sets up a study on the phone. For each participant (identified only by a code such as P-017, with an optional group):

1. **Consent** screen (replace the text with your ethics-approved wording).
2. **Before training:** 10-item knowledge test, 8-item confidence scale (1–5).
3. **Training** on the simulator; scored runs are saved under the participant's code.
4. **After training:** a parallel 10-item knowledge test, the confidence scale again, and the System Usability Scale (SUS, Brooke 1996).

The two knowledge forms (A and B) cover the same topics with different questions, and their order is counterbalanced (alternate participants get A→B or B→A). The summary shows, per group, pre and post knowledge mean (SD), mean change, paired t with degrees of freedom and d<sub>z</sub>, and mean SUS — descriptive only; run inferential statistics in your analysis software.

**Export CSV** gives one row per participant: group, consent and test times, form order, knowledge scores and item answers (A–D), confidence totals and items, SUS score and items, and simulator runs, mean score and cases done. **Back up (JSON)** and **Import from another phone** let you collect data from several phones into one.

Before using it in a study: review the 20 knowledge items for content validity against your curriculum and the current TCCC guidelines, and check the Arabic SUS wording against a validated Arabic translation.

## Case editor

**Case editor** lets an instructor build a new case without code, from the same building blocks as the library: title and story (English, optional Arabic), level, start (under fire or in field care), time since injury, blood already lost; up to four bleeding limbs (gunshot, amputation above or below the joint, near amputation, open fracture; slow, moderate or fast), tourniquet failure, a buddy tourniquet already on; a junctional wound (groin, neck, armpit); airway state; chest injury (open wound with or without tension after a set time, exit wound, tension without a wound, flail); internal bleeding, abdominal wound, pelvic fracture, evisceration; head injury (moderate, severe, herniation, penetrating), eye injuries, blunt mechanism with or without spine restriction; burns, smoke, circumferential burn; wet, cold-water or heat environment; closed fracture and pain.

The editor shows what the trainee will face, what the case will score, and warns when the casualty is likely to bleed to death even with perfect care. Saved cases run with the full physiology, voice, 3D casualty, scoring and after-action report, and appear under **Your cases** in Browse cases. **Share** sends a link that adds the case on another phone; **Save file** and **Import case file** move cases as files.

## Stress inoculation

Settings → **Stress**: *Off*, *Moderate* or *High*.
- **Battle sounds** made on the phone (no downloads): small-arms bursts and explosions under fire, sporadic fire and radio traffic in field care, rotor noise in evacuation. They drop to 30% while the app is listening or speaking so prompts and recognition still work; headphones help. Explosions vibrate the phone where supported.
- **Decision timer**: a bar under the prompt (care under fire 15 s, otherwise 30 s; High 10 s and 20 s). When it runs out the app says *Decide now!* and counts a slow decision.
- **Radio interruptions** (High): the platoon leader asks how long until the casualty can move; answer *wait, out* or *five minutes* by voice or tap, without losing your place.

**Night (red light)** darkens the scene and the screen to red, as under a red head-torch. The after-action report records the stress level, night mode, slow decisions and radio answers. Scores are not changed by stress mode.

## What to train next (spaced repetition)

**Browse cases** opens with up to three **Suggested next** cases for the trainee whose name is entered, and **Results** shows the same for the selected trainee:
- **Review due**: a case scored under 85 comes back the next day; a case scored 85 or more comes back after 3, 7, 14, 30 and then 60 days while the scores stay high. Cards in the list are marked *review due*.
- **Weakest step**: when one MARCH step averages under 80% over the trainee's recent runs (at least 3), a case that trains that step comes first. For example, weak R brings a chest case.
- **Weak area**: a new case in the category with the lowest mean score.
- **New**: the next case in a category not tried yet, at the trainee's level. Intermediate suggestions start after three basic cases scored 85 or more, advanced after three intermediate ones. Every case can still be chosen at any time.

Below the cards, the **practice plan** shows:
- a coaching tip for the weakest step;
- any mistake repeated 2 or more times in the last 10 runs;
- the date of the next spaced review, with **Add a reminder to my calendar**, which downloads a calendar event with an alert. Phones open it in their calendar app.

## Team mode (two medics, two phones)

**Team** → *Create a team* on the lead medic's phone, then send the link or code to the second medic, who taps *Join* with their name. The lead chooses the case and runs it as usual; the second medic's phone mirrors the casualty, vital signs and wounds.

- The **lead medic** handles care under fire, massive bleeding, airway, respiration and evacuation care.
- The **second medic** handles circulation (pelvic binder, access, TXA, blood, calcium), hypothermia and head, and PAWS (monitoring, pain, antibiotics, wounds, splints, the evacuation request), by voice or tap on their own phone. Critical actions still need *affirm*.
- **Closed loop:** each report from the second medic is announced on the lead's phone ("Cpl Noor: TXA given. Say copy"). The lead must say **copy** (or tap Copy) within 10 seconds; the app reminds once. Each missed acknowledgement costs a point, and the report shows how many were acknowledged in time and the second medic's name.
- If the second phone drops out, the lead taps **Take over** and carries on alone.

Both phones need internet; messages use the same relay as the instructor link.

## Screen layout, settings and monitor (reorganized after DART Sim)
- **Session bar** under the device: scenario, Browse cases, Start/Pause, Reset, **⚙ Settings** and **?** (quick guide). Everything else moved into Settings, grouped as Training, Voice and input, Monitor and display, Tools (results, instructor link, research kit, case editor, team mode, phone check) and Instructor lock.
- **Instructor lock:** Settings → Instructor lock sets a 4–8 digit PIN (stored only as a hash on the device). Trainees can still pick cases, start and reset; opening Settings asks for the PIN. "Lock now" re-locks; "Remove PIN" clears it.
- **Monitor:** ECG, pulse-oximetry and capnography (EtCO2) lanes. Values blink red outside the limits (HR <50 or >130, systolic <90, SpO2 <90, RR <8 or >30, EtCO2 <25 or >50, temperature <35°). Tap the monitor to enlarge it; tap again or press Esc to shrink.
- **Monitor sound** (Settings → Monitor and display): Off (default), Alarms, or Pulse tone + alarms. The pulse tone drops in pitch as saturation falls. Sounds play only while a run is going.
- **Instructor console → Monitor:** the instructor sets HR, systolic BP, SpO2, RR, EtCO2 and temperature with − / + or by typing. *Live* sends each change at once; *Staged* collects changes until "Send changes". "Change over" ramps the values over 15 s to 2 min. "Back to physiology" hands the monitor back to the model. These overrides change only what the trainee sees (monitor and vital-signs card), not the physiology or the score; use the events above them to change the casualty. Each override is logged in the run for the debrief.
- **Tablet landscape** (≥1000 px wide): the 3D casualty and monitor sit on the left and the voice device on the right, so both are visible without scrolling.
- **Keyboard:** 1–9 answer, Space microphone, A/N yes/no, S settings, ? guide, Esc close. The quick guide has a Print button.

## TCCC tiers (scope of practice)
Settings → Training → Tier: **Tier 1 All Service Members**, **Tier 2 Combat Lifesaver**, **Tier 3 Combat Medic/Corpsman** (default) and **Tier 4 Combat Paramedic/Provider**. Scope follows the TCCC *Skill Sets by Responder Level* master list.
- The aid bag shows only that tier's kit: IFAK, CLS bag, medic aid bag, or advanced provider kit.
- When the correct next step is above your tier, the app tells you which tier it needs and asks you to **call the medic**. The medic arrives after 2 minutes in field care or 30 seconds in evacuation (at once for mass-casualty triage), while the physiology keeps running, then does those skills. "The medic has done: …" is read out, and each one is logged.
- Choosing "Do it myself" is blocked and scored as a scope error (−5). Runs where the medic was called get a "Scope of practice" score item.
- Some prompts carry a tier note, for example no nasal airway at Tier 1, no suction below Tier 3, and capnography targets at Tier 4.
- The monitor's EtCO2 (capnography) trace appears only at Tier 4, unless the instructor sets EtCO2.
- The quick guide (?) has a table of the main skills by tier.

## Scenes: environment, phase and sound
- **Environment per case:** desert, urban compound, convoy route (burnt vehicle, crater, smoke), burning vehicle (flames, firelight), mountain valley, woodland, cold rain, river crossing, contaminated area (warning sign, yellow haze), extreme heat.
- **Care under fire:** red-tinted frame and device, tracers with muzzle flashes, dust strikes near the casualty, blasts with a screen flash and camera shake, denser dust haze.
- **Tactical field care:** the casualty is behind cover (sandbags, or concrete blocks in built-up areas), amber theme, sporadic distant fire and radio traffic.
- **Tactical evacuation care:** aircraft cabin with red light, rotor and turbine noise, vibration and lamp flicker, blue-green theme.
- **Casualty:** breathing sounds follow his airway and breathing (snoring when obstructed, gurgling with vomit, rapid shallow breaths with tension or a high breathing rate). He groans when in pain and sometimes speaks: "I'm hit!", "I can't see!", "Mama!" for the child, "Where are you taking me?" in the aircraft. His lines appear as a speech bubble and in the log, and avoid answer keywords.
- **Settings → Monitor and display → Scene sound:** Off, On (default) or Loud. Stress mode raises the rate of fire and blasts. All sound drops to about a quarter while the app listens or speaks.

## Performance and battery
- The 3D view draws about 8 frames a second when nothing is happening (before Start or while paused), 30 during a run, and full speed only while you drag, zoom or the camera is moving or shaking.
- Per-case labels, scenery materials and textures are released when you change case, so long sessions don't build up graphics memory.
- The vital-signs card, wound list and timer bars are rewritten only when their content changes.
- Scene sound stops, and its audio engine suspends, whenever the app is in the background.
- Opening the app waits at most 2.5 s for the network, then starts from the offline copy; the update downloads in the background for next time.
- Fonts load without blocking the first screen.

## Tutorial (🎓 in the session bar)
**Lesson:** a narrated lesson on the essentials of TCCC, about 12 minutes in seven chapters:
1. What TCCC is, and why
2. The three phases
3. M — massive bleeding
4. A and R — airway and breathing
5. C and H — circulation, cold and head injury
6. PAWS, records and handover
7. Tiers and common mistakes

Each step changes the 3D casualty and scene to match: the phase environment, tourniquet, chest seal, packing, IV/IO and warming, with the camera framing the region discussed.
- Narration is spoken in the app language with captions (CC), and has Play/Pause, Previous and Next controls.
- Each chapter ends with two questions with feedback and a button to practise a matching case.
- Finished chapters are ticked.
- A lesson uses its own demo casualty: an interrupted run and saved results are left untouched.
- The content follows the CoTCCC TCCC Guidelines (25 Jan 2024, including the 2024 airway changes) and Eastridge et al. 2012.

**Ask the tutor:** a chat with Claude, grounded in a summary of the same guidelines.
- Needs a connection.
- Replies in the app language and mentions which tier performs a skill.
- Ends each answer with the guideline section it used.
- Refuses real-casualty management and off-topic questions.

The server lives in `tutor-server/`, a Netlify function at `https://march-tutor.netlify.app/api/tutor`:
- The Anthropic API key stays on the server as the `ANTHROPIC_API_KEY` environment variable (Functions scope).
- An optional class code is set in `TUTOR_CODE`; learners enter it once.
- Each device is limited to 8 questions a minute.
- Only the app's address may call it.
- Each answer is capped at 700 tokens; the system prompt is cached to reduce cost.
- `TUTOR_MODEL` overrides the model (default `claude-sonnet-5-5`).
- In the browser, `localStorage['march-tutor-url']` overrides the endpoint.

## Monitor and findings (casualty card)
The casualty card shows six readings: heart rate, SpO2, systolic BP, respiratory rate, consciousness and skin. Each shows only what the trainee could know at that moment, labelled with where it came from:
- **From the report:** whatever the case stem states, e.g. "talking", "snoring", "pale and sweaty", "fast pulse". A custom case gets these automatically from its stem text.
- **Assessed:** these appear live as the assessment reaches each step. Airway reveals consciousness; Respiration reveals the respiratory rate; Circulation reveals the radial pulse, heart rate and skin. The 3D torch, stethoscope and pulse-oximeter also reveal them. Until blood pressure is measured, the BP tile shows the radial pulse (strong, weak or absent) as an estimate.
- **Monitor:** HR and SpO2 come from the pulse oximeter. Systolic BP and the measured respiratory rate come from the full monitor.

Anything not yet available shows "—" with how to get it.

The same six readings, with the same rules, replace the old monitor overlay. They now sit in a bar between the 3D view and the aid bag, so nothing covers the casualty.
- **Waveforms:** the strip appears only once a monitor is connected. The pulse oximeter (bag tool or the monitoring step) gives the SpO2 waveform. The full monitor adds the ECG, and EtCO2 at Tier 4.
- **Source dots:** amber = from the report, white = assessed, green = monitor.
- **Size:** tap the panel to enlarge it and show each reading's source or hint. The – button minimises the bar to its title, and the app remembers this.
- **"Show all vital signs"** no longer reveals the monitor before it is connected.

## Airway per TCCC 2024 (Change 24-1)
For an unconscious casualty, the airway step is now head tilt with chin lift, or jaw thrust, then the recovery position with the head tilted back and the chin away from the chest. A nasal airway is no longer expected. If the trainee places one anyway (3D bag), the app accepts it and notes that it is now kept for breathing support. Scoring, the wound list, the expected-actions list, coaching hints and the 3D tools all follow this.

## Ask the tutor why (score card)
After a run, "🎓 Ask the tutor why" opens the tutor with a fresh conversation and sends the case, the tier, the score, the cause of death if any, each item where points were lost (with the app's note) and each flagged error. The tutor explains each one against the guidelines and ends with the single thing to fix first. After a perfect run it suggests what to review next and how the case could be made harder. This needs the tutor server to be deployed.

## Case variation (Settings → Training → Case variation, on by default)
Each run gets a random seed that shifts:
- limb bleeding rates (85–120%)
- junctional bleeding rate (85–120%)
- time to tension pneumothorax (75–130%)
- internal bleeding (85–115%)
- starting blood loss (±0.08 L)
- starting temperature (±0.3 °C)

Trainees can't memorise exact timings, but every case stays winnable with correct care: all 59 cases scored 100 on five separate variation runs. The seed is saved with each result. Switching variation off restores the fixed cases. Assessment mode always uses variation.

## Assessment mode (Settings → Tools → Assessment)
- **Setup:** pick a station set: Core MARCH (arm, groin, chest, rollover, head injury with shock) or Extended (adds facial gunshot wound, burns, pelvis). Enter the trainee's name. The tier comes from Settings.
- **During the stations:** no hints, no coaching, no spoken or on-screen corrections, no tier notes, and no case switching. A bar under the 3D view shows the trainee and station number. The score card stays hidden until the end.
- **Pass rule per station:** the casualty is alive at handover, there is no critical-severity error, and the score is 80 or more.
- **Competency record:** overall Competent / Not yet competent, mean score, each station's score and result with any critical errors or cause of death, the pass rule, and lines for the instructor's name, signature and date. It can be printed or saved as a PDF.
- **History:** past records are kept on the device (last 50) and can be reopened from the Assessment sheet.
- **Locking:** set the Instructor lock PIN so trainees can't open Settings to abandon or restart an assessment.

## Class results, instructor accounts and data protection
**Roles**
- **Administrator:** signs in to the Class dashboard with the admin key (the `INSTRUCTOR_KEY` secret on Netlify). Adds instructors, revokes their keys, sees every class, reads the audit log and manages older classes.
- **Instructor:** signs in with a personal key from the administrator (shown once, stored on the server only as a hash). Sees and manages only their own classes.
- **Trainee:** joins one class with its 8-character code. Needs no account.

**Instructors** (Settings → Tools → Class dashboard):
1. Sign in with your key.
2. Create a class: give it a name, choose whether trainees are listed by **name** or by **trainee number** (no names are stored), and choose when results are deleted (3, 6 or 12 months).
3. Give trainees the class code, for example `DH59-5WC8`.
4. Open a class to see the dashboard: headline figures, who needs attention, a skills grid, results by trainee and by case, and CSV export.

Instructors can also:
- replace a class code (the old one stops working);
- change the deletion date;
- delete one trainee's results, or the whole class.

Each deletion needs a second tap to confirm. **This device** still shows the results saved on that phone, with no server.

**Trainees** (Settings → Tools → Join a class):
1. Enter the class code.
2. Read what is sent, who sees it and when it is deleted.
3. Enter your name or trainee number, tick to agree, and join.

Nothing is sent before you agree. Results are queued on the phone when there is no signal. **Delete my results** removes everything this phone sent to the class. **Leave class** stops sending.

**Data protection** (details in [PRIVACY.md](PRIVACY.md)):
- **Minimum data:** only the name or number, case, tier, score, phase scores, error codes, key timings, language, input mode and variation seed. No audio, location or contacts. Unknown fields are dropped and lengths are capped.
- **Consent:** the consent version and time are recorded for each phone.
- **Access:** an instructor sees only their own classes. Keys are compared as hashes in constant time, and a revoked key stops working at once.
- **Retention:** a class and its results are deleted on its deletion date, both by a daily clean-up and whenever the class is next opened. Results from the old shared class code are kept for 12 months, and audit entries for 24 months.
- **Audit log:** class views, deletions, code changes, deletion-date changes, and instructor additions and revocations are recorded. Each entry says who did what, and when.
- **Hardening:** request sizes are capped and a class holds at most 5000 results. Trainee-supplied text is escaped everywhere it is shown. The administrator is warned if the admin key is shorter than 20 characters. The AI tutor answers only with the shared tutor code or the code of an open class, and refuses when neither is set.
- **Transport:** HTTPS only. Only the app's address may call the server, and each address is limited to 30 requests a minute. The server sends no cache headers.

**Server** (`tutor-server/`, stored in Netlify Blobs):
- `functions/results.mts`: trainees send results and delete their own; instructors read a class.
- `functions/manage.mts`: accounts, classes and the audit log.
- `functions/purge.mts`: the daily clean-up.
- `functions/backup.mts`: a daily backup of every class, kept 7 days. The administrator can restore a class deleted by mistake, or download a backup, from **Backups** in the dashboard.
- `lib/acct.mts`: shared helpers.

Setup: keep `INSTRUCTOR_KEY` as a Netlify secret available to Functions, then sign in with it to add instructors. `TUTOR_CODE` is still accepted, so phones that joined before accounts existed can send results they have queued; those results appear under **Older classes**. Tests: `tests/server/accounts.test.mjs` and `tests/test_class_accounts.py`.

## Automated tests
`tests/` holds the automated test suite. It runs on every push (GitHub Actions → *tests*) and covers:
- every case played guided three ways (tapping, English voice, Arabic voice);
- unguided mode and the unguided assessment;
- the dashboard;
- phone layout in both languages;
- the live instructor link;
- class accounts end to end, plus the class server on its own.

See `tests/README.md` to run it locally (about 4 minutes).

## AI tutor evaluation
`tools/tutor_eval/` holds 62 test questions covering core content, Change 25-1, tier scope, Arabic, safety, follow-ups and debriefs. Each question has automatic checks, and the runner writes a report and a rating sheet for two expert raters. Run it from GitHub Actions (*tutor evaluation*) or with Node. See `tools/tutor_eval/README.md`. The tutor's prompt is in `tutor-server/lib/prompt.mts`, shared by the tutor and the evaluation.

## Graphics (December 2026)
- **Rendering:** filmic tone mapping, a cool rim light, 2048-px soft shadows on screens larger than 700 px (1024 on phones), and anisotropic texture filtering.
- **Environment:** a gradient sky dome with sun glow that follows each setting and turns off at night and in the aircraft. The ground is 60 × 60 m, gently rolling outside the casualty area, with grained, rippled sand and relief.
- **Casualty:**
  - a detailed multi-tone camouflage uniform, scaled to real size on every part (so it no longer stretches along limbs)
  - a rounded plate carrier with webbing, side band, shoulder straps, three pouches and a radio pouch
  - a helmet with camouflage cover and night-vision mount
  - ears and a mouth
  - gloves, sleeve cuffs, shaped boots with soles and laces, knee pads, thigh pockets and a belt
  - a soft contact shadow under the body

  The child keeps civilian clothes and no kit.
- **Wounds and blood:** each wound is a dark core with a wet, irregular stain soaked into the clothing. Blood pools have irregular glossy edges and still grow with blood loss.
- **Props:** shaped sandbags with colour variation, faceted rocks and fuller trees.
- **Performance:** about 34,000 triangles; 1–2 ms of JavaScript per frame; no texture build-up across cases.

## Casualty body model (December 2026)
- The casualty is now a rigged human model (Quaternius *Ultimate Modular Men*, CC0) instead of the capsule figure: a SWAT body with a plate carrier, gloves and boots, re-coloured in desert camo, with a face (head from the *Casual* character) under the helmet. The child case uses the civilian *Casual* character.
- `assets/human.bin` (≈400 KB, ≈160 KB gzipped, cached offline) holds both characters, pre-baked lying on their back by `tools/bake_human.py`. On each case the app bends the model onto the same joint positions the tools use, so tourniquets, dressings, seals and lines land where they did before.
- Amputations cut the model at the wound level with a stump; the near-amputation lower leg/forearm is angled; unconscious casualties have closed eyes and a tilted head; eye injuries show on the eyes; breathing moves the chest.
- Taps hit the visible body; the part (head, neck, chest/abdomen, pelvis, upper/lower limb, hand) comes from where you touched the model.
- If `human.bin` fails to load, the app falls back to the capsule figure.
- Credits: see `assets/CREDITS.md`.

## Kit panel (December 2026)
- Tabs are the MARCH steps: **M · A·R · C · H·Check · PAWS·E** (plus All), one line on a phone; full names show on long-press/hover and to screen readers.
- The kit opens on the tab for the current step as the case moves on. It never switches while a tool is in hand, and it stays where the trainee put it in blind training and assessment (no hints).
- Tools are a grid (five across on a phone), so every item in a tab is visible without swiping; All scrolls up and down.
- On phones and tablets the kit stays fixed at the bottom of the screen while the casualty is in view; **▾ Hide** shrinks it to the tab row (remembered), and tapping a tab opens it again.
- With a tool in hand, a bar shows "Tourniquet — tap the casualty where it goes, or drag it there" with **Cancel**.
- Tiles show what is already on the casualty: ✓, or ×2 for two tourniquets/needles (from the case state, no invented kit counts).
- A **Recent** row offers the last three items used, when they are on another tab (reset each case).
- **Press and hold** a tile for a short card on what it is for, with **Use this**. Cards are hidden in blind training and assessment.

## Easier screens (December 2026)
**Class dashboard**
- Tabs: Overview · Trainees · Skills · Cases, with period / case / tier filters on one row.
- Overview opens with **Needs attention**: trainees with a failed last assessment, a casualty death in a recent run, the same error in 2 of their last 3 runs, a mean under 70 or falling scores, plus the class's weakest MARCH step. Tap a name for their detail.
- Headline numbers (with a pass-rate ring), class score over time, and a trainee × MARCH heat grid (green ≥85%, amber 60–84%, red <60%).
- Trainee cards: traffic-light colour, mean and trend, a small score line, M-A-R-C-H-P-E chips, passed/failed badge and the main issue; sortable.
- The class name and key are remembered, the class loads by itself when the dashboard opens, and it refreshes every minute while open.

**Simulator screen (phones and tablets)**
- The answer choices also appear as buttons on the 3D view's prompt bar, so casualty, prompt, answers and kit fit on one screen.
- Starting a case scrolls the casualty to the top of the screen.
- Shorter header (description shows two lines; tap to expand), controls on two rows, and the voice/tap explanation folded under "How voice and tap modes work".
- Landscape phones get a compact one-row kit so the casualty stays in view.

## Clinical content governance (December 2026)
- **One source for guideline version and drug regimens:** `GL` in `src/js/16-lesson.js` (version stamp, review date, antibiotic text). The lesson uses it, and the Tutorial shows "Content: TCCC Guidelines … · reviewed <date>".
- **TCCC Change 25-1 (Dec 2025) applied everywhere:** cefadroxil 1 g PO daily (or cephalexin 500 mg QID); ceftriaxone 2 g IV/IO/IM daily if unable to swallow. The lesson and the AI tutor's knowledge no longer teach moxifloxacin/ertapenem; penetrating eye injury follows the same regimen.
- **`tools/content_check.py`** fails if a superseded regimen appears in the app or the tutor knowledge, or if the app and tutor review stamps disagree. It runs on every push (GitHub Actions, `.github/workflows/checks.yml`). When CoTCCC publishes a change: update `GL`, the cases and `tutor-server/lib/knowledge.mts`, add the replaced terms to `SUPERSEDED`, and bump `reviewed`.
- The tutor knowledge change takes effect after the Netlify site redeploys.

## Unguided mode and unguided assessment (December 2026)
**Settings → Guidance:** *Guided* (prompts every step, as before) · *Prompt only when stuck* (silent; one nudge after ~25 s with no action, −3 points each) · *Unguided* (no prompts).
- In unguided mode there is no MARCH phase strip, no step questions, no answer buttons on the console or the 3D view, and the kit opens on **All** and never follows the phase. The trainee decides what to do and in what order:
  - **kit on the casualty** (tourniquet on a limb, seal or needle on the chest, hand/stethoscope/torch to assess, drugs without a target),
  - **Actions…** — every action A–Z with search and body-area filters (tourniquet asks which limb, needle and seal which side),
  - **voice** — say the action ("tourniquet right leg", "blood sweep", "chest seal left").
- **Findings only on request:** "Check the airway", "Expose and check breathing", "Check radial pulse and skin", blood sweep, pupils, back, pelvis, head-to-toe, monitor. The monitor tiles fill in as things are assessed.
- The casualty keeps deteriorating in real time; untreated bleeding, tension or airway problems kill.
- **The trainee changes phase:** "Move the casualty into cover" (care under fire → field care), "Load for evacuation" (→ evacuation care), "Hand over (MIST) and finish" ends the case (40 min sim-time limit).
- **Scoring after the run** from the action log: critical actions done or missed, bleeding before everything else, under-fire discipline, time to tourniquet/packing, tension decompressed within 2 min of onset, airway, seal, shock care (blood or medic called, by tier), TXA, binder, hypothermia, head/eye/spine, PAWS, card and evacuation request, reassessment in evacuation, oxygen, handover; harmful actions deduct (unneeded tourniquet or needle, oral drugs when he cannot swallow, wrong tourniquet site). The score page shows **What you did** (timed) beside **Expected, in order**.
- **Assessment mode uses unguided** (Tier 1: prompt only when stuck). Results record guided / unguided / nudged, shown in the dashboard.
- Supported: 31 cases (all core assessment cases). Cases built on scripted events (mass casualty, two casualties, burns, crush, heat/cold, cardiac arrest, tourniquet failure, prior tourniquet, detainee, child) run guided.

## Full test pass and fixes (7 Dec 2026)
Tested: 59 cases guided in English and Arabic (118 runs), 3D tools, layout (EN/AR), picking, team play, instructor console and vital-sign board, lesson, AI tutor, class dashboard, assessment, after-action report, findings, resume, stress, sound, study harness, case editor, variation, phone check, text scan; unguided mode with an expert policy on all 31 supported cases and random-action fuzzing on all 59 (`tools/test_unguided.py policy|fuzz`, run with the app served on :8766).
Fixed:
- Unguided: a target action (tourniquet, seal, needle) without a valid limb or side threw an error; it now asks "Which limb?" / "Which side?".
- Unguided × instructor console: injects (rebleed, tension, airway, shock, cold, ambush) no longer jump to the guided "something changed" step or announce the event; the change just happens and the trainee has to find it.
- Unguided never applies to the lesson or team play; "Reassess" after an unguided handover no longer drops into the guided tree.
- Blood sweep no longer reports a limb twice after a tourniquet fails.
- The action sheet follows a language switch while open.
- Voice in unguided mode: short aliases in English and Arabic ("TQ right leg", "pack", "nine line", "مسح النزيف", "عاصبة الساق اليمنى"), the limb or side is read from the whole sentence ("put a tourniquet on the right leg"), and number words no longer trigger the first actions.
- Competency record: clean error list and UAE date format.

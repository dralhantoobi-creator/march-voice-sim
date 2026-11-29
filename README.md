# MARCH Voice Simulator: phone app

A bilingual (English / Arabic) TCCC MARCH voice-assistant training simulator that installs on iPhone and Android from the browser. It works offline, keeps the screen awake during a run, vibrates on alerts (Android) and listens for spoken keywords through the phone microphone.

**Training tool only.** It is not a clinical device; local protocol and medical direction govern.

## What's in the folder

| File | Purpose |
|---|---|
| `index.html` | The whole app: simulator, prompt tree, cueing logic, error rules, AI-vs-card matrix, training scores |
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

## 3. Use the microphone

Choose **Input** on the device panel:

- **Tap (simulated noise):** the original mode. Recognition errors are simulated from the noise slider.
- **Microphone, push to talk:** tap the mic bar (or press Space on a keyboard), say the keyword.
- **Microphone, hands-free:** the app listens between its own spoken prompts and pauses while it is talking.

Allow microphone access when the phone asks. The app listens in the language you have selected: English (en-US) or Arabic (ar-AE). It also accepts the keyword in the other language, plus a few common variants (for example "ما في" for "لا يوجد", "تمام" for "مؤكد").

How it decides what it heard:
- Confidence 0.85 or higher on a non-critical step: accepted.
- 0.60–0.85, or any critical action (tourniquet, chest seal, needle decompression, airway, TXA, blood, conversion): read back, and you answer **affirm / negative** (**مؤكد / سلبي**).
- Below 0.60, or no keyword matched: "say again".
- Anytime: "say again" / "أعد" repeats the prompt; "quiet" / "صمت" mutes everything except critical alerts for 2 minutes.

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

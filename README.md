# 🎂 Happy 17th Birthday, Nampan

Birthday website in the same pastel-pink style as the "3 months" site. All on-screen text is in English.

## Flow
1. Enter the 6-digit code (currently `000000`)
2. A stream of cards flies across the screen, then the birthday card lands. Tap it to open.
3. Cake: tap **Light the candles**. The room goes dark and 17 candles light up one by one, then a 6-second "Make a wish" ring runs.
4. Tap **I made my wish**, then **shake the phone** to blow out the candles. If shaking doesn't work, she can blow into the mic or tap instead.
5. Envelope: tap it to open, then write a letter to her future self and tap **Seal my letter**.
6. The letter is sealed until **4 Dec 2027, 00:00 Bangkok time**. The page shows a countdown, and from that moment she can open and read it.

## Viewing on this computer
```
cd nampan-birthday
python3 -m http.server 8765
```
Then open http://localhost:8765

To clear a test letter and draft saved in this browser, open http://localhost:8765/?reset (it never touches Firebase).

**Shaking only works on a real iPhone over HTTPS.** The live site is on GitHub Pages: https://pug-03.github.io/Birthday_Nampan/ (every push to `main` redeploys it in about a minute).

## What to edit
| What | Where |
|---|---|
| 6-digit code | `js/config.js` → `PIN_HASH` (run `printf '123456' \| shasum -a 256` in Terminal and paste the result) |
| Card message | `index.html`, the `book-page` section |
| Letter prompts | `index.html`, the `letter-form` section |
| Music | Put a file at `media/music.m4a` (a mute button appears automatically) |
| Firebase | `js/config.js` → `FIREBASE_CONFIG` |

## Firebase
- Until a config is set, the letter is saved **only in that browser** (for testing).
- Once a config is set, paste the contents of `firestore.rules` into Firestore → Rules → Publish.
- The rules let the letter be written **only once**, and **the server refuses to let anyone read it before 4 Dec 2027**, even if the phone's clock is changed.
- ⚠️ After connecting Firebase, don't seal a test letter. It's write-once, so a test letter would take the real letter's place. If that happens, delete the `letters/nampan` and `sealed/nampan` documents in the Firebase Console.

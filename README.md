# For Lakshu, from Mushy ♡ (v2)

Update files: `index.html`, `style.css`, `script.js`. Photos are NOT in this zip, so your own photos are never overwritten.

## Upload to GitHub
1. Extract the zip.
2. Repo `for-lakshu` > **Add file > Upload files**. Drag in `index.html`, `style.css`, `script.js` (and README.md if you like). Commit. GitHub replaces the old versions.
3. Wait ~1 minute, then hard refresh the site (Ctrl+Shift+R).

## Photos
`memory1.jpg` ... `memory6.jpg` can sit in the main folder (as now) or in a `photos/` folder; the site checks both. Delete a photo to hide its Polaroid. Captions: `MEMORIES` list at the top of `script.js`.

## Gift-tree video page (new)
After "WAITTTT, REALLY?!" a button "One more surprise 🎄" opens a Christmas tree with gifts. Tap a gift to play a video.
Upload your videos to the repo as `video1.mp4` (first gift) and `video2.mp4` (second gift). Each must be MP4 (H.264), under 25 MB.
Only gifts whose video exists appear. With no videos, the surprise button stays hidden.
Captions: `GIFTS` list in `script.js`.

## 2027 list (final screen)
After the gifts (or straight after "WAITTTT, REALLY?!" if there are no videos), "One last thing ✨" opens a "Our 2027" badge. Tapping it reveals 27 things to do together. Each can be ticked off (saved on that device).
Edit the 27 lines in the `WISHES` list at the bottom of `script.js`.

## Hug + ring box scene (new)
After the gift tree (or straight after "WAITTTT, REALLY?!" when there are no videos), a scene with two teddies appears.
Tap the heart 3 times: the teddies hug, a ring box appears, tap it to open. Then "On to our 2027 list" continues.
The banner text ("Mushy ♡ Lakshu") is in index.html (id="banner").

## "Yes, my Mushy" now continues
Clicking "Yes, my Mushy ♡" shows the YAY line and a button "There's more for you ♡", which leads to the celebration screen and then the same ending as the other path (surprise, gift tree, hug scene, 2027 list).

## Hint for the other answer
After "Yes, my Mushy ♡" is clicked, a "psst, peek here too ♡" sticker with an arrow and a soft pulse points at "I need a little time", so he can also see that path.

## Sound (new)
- Soft sound effects are built in (no files needed): taps, envelope, gifts, hug, ring box, list ticks, finale.
- Optional background music: upload an MP3 named `music.mp3` (under ~5 MB, royalty-free recommended). If it's missing, only the effects play.
- A round speaker button (bottom-right) mutes/unmutes everything; the choice is remembered. Music pauses while a gift video plays.

# BCC Golf for Fitbit Sense (and Versa 3)

A small standalone watch app: front, middle and back yards to the Avon greens using the watch's own GPS.
The phone can stay in the bag. Nothing here touches the main app or the database.

![preview](preview.png)

- Middle = centre of the traced green edge; front/back = where the line from you through the middle crosses
  the edge. Same maths as the GPS tab in the phone app.
- Hole picks itself: standing on a blue tee at the start picks that hole; after you've been on a green,
  walking to the next tee moves to the next hole. Tap the left or right side of the screen to change hole by hand.
- GPS light: green "GPS ready" at 5 yds or better, yellow up to 10, red above.
- The app keeps running when the screen dims. Press the button to leave it.

Only the original Sense and Versa 3 can run it (Sense 2 / Versa 4 don't allow third-party apps).

## Install on the watch (private link, no review)

1. Go to https://gam.fitbit.com on a computer and sign in with the Google account your Fitbit uses.
2. New App → upload `build/app.fba` (a copy is in the project files as `fitbit/bcc-golf-sense.fba`).
   Add the screenshot `preview.png` if it asks for one.
3. Leave it private and copy its private install link.
4. Open that link **on the phone** (from email or the phone's browser), which opens the Fitbit app → Install.
5. On the watch, allow Location when asked. Open "BCC Golf" from the app list.

## Rebuild after greens change

Green edges / tees live in `data/greens.json` (copied from the `greens` table: hole, tee, outline).
After re-tracing in the admin GPS tools, refresh that file, then:

```
npm install --ignore-scripts
npm run build        # regenerates app/greens.js and writes build/app.fba
```

Upload the new `.fba` as a new version of the same app in the Gallery App Manager.

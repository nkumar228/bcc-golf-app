// BCC Golf for Fitbit Sense / Versa 3: front, middle and back yards to the Avon greens using the watch's GPS.
import document from "document";
import { geolocation } from "geolocation";
import { me } from "appbit";
import { display } from "display";
import * as fs from "fs";
import { GREENS } from "./greens";
import { yardsTo } from "./yards";
import { step, nextHole, prevHole } from "./holes";

const $ = id => document.getElementById(id);
const FILE = "state.json";
let state = { hole: 1, started: false, onGreen: false, at: 0 };
let fix = null, acc = null;

// Pick up where you left off if the app was opened in the last 6 hours (same round).
try {
  const s = fs.readFileSync(FILE, "json");
  if (s && Date.now() - s.at < 6 * 3600 * 1000) state = s;
} catch (e) {}
const save = () => { state.at = Date.now(); try { fs.writeFileSync(FILE, state, "json"); } catch (e) {} };

// Keep running when the screen dims, so the hole and GPS keep up while you walk.
try { me.appTimeoutEnabled = false; } catch (e) {}

function render() {
  const g = GREENS[state.hole];
  $("hole").text = "HOLE " + state.hole;
  $("info").text = "PAR " + g.par + " · " + g.yds;
  if (fix) {
    const y = yardsTo(g, fix);
    $("mid").text = String(y.m);
    $("back").text = y.b === null ? "--" : String(y.b);
    $("front").text = y.f === null ? "--" : String(y.f);
  } else {
    $("mid").text = "--"; $("back").text = "--"; $("front").text = "--";
  }
  if (!fix) { $("gps").text = "Waiting for GPS"; $("gps").style.fill = "#e53935"; }
  else if (acc <= 5) { $("gps").text = "GPS ready"; $("gps").style.fill = "#43a047"; }
  else if (acc <= 10) { $("gps").text = "GPS ± " + Math.round(acc) + " yds"; $("gps").style.fill = "#fdd835"; }
  else { $("gps").text = "Weak GPS ± " + Math.round(acc) + " yds"; $("gps").style.fill = "#e53935"; }
}

function onFix(p) {
  const c = p.coords;
  fix = [c.latitude, c.longitude];
  acc = c.accuracy != null ? c.accuracy * 1.0936133 : 99;
  if (acc <= 15 && step(state, GREENS, fix) !== null) { save(); try { display.poke(); } catch (e) {} }
  render();
}
function onErr() { render(); }
geolocation.watchPosition(onFix, onErr, { timeout: 60 * 1000, maximumAge: 5000 });

// Tap the left or right side to change hole by hand. That also stops the start-of-round tee check.
$("prev").addEventListener("click", () => { state.hole = prevHole(state.hole); state.started = true; state.onGreen = false; save(); render(); });
$("next").addEventListener("click", () => { state.hole = nextHole(state.hole); state.started = true; state.onGreen = false; save(); render(); });

me.addEventListener("unload", save);
render();

// Driftchart — The Long Survey: entry point. Wires the canvas, the input,
// the fixed-step simulation and the renderer together, and stages the
// ?shot= scenes the screenshots are taken from.

import { STEP, VIEW } from "./config.js";
import { Input } from "./input.js";
import { drawWorld, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from "./render.js";
import { stageShot } from "./shots.js";
import { World } from "./world.js";

const canvas = document.getElementById("view");
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext("2d");

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7) || 7;
const world = new World(seed);
const input = new Input(canvas);

let screen = SCREEN_TITLE;
let paused = false;
let muted = false;
let best = 0;
let audio = null;

if (params.has("shot")) {
  const staged = stageShot(params.get("shot"), world);
  screen = staged.screen;
  best = staged.best;
  drawWorld(ctx, world, screen, best);
} else {
  runLive();
}

function beep(freq, seconds) {
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.05;
    osc.connect(gain).connect(audio.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
    osc.stop(audio.currentTime + seconds);
  } catch {
    // Sound is a garnish; a silent browser never stops the survey.
  }
}

function worldPoint(click) {
  const ship = world.ship;
  const camX = Math.max(0, Math.min(2600 - VIEW.width, ship.x - VIEW.width / 2));
  const camY = Math.max(0, Math.min(1900 - VIEW.height, ship.y - VIEW.height / 2));
  return { x: click.x + camX, y: click.y + camY };
}

function runLive() {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    if (input.pauseWanted) { paused = !paused; input.pauseWanted = false; }
    if (input.muteWanted) { muted = !muted; input.muteWanted = false; }
    if (input.restartWanted) {
      input.restartWanted = false;
      world.reset();
      screen = SCREEN_PLAY;
      paused = false;
    }
    const click = input.takeClick();
    if (screen === SCREEN_TITLE && (input.startWanted || click)) {
      screen = SCREEN_PLAY;
      input.startWanted = false;
    } else if (click && screen === SCREEN_PLAY) {
      const point = worldPoint(click);
      world.nav = world.bodyNear(point.x, point.y, 90) || { x: point.x, y: point.y };
    }
    if (screen === SCREEN_PLAY && !paused) {
      acc += dt;
      while (acc >= STEP) {
        acc -= STEP;
        const stepInput = input.read(world.ship.angle);
        if (world.nav) {
          const dx = world.nav.x - world.ship.x;
          const dy = world.nav.y - world.ship.y;
          if (Math.hypot(dx, dy) > 130) stepInput.aimAngle = Math.atan2(dy, dx);
        }
        const before = world.charted;
        world.step(STEP, stepInput);
        if (world.charted > before) beep(880, 0.18);
        if (world.over) {
          screen = SCREEN_OVER;
          best = Math.max(best, world.score());
          beep(world.won ? 660 : 180, 0.4);
          break;
        }
      }
    }
    drawWorld(ctx, world, screen, best);
    if (paused && screen === SCREEN_PLAY) {
      ctx.fillStyle = "rgba(3,6,14,0.55)";
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.fillStyle = "#eaf4ff";
      ctx.font = "700 34px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("PAUSED", VIEW.width / 2, VIEW.height / 2);
      ctx.textAlign = "left";
    }
  }
  requestAnimationFrame(frame);
}

// Driftchart — the posed scenes behind ?shot=start|play|end.
// Each scene flies the real rules forward from a fresh sector with a simple
// survey pilot (aim at the nearest uncharted body, thrust in bursts, hold E
// to scan when close), so every screenshot is a frame a player could reach,
// and the same seed always gives the same frame.

import { SHIP, STEP } from "./config.js";
import { EVENT_LOST, EVENT_WON } from "./world.js";
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from "./render.js";

function nearestOfKind(world, kind) {
  const ship = world.ship;
  let best = null;
  let bestDist = Infinity;
  for (const body of world.bodies) {
    if (body.kind !== kind) continue;
    const d = Math.hypot(body.x - ship.x, body.y - ship.y);
    if (d < bestDist) { bestDist = d; best = body; }
  }
  return best;
}

function pilotInput(world) {
  const ship = world.ship;
  let target = world.nearestUncharted(ship.x, ship.y);
  let mode = "scan";
  if (!target || world.charted >= 12) { target = world.base; mode = "home"; }
  // A prudent surveyor tops up before the tank runs dry: scoop at a gas
  // giant when one is near, otherwise make for the Port.
  if (mode === "scan" && ship.fuel < 34) {
    const giant = nearestOfKind(world, "gas giant");
    if (giant && Math.hypot(giant.x - ship.x, giant.y - ship.y) < 620) {
      target = giant;
      mode = "scoop";
    } else {
      target = world.base;
      mode = "refuel";
    }
  }
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const dist = Math.hypot(dx, dy);
  const wanted = Math.atan2(dy, dx);
  const speed = Math.hypot(ship.vx, ship.vy);
  const reach = mode === "scan" ? SHIP.scanRange + target.radius - 8 : target.radius + 20;
  const close = dist < reach;
  return {
    turn: 0,
    thrust: !close && dist > 60 && speed < 150,
    brake: (close && speed > 24) || speed > 190,
    scan: close && mode === "scan",
    aimAngle: wanted,
  };
}

function fly(world, seconds, careless) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const input = pilotInput(world);
    if (careless) {
      input.aimAngle += 0.9;
      input.brake = false;
      input.scan = false;
    }
    const events = world.step(STEP, input);
    if (events & (EVENT_WON | EVENT_LOST)) break;
  }
}

export function stageShot(name, world) {
  world.reset();
  if (name === "play") {
    fly(world, 34, false);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === "end") {
    fly(world, 1500, false);
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY, best: world.score() };
  }
  fly(world, 3, false);
  return { screen: SCREEN_TITLE, best: 0 };
}

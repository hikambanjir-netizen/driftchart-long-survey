// Driftchart — The Long Survey: the sector simulation.
// Owns the ship, the bodies worth visiting, fuel / hull / cargo, the survey
// log, and every rule that turns flying into exploring. No drawing here.

import { SHIP, SITES_TO_CHART, WORLD } from "./config.js";
import { makeRandom, pickWeighted } from "./random.js";

export const EVENT_CHARTED = 1;
export const EVENT_WON = 2;
export const EVENT_LOST = 4;

export const KIND_BASE = "starbase";
export const KIND_PLANET = "planet";
export const KIND_GIANT = "gas giant";
export const KIND_ANOMALY = "anomaly";
export const KIND_RELIC = "relic";
export const KIND_COMET = "comet";

const PLANET_KINDS = [
  { weight: 5, value: { kind: KIND_PLANET, label: "ocean world", colour: "#3f8fe0", ring: false } },
  { weight: 4, value: { kind: KIND_PLANET, label: "desert world", colour: "#d9a45b", ring: false } },
  { weight: 4, value: { kind: KIND_PLANET, label: "verdant world", colour: "#57b06a", ring: false } },
  { weight: 3, value: { kind: KIND_PLANET, label: "frozen world", colour: "#bcd9ea", ring: false } },
  { weight: 3, value: { kind: KIND_PLANET, label: "ember world", colour: "#d96a4b", ring: false } },
  { weight: 3, value: { kind: KIND_GIANT, label: "gas giant", colour: "#c9a2e0", ring: true } },
  { weight: 2, value: { kind: KIND_ANOMALY, label: "gravity anomaly", colour: "#7fe7d2", ring: false } },
  { weight: 2, value: { kind: KIND_RELIC, label: "derelict relic", colour: "#e6d27a", ring: false } },
  { weight: 2, value: { kind: KIND_COMET, label: "long-period comet", colour: "#a8ecff", ring: false } },
];

const NAME_A = ["Vey", "Ostra", "Kel", "Mir", "Tau", "Ren", "Ilo", "Ash", "Vor", "Sel", "Nym", "Cor"];
const NAME_B = ["ara", "une", "ith", "ora", "ek", "aya", "on", "is", "ur", "eth"];
const FINDINGS = [
  "charted a reef of glass corals under black ice",
  "logged a choir of radio static that repeats every 41 seconds",
  "found orchards of crystal reeds drinking starlight",
  "mapped a canyon cut by a river that no longer runs",
  "recorded auroras that spell slow spirals over the pole",
  "recovered a beacon older than the Port itself",
  "tasted meltwater sweet with iron and wild yeast",
  "counted nine moons where the old charts promised four",
  "found footprints — six-toed, fresh, and walking inland",
  "charted a storm that has circled the equator for a century",
  "logged caves that breathe warm air at dusk",
  "found a forest of stone feathers, all leaning one way",
];

function distance(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

export class World {
  constructor(seed) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    const next = makeRandom(this.seed * 7919 + 13);
    this.time = 0;
    this.over = false;
    this.won = false;
    this.ship = {
      x: WORLD.width / 2,
      y: WORLD.height - 260,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      fuel: SHIP.maxFuel,
      hull: SHIP.maxHull,
      thrusting: false,
    };
    this.cargo = { data: 0, samples: 0, isotopes: 0 };
    this.charted = 0;
    this.scan = null;
    this.nav = null;
    this.log = [
      { at: 0, text: "Departed Port Meridian. Twelve sites to chart." },
    ];
    this.bodies = [];
    this.base = {
      kind: KIND_BASE, name: "Port Meridian", label: "starbase",
      x: this.ship.x, y: this.ship.y + 90, radius: 34, colour: "#ffd98a", ring: true, charted: true,
    };
    this.bodies.push(this.base);
    const placed = [{ x: this.base.x, y: this.base.y, radius: 90 }];
    let index = 0;
    while (this.bodies.length - 1 < SITES_TO_CHART && index < 400) {
      index += 1;
      const x = 140 + next() * (WORLD.width - 280);
      const y = 140 + next() * (WORLD.height - 280);
      if (placed.some((p) => distance(x, y, p.x, p.y) < p.radius + 210)) continue;
      const spec = pickWeighted(next, PLANET_KINDS);
      const radius = spec.kind === KIND_GIANT ? 44 : spec.kind === KIND_ANOMALY ? 20 : 26 + next() * 12;
      const name = NAME_A[Math.floor(next() * NAME_A.length)] + NAME_B[Math.floor(next() * NAME_B.length)] + " " + (Math.floor(next() * 8) + 2);
      this.bodies.push({
        kind: spec.kind, label: spec.label, name,
        x, y, radius, colour: spec.colour, ring: spec.ring,
        charted: false,
        finding: FINDINGS[(this.bodies.length - 1) % FINDINGS.length],
        data: 14 + Math.floor(next() * 22),
        samples: spec.kind === KIND_PLANET || spec.kind === KIND_COMET ? 1 + Math.floor(next() * 2) : 0,
        isotopes: spec.kind === KIND_GIANT || spec.kind === KIND_ANOMALY ? 1 + Math.floor(next() * 3) : 0,
      });
      placed.push({ x, y, radius });
    }
    this.rocks = [];
    for (let i = 0; i < 46; i += 1) {
      this.rocks.push({
        x: next() * WORLD.width, y: next() * WORLD.height,
        radius: 4 + next() * 9, spin: next() * Math.PI * 2, hit: false,
      });
    }
    this.stars = [];
    for (let i = 0; i < 340; i += 1) {
      this.stars.push({ x: next() * WORLD.width, y: next() * WORLD.height, r: 0.6 + next() * 1.7, tw: next() * 6 });
    }
  }

  nearestUncharted(fromX, fromY) {
    let best = null;
    let bestDist = Infinity;
    for (const body of this.bodies) {
      if (body.charted) continue;
      const d = distance(fromX, fromY, body.x, body.y);
      if (d < bestDist) { bestDist = d; best = body; }
    }
    return best;
  }

  bodyNear(x, y, range) {
    let best = null;
    let bestDist = Infinity;
    for (const body of this.bodies) {
      const d = distance(x, y, body.x, body.y) - body.radius;
      if (d < bestDist) { bestDist = d; best = body; }
    }
    return bestDist <= range ? best : null;
  }

  addLog(text) {
    this.log.unshift({ at: this.time, text });
    if (this.log.length > 9) this.log.pop();
  }

  // input: { turn: -1..1, thrust: bool, brake: bool, scan: bool, aimAngle: number|null }
  step(dt, input) {
    if (this.over) return 0;
    let events = 0;
    this.time += dt;
    const ship = this.ship;
    if (typeof input.aimAngle === "number") {
      let diff = input.aimAngle - ship.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      ship.angle += Math.max(-SHIP.turnRate * dt, Math.min(SHIP.turnRate * dt, diff));
    } else if (input.turn) {
      ship.angle += input.turn * SHIP.turnRate * dt;
    }
    ship.thrusting = Boolean(input.thrust && ship.fuel > 0);
    if (ship.thrusting) {
      ship.vx += Math.cos(ship.angle) * SHIP.thrust * dt;
      ship.vy += Math.sin(ship.angle) * SHIP.thrust * dt;
      ship.fuel = Math.max(0, ship.fuel - SHIP.fuelPerSecond * dt);
    }
    const drag = input.brake ? SHIP.brakeDrag : SHIP.driftDrag;
    const keep = Math.max(0, 1 - drag * dt);
    ship.vx *= keep;
    ship.vy *= keep;
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    ship.x = Math.max(SHIP.radius, Math.min(WORLD.width - SHIP.radius, ship.x));
    ship.y = Math.max(SHIP.radius, Math.min(WORLD.height - SHIP.radius, ship.y));

    // Scoop fuel in a gas giant's upper sky; refuel and repair at the Port.
    const near = this.bodyNear(ship.x, ship.y, 26);
    if (near && near.kind === KIND_GIANT) {
      ship.fuel = Math.min(SHIP.maxFuel, ship.fuel + SHIP.scoopPerSecond * dt);
    }
    if (near && near.kind === KIND_BASE) {
      ship.fuel = Math.min(SHIP.maxFuel, ship.fuel + 30 * dt);
      ship.hull = Math.min(SHIP.maxHull, ship.hull + 6 * dt);
      if (this.charted >= SITES_TO_CHART && !this.won) {
        this.won = true;
        this.over = true;
        this.addLog("Survey complete. The Reach is charted — welcome home.");
        events |= EVENT_WON;
      }
    }

    // Rocks bite.
    for (const rock of this.rocks) {
      if (rock.hit) continue;
      if (distance(ship.x, ship.y, rock.x, rock.y) < rock.radius + SHIP.radius) {
        rock.hit = true;
        ship.hull -= 9;
        ship.vx *= -0.4;
        ship.vy *= -0.4;
        this.addLog("Hull strike on a drifting rock. Plating holds — barely.");
      }
    }

    // Scanning: hold position near an uncharted body.
    const target = this.bodyNear(ship.x, ship.y, SHIP.scanRange);
    if (input.scan && target && !target.charted && target.kind !== KIND_BASE) {
      if (!this.scan || this.scan.body !== target) this.scan = { body: target, progress: 0 };
      this.scan.progress += dt / SHIP.scanSeconds;
      if (this.scan.progress >= 1) {
        target.charted = true;
        this.charted += 1;
        this.cargo.data += target.data;
        this.cargo.samples += target.samples;
        this.cargo.isotopes += target.isotopes;
        this.addLog(`${target.name} (${target.label}): ${target.finding}. +${target.data} data.`);
        this.scan = null;
        events |= EVENT_CHARTED;
      }
    } else {
      this.scan = null;
    }

    if (ship.hull <= 0) {
      ship.hull = 0;
      this.over = true;
      this.addLog("Hull failed in the dark. The Port flies a flag at half mast.");
      events |= EVENT_LOST;
    }
    return events;
  }

  score() {
    return this.cargo.data * 10 + this.cargo.samples * 45 + this.cargo.isotopes * 30 + this.charted * 60 - Math.floor(this.time);
  }
}

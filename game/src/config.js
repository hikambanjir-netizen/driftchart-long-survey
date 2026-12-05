// Driftchart — The Long Survey: shared tuning constants.
// One small module so the world, the renderer and the screenshot scenes all
// agree on the size of the sector and the ship's limits.

export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 2600, height: 1900 };
export const STEP = 1 / 60;

export const SHIP = {
  radius: 11,
  thrust: 265,
  turnRate: 3.4,
  brakeDrag: 2.6,
  driftDrag: 0.22,
  maxFuel: 100,
  fuelPerSecond: 5.2,
  scoopPerSecond: 16,
  maxHull: 100,
  scanRange: 118,
  scanSeconds: 1.6,
};

export const SITES_TO_CHART = 12;
export const BASE_NAME = "Port Meridian";
export const SECTOR_NAME = "the Veyra Reach";

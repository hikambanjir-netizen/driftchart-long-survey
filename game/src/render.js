// Driftchart — The Long Survey: all drawing. Canvas 2D only, every shape
// made in code: banded planets, a ringed giant, the Port's lit docking arm,
// the survey ship, the HUD with its resource figures, and the survey log.

import { BASE_NAME, SECTOR_NAME, SHIP, SITES_TO_CHART, VIEW, WORLD } from "./config.js";
import { KIND_ANOMALY, KIND_BASE, KIND_COMET, KIND_GIANT, KIND_RELIC } from "./world.js";

export const SCREEN_TITLE = "title";
export const SCREEN_PLAY = "play";
export const SCREEN_OVER = "over";

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function bar(ctx, x, y, w, h, frac, colour, label, figure) {
  ctx.fillStyle = "#0d1b30";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w * clamp01(frac), h);
  ctx.strokeStyle = "#2b4a73";
  ctx.strokeRect(x + 0.5, y + 0.5, w, h);
  ctx.fillStyle = "#cfe6ff";
  ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(label, x, y - 4);
  ctx.fillStyle = "#ffd98a";
  ctx.textAlign = "right";
  ctx.fillText(figure, x + w, y - 4);
  ctx.textAlign = "left";
}

function drawBody(ctx, body, time) {
  const { x, y, radius } = body;
  if (body.kind === KIND_BASE) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 0.12);
    ctx.strokeStyle = "#ffd98a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.fillStyle = "#e8b34b";
      ctx.fillRect(radius * 0.6, -4, radius * 0.75, 8);
      ctx.beginPath();
      ctx.arc(radius * 1.42, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (body.kind === KIND_ANOMALY) {
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 3; i += 1) {
      ctx.strokeStyle = `rgba(127, 231, 210, ${0.75 - i * 0.2})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius * (0.5 + i * 0.42) + Math.sin(time * 2 + i) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (body.kind === KIND_RELIC) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.6 + Math.sin(time * 0.3) * 0.08);
    ctx.fillStyle = body.colour;
    ctx.fillRect(-radius, -6, radius * 2, 12);
    ctx.fillRect(-6, -radius * 0.8, 12, radius * 1.6);
    ctx.fillStyle = "#8a7433";
    ctx.fillRect(-radius * 0.4, -3, radius * 0.8, 6);
    ctx.restore();
  } else if (body.kind === KIND_COMET) {
    const grad = ctx.createLinearGradient(x - radius * 4, y, x, y);
    grad.addColorStop(0, "rgba(168, 236, 255, 0)");
    grad.addColorStop(1, "rgba(168, 236, 255, 0.55)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - radius * 4, y - 5);
    ctx.lineTo(x, y);
    ctx.lineTo(x - radius * 4, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = body.colour;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = body.colour;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    for (let i = -2; i <= 2; i += 1) {
      ctx.fillRect(x - radius, y + i * radius * 0.38 - 3, radius * 2, radius * 0.16);
    }
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.arc(x + radius * 0.45, y - radius * 0.3, radius * 1.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (body.ring || body.kind === KIND_GIANT) {
      ctx.strokeStyle = "rgba(230, 210, 255, 0.65)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 1.55, radius * 0.42, -0.35, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (body.charted) {
    ctx.strokeStyle = "rgba(140, 255, 170, 0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius + 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = body.charted ? "#9fe8b1" : "#dcefff";
  ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(body.name, x, y - radius - 14);
  ctx.fillStyle = "rgba(160, 195, 235, 0.85)";
  ctx.font = "11px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(body.charted ? `${body.label} · charted` : body.label, x, y + radius + 20);
  ctx.textAlign = "left";
}

function drawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flicker = 12 + Math.sin(time * 41) * 4;
    ctx.fillStyle = "rgba(255, 166, 66, 0.9)";
    ctx.beginPath();
    ctx.moveTo(-10, 5);
    ctx.lineTo(-10 - flicker, 0);
    ctx.lineTo(-10, -5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#eaf4ff";
  ctx.beginPath();
  ctx.moveTo(15, 0);
  ctx.lineTo(-9, 9);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-9, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#3f8fe0";
  ctx.beginPath();
  ctx.arc(3, 0, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMinimap(ctx, world) {
  const w = 172;
  const h = 126;
  const x = VIEW.width - w - 14;
  const y = 64;
  ctx.fillStyle = "rgba(6, 14, 28, 0.88)";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#2b4a73";
  ctx.strokeRect(x + 0.5, y + 0.5, w, h);
  const sx = w / WORLD.width;
  const sy = h / WORLD.height;
  for (const body of world.bodies) {
    ctx.fillStyle = body.charted ? "#7fe79a" : body.colour;
    ctx.fillRect(x + body.x * sx - 2, y + body.y * sy - 2, 4, 4);
  }
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(x + world.ship.x * sx, y + world.ship.y * sy, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7fa6cf";
  ctx.font = "11px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("SECTOR CHART", x + 2, y - 5);
}

function drawHud(ctx, world) {
  const ship = world.ship;
  ctx.fillStyle = "rgba(6, 14, 28, 0.88)";
  ctx.fillRect(0, 0, VIEW.width, 52);
  ctx.fillStyle = "#eaf4ff";
  ctx.font = "700 17px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(`DRIFTCHART · ${SECTOR_NAME}`, 14, 24);
  ctx.fillStyle = "#7fa6cf";
  ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(`Charted ${world.charted} / ${SITES_TO_CHART} sites · Score ${world.score()}`, 14, 43);

  bar(ctx, 330, 22, 130, 11, ship.fuel / SHIP.maxFuel, "#ffb347", "FUEL", `${Math.round(ship.fuel)}`);
  bar(ctx, 490, 22, 130, 11, ship.hull / SHIP.maxHull, "#7fe79a", "HULL", `${Math.round(ship.hull)}`);
  ctx.fillStyle = "#cfe6ff";
  ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(`DATA ${world.cargo.data}`, 650, 24);
  ctx.fillText(`SAMPLES ${world.cargo.samples}`, 650, 43);
  ctx.fillText(`ISOTOPES ${world.cargo.isotopes}`, 770, 24);
  const mins = Math.floor(world.time / 60);
  const secs = Math.floor(world.time % 60).toString().padStart(2, "0");
  ctx.fillText(`MISSION ${mins}:${secs}`, 770, 43);

  // The survey log: what was found, newest first.
  const lx = VIEW.width - 356;
  const ly = 206;
  ctx.fillStyle = "rgba(6, 14, 28, 0.82)";
  ctx.fillRect(lx, ly, 342, 196);
  ctx.strokeStyle = "#2b4a73";
  ctx.strokeRect(lx + 0.5, ly + 0.5, 342, 196);
  ctx.fillStyle = "#ffd98a";
  ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("SURVEY LOG", lx + 10, ly + 20);
  ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
  let yy = ly + 42;
  for (const entry of world.log.slice(0, 5)) {
    ctx.fillStyle = "#9fc2e8";
    const words = entry.text.split(" ");
    let line = "";
    for (const word of words) {
      if ((line + " " + word).length > 46 && line) {
        ctx.fillText(line, lx + 10, yy);
        yy += 15;
        line = word;
      } else {
        line = line ? line + " " + word : word;
      }
      if (yy > ly + 186) break;
    }
    if (line && yy <= ly + 186) { ctx.fillText(line, lx + 10, yy); yy += 21; }
    if (yy > ly + 186) break;
  }
}

export function drawWorld(ctx, world, screen, best) {
  ctx.fillStyle = "#050914";
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const ship = world.ship;
  const camX = Math.max(0, Math.min(WORLD.width - VIEW.width, ship.x - VIEW.width / 2));
  const camY = Math.max(0, Math.min(WORLD.height - VIEW.height, ship.y - VIEW.height / 2));
  ctx.save();
  ctx.translate(-camX, -camY);
  for (const star of world.stars) {
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(world.time * 1.4 + star.tw);
    ctx.fillStyle = "#cfe2ff";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const rock of world.rocks) {
    if (rock.hit) continue;
    ctx.save();
    ctx.translate(rock.x, rock.y);
    ctx.rotate(rock.spin);
    ctx.fillStyle = "#6b5844";
    ctx.beginPath();
    ctx.moveTo(-rock.radius, 0);
    ctx.lineTo(-rock.radius * 0.3, -rock.radius * 0.8);
    ctx.lineTo(rock.radius * 0.8, -rock.radius * 0.4);
    ctx.lineTo(rock.radius, rock.radius * 0.5);
    ctx.lineTo(-rock.radius * 0.4, rock.radius * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  for (const body of world.bodies) drawBody(ctx, body, world.time);
  if (world.nav) {
    ctx.strokeStyle = "rgba(255, 217, 138, 0.85)";
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(world.nav.x, world.nav.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeRect(world.nav.x - 16, world.nav.y - 16, 32, 32);
  }
  drawShip(ctx, ship, world.time);
  if (world.scan) {
    ctx.strokeStyle = "rgba(127, 231, 210, 0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(world.scan.body.x, world.scan.body.y, world.scan.body.radius + 12, -Math.PI / 2, -Math.PI / 2 + world.scan.progress * Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1;
  }
  ctx.restore();

  drawHud(ctx, world);
  drawMinimap(ctx, world);

  if (screen === SCREEN_TITLE) {
    ctx.fillStyle = "rgba(3, 6, 14, 0.62)";
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = "center";
    ctx.fillStyle = "#eaf4ff";
    ctx.font = "800 54px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("DRIFTCHART", VIEW.width / 2, 268);
    ctx.fillStyle = "#ffd98a";
    ctx.font = "600 22px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("THE LONG SURVEY", VIEW.width / 2, 306);
    ctx.fillStyle = "#cfe6ff";
    ctx.font = "16px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(`Chart all ${SITES_TO_CHART} sites in ${SECTOR_NAME}, gather data, samples and isotopes,`, VIEW.width / 2, 348);
    ctx.fillText(`then bring the survey home to ${BASE_NAME}. Watch your fuel — scoop it from a gas giant.`, VIEW.width / 2, 374);
    ctx.fillStyle = "#7fe7d2";
    ctx.font = "700 18px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("Press ENTER or click to launch", VIEW.width / 2, 428);
    ctx.textAlign = "left";
  }
  if (screen === SCREEN_OVER) {
    ctx.fillStyle = "rgba(3, 6, 14, 0.66)";
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = "center";
    ctx.fillStyle = world.won ? "#7fe79a" : "#ff9a8a";
    ctx.font = "800 44px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(world.won ? "SURVEY COMPLETE" : "SHIP LOST", VIEW.width / 2, 288);
    ctx.fillStyle = "#eaf4ff";
    ctx.font = "18px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(`Final score ${world.score()} · Data ${world.cargo.data} · Samples ${world.cargo.samples} · Isotopes ${world.cargo.isotopes}`, VIEW.width / 2, 330);
    ctx.fillText(`Sites charted ${world.charted} / ${SITES_TO_CHART} · Best ${best}`, VIEW.width / 2, 358);
    ctx.fillStyle = "#7fe7d2";
    ctx.font = "700 16px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("Press R to fly the Reach again", VIEW.width / 2, 404);
    ctx.textAlign = "left";
  }
}

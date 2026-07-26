import { Simulation } from './simulation.js';
import { SLIDER_DEFS } from './config.js';

// ─── DOM refs ──────────────────────────────────
const canvas = document.getElementById('sim');
const ctx = canvas.getContext('2d');
const statsEl = document.getElementById('stats');

// ─── State ─────────────────────────────────────
let sim = null;
let running = true;
let needsResize = true;

// ─── Slider helpers ───────────────────────────
function readConfig() {
  const cfg = {};
  for (const s of SLIDER_DEFS) {
    cfg[s.id] = parseFloat(document.getElementById(s.id).value);
  }
  // alias gridW/gridH → gridWidth/gridHeight; pass all others through
  return {
    cellSize: cfg.cellSize,
    gridWidth: cfg.gridW,
    gridHeight: cfg.gridH,
    ...cfg,
  };
}

// ─── Build sliders UI ─────────────────────────
function buildSliders() {
  const container = document.getElementById('sliders');
  for (const s of SLIDER_DEFS) {
    const div = document.createElement('div');
    div.className = 'slider-row grp-' + s.group;
    const label = document.createElement('label');
    label.htmlFor = s.id;
    label.textContent = s.label;
    const input = document.createElement('input');
    input.type = 'range';
    input.id = s.id;
    input.min = s.min;
    input.max = s.max;
    input.step = s.step;
    input.value = s.def;
    const val = document.createElement('span');
    val.className = 'slider-val';
    val.id = s.id + '-val';
    val.textContent = s.def;

    input.addEventListener('input', () => {
      const decimals = String(s.step).includes('.') ? String(s.step).split('.')[1].length : 0;
      val.textContent = parseFloat(input.value).toFixed(decimals);
      if (s.id === 'gridW' || s.id === 'gridH' || s.id === 'cellSize') {
        needsResize = true;
      }
    });

    div.appendChild(label);
    div.appendChild(input);
    div.appendChild(val);
    container.appendChild(div);
  }
}

// ─── Canvas resize ─────────────────────────────
function resizeCanvas() {
  const cfg = readConfig();
  const w = cfg.gridWidth * cfg.cellSize;
  const h = cfg.gridHeight * cfg.cellSize;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  needsResize = false;
}

// ─── Draw ──────────────────────────────────────
function draw() {
  const cs = sim.config.cellSize;
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // food
  ctx.fillStyle = '#4ade80';
  for (const f of sim.food) {
    ctx.fillRect(f.x * cs, f.y * cs, Math.max(cs * 0.3, 1), Math.max(cs * 0.3, 1));
  }

  // prey — color-coded by hungerLevel + surprise
  for (const p of sim.prey) {
    if (p.surprised) {
      ctx.fillStyle = '#ffffff'; // white flash when surprised
    } else if (p.hungerLevel >= 0.75) {
      ctx.fillStyle = '#ef4444'; // red = starving
    } else if (p.hungerLevel >= 0.5) {
      ctx.fillStyle = '#fbbf24'; // yellow = hungry
    } else if (p.hungerLevel > 0) {
      ctx.fillStyle = '#93c5fd'; // light blue = mildly hungry
    } else {
      ctx.fillStyle = '#3b82f6'; // blue = satiated
    }
    ctx.beginPath();
    ctx.arc(p.x * cs + cs / 2, p.y * cs + cs / 2, Math.max(cs * 0.35, 1), 0, Math.PI * 2);
    ctx.fill();
  }

  // predators — pink/magenta family, distinct from prey hunger colors
  for (const d of sim.predators) {
    if (d.hungerLevel >= 0.5) {
      ctx.fillStyle = '#ec4899'; // pink = hungry predator
    } else if (d.hungerLevel > 0) {
      ctx.fillStyle = '#f472b6'; // light pink = mildly hungry predator
    } else {
      ctx.fillStyle = '#be185d'; // dark magenta = satiated predator
    }
    // predators are triangles, so species stays identifiable even when colors overlap
    const cx = d.x * cs + cs / 2;
    const cy = d.y * cs + cs / 2;
    const r = Math.max(cs * 0.55, 1.5);
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx - r * 0.9, cy + r * 0.75);
    ctx.lineTo(cx + r * 0.9, cy + r * 0.75);
    ctx.closePath();
    ctx.fill();
  }
}

// ─── Main loop ─────────────────────────────────
let lastTick = 0;

function frame(now) {
  if (!running) return;
  if (needsResize) { sim.reset(); needsResize = false; }
  if (!sim) { sim = new Simulation(readConfig()); sim.reset(); }

  // simSpeed is now ms delay per frame (0 = sim every frame)
  const delay = sim.config.simSpeed;
  if (delay > 0 && now - lastTick < delay) {
    requestAnimationFrame(frame);
    return;
  }
  lastTick = now;

  resizeCanvas();
  for (let i = 0; i < 1; i++) sim.tick();
  draw();

  const s = sim.stats();
  statsEl.textContent = `Tick: ${s.tick}  |  Food: ${s.food}  |  Prey: ${s.prey}  |  Predators: ${s.predators}`;
  requestAnimationFrame(frame);
}

// ─── Init & events ────────────────────────────
function init() {
  buildSliders();
  sim = new Simulation(readConfig());
  sim.reset();
  lastTick = 0;
  requestAnimationFrame(frame);
}

document.getElementById('resetBtn').addEventListener('click', () => {
  sim = new Simulation(readConfig());
  sim.reset();
  needsResize = true;
});

document.getElementById('pauseBtn').addEventListener('click', () => {
  running = !running;
  document.getElementById('pauseBtn').textContent = running ? 'Pause' : 'Resume';
  if (running) frame();
});

document.getElementById('spawnFoodBtn').addEventListener('click', () => { if (sim) sim.spawnFood(); });
document.getElementById('spawnPreyBtn').addEventListener('click', () => { if (sim) sim.spawnPrey(); });
document.getElementById('spawnPredBtn').addEventListener('click', () => { if (sim) sim.spawnPredator(); });

init();
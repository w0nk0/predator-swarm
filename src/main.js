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
  return {
    cellSize: cfg.cellSize,
    gridWidth: cfg.gridW,
    gridHeight: cfg.gridH,
    initialFood: cfg.initialFood,
    initialPrey: cfg.initialPrey,
    initialPredators: cfg.initialPredators,
    foodSpawnRate: cfg.foodSpawnRate,
    foodLifetime: cfg.foodLifetime,
    foodEnergy: cfg.foodEnergy,
    preySpeed: cfg.preySpeed,
    preyNoise: cfg.preyNoise,
    preyStarvation: cfg.preyStarvation,
    preyInitialEnergy: cfg.preyInitialEnergy,
    preyMaxEnergy: cfg.preyMaxEnergy,
    preyReproduceEnergy: cfg.preyReproduceEnergy,
    maxPrey: cfg.maxPrey,
    predatorSpeed: cfg.predatorSpeed,
    predatorNoise: cfg.predatorNoise,
    predatorStarvation: cfg.predatorStarvation,
    predatorInitialEnergy: cfg.predatorInitialEnergy,
    predatorMaxEnergy: cfg.predatorMaxEnergy,
    predatorReproduceEnergy: cfg.predatorReproduceEnergy,
    maxPredators: cfg.maxPredators,
    simSpeed: cfg.simSpeed,
  };
}

// ─── Build sliders UI ─────────────────────────
function buildSliders() {
  const container = document.getElementById('sliders');
  for (const s of SLIDER_DEFS) {
    const div = document.createElement('div');
    div.className = 'slider-row';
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

  // prey
  for (const p of sim.prey) {
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(p.x * cs + cs / 2, p.y * cs + cs / 2, Math.max(cs * 0.35, 1), 0, Math.PI * 2);
    ctx.fill();
  }

  // predators
  for (const d of sim.predators) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(d.x * cs + cs / 2, d.y * cs + cs / 2, Math.max(cs * 0.45, 1), 0, Math.PI * 2);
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

init();
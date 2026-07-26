import { CONFIG_DEFAULTS } from './config.js';
import { Surface } from './surface.js';
import { Food, PreyAnimal, Predator } from './entities.js';

export { CONFIG_DEFAULTS };

/**
 * V2 Simulation — orchestration layer.
 * All species-specific update logic lives in their own module files
 * (prey.js, predator.js) and is called via strategy functions passed here.
 * V1: self-contained, all update methods inline.
 */
export class Simulation {
  constructor(config = {}) {
    this.config = { ...CONFIG_DEFAULTS, ...config };
    this.surface = new Surface(this.config.gridWidth, this.config.gridHeight);
    this.food = [];
    this.prey = [];
    this.predators = [];
    this.tickCount = 0;
  }

  reset() {
    this.food = [];
    this.prey = [];
    this.predators = [];
    this.tickCount = 0;

    for (let i = 0; i < this.config.initialFood; i++) this._spawnFood();
    for (let i = 0; i < this.config.initialPrey; i++) this._spawnPrey();
    for (let i = 0; i < this.config.initialPredators; i++) this._spawnPredator();
  }

  /* ── spawning ──────────────────────────── */
  _randomPos() {
    return [Math.random() * this.surface.width, Math.random() * this.surface.height];
  }

  _spawnFood()  { const [x,y] = this._randomPos(); this.food.push(new Food(x, y, this.config.foodEnergy)); }
  _spawnPrey()  { const [x,y] = this._randomPos(); this.prey.push(new PreyAnimal(x, y, this.config.preyInitialEnergy)); }
  _spawnPredator() { const [x,y] = this._randomPos(); this.predators.push(new Predator(x, y, this.config.predatorInitialEnergy)); }

  /* ── tick pipeline ─────────────────────── */
  tick() {
    this.tickCount++;

    this._decayFood();
    this._spawnFoodCheck();
    this._updatePrey();
    this._updatePredators();
    this._cleanup();
  }

  _decayFood() {
    for (let i = this.food.length - 1; i >= 0; i--) {
      this.food[i].age++;
      if (this.food[i].age >= this.config.foodLifetime) this.food.splice(i, 1);
    }
  }

  _spawnFoodCheck() {
    if (Math.random() < this.config.foodSpawnRate) this._spawnFood();
  }

  _cleanup() {
    this.food = this.food.filter(f => f.alive);
    this.prey = this.prey.filter(p => p.alive);
    this.predators = this.predators.filter(p => p.alive);
  }

  /* ── prey update (delegates to prey.js logic) ── */
  _updatePrey() {
    for (const p of this.prey) {
      if (!p.alive) continue;
      p.age++;

      // nearest food target
      let bestFood = null, bestDist = Infinity;
      for (const f of this.food) {
        if (!f.alive) continue;
        const d = this.surface.dist(p.x, p.y, f.x, f.y);
        if (d < bestDist) { bestDist = d; bestFood = f; }
      }

      // nearest predator (for V2 surprise/flee logic)
      let nearestPred = null, nearestPredDist = Infinity;
      for (const d of this.predators) {
        if (!d.alive) continue;
        const pd = this.surface.dist(p.x, p.y, d.x, d.y);
        if (pd < nearestPredDist) { nearestPredDist = pd; nearestPred = d; }
      }

      // V2: predator memory
      const tickSinceLastSeen = this.tickCount - (p.lastSeenPredatorTick ?? -Infinity);
      p.lastSeenPredatorDist = nearestPredDist;
      p.lastSeenPredatorTick = nearestPredDist < 30 ? this.tickCount : p.lastSeenPredatorTick;

      // decide move angle — V2: flee if surprised
      let moveAngle;
      if (nearestPred && nearestPredDist < 30 && tickSinceLastSeen > 10) {
        // SURPRISE FLEE: strong flee impulse from predator memory
        const [dx, dy] = this.surface.wrappedVector(p.x, p.y, nearestPred.x, nearestPred.y);
        moveAngle = Math.atan2(-dy, -dx); // opposite direction
        moveAngle += (Math.random() - 0.5) * this.config.preyNoise * 2; // wider scatter
      } else if (bestFood && bestDist > 1) {
        const [dx, dy] = this.surface.wrappedVector(p.x, p.y, bestFood.x, bestFood.y);
        moveAngle = Math.atan2(dy, dx);
        moveAngle += (Math.random() - 0.5) * this.config.preyNoise;
      } else {
        moveAngle = Math.random() * Math.PI * 2;
      }

      p.x = this.surface.wrapX(p.x + Math.cos(moveAngle) * this.config.preySpeed);
      p.y = this.surface.wrapY(p.y + Math.sin(moveAngle) * this.config.preySpeed);
      p.energy -= this.config.preyStarvation;

      // eat food
      if (bestFood && bestDist < 3) {
        p.energy = Math.min(p.energy + bestFood.energy, this.config.preyMaxEnergy);
        bestFood.alive = false;
      }

      // reproduce
      if (p.energy > this.config.preyReproduceEnergy && !p.reproduced && this.prey.length < this.config.maxPrey) {
        p.energy *= 0.5;
        const [nx, ny] = this._randomPos();
        const child = new PreyAnimal(nx, ny, p.energy);
        p.reproduced = true;
        this.prey.push(child);
      }

      if (p.energy <= 0) p.alive = false;
    }
  }

  /* ── predator update ───────────────────── */
  _updatePredators() {
    for (const pred of this.predators) {
      if (!pred.alive) continue;
      pred.age++;

      // nearest prey
      let bestPrey = null, bestDist = Infinity;
      for (const p of this.prey) {
        if (!p.alive) continue;
        const d = this.surface.dist(pred.x, pred.y, p.x, p.y);
        if (d < bestDist) { bestDist = d; bestPrey = p; }
      }

      let moveAngle;
      if (bestPrey && bestDist > 1) {
        const [dx, dy] = this.surface.wrappedVector(pred.x, pred.y, bestPrey.x, bestPrey.y);
        moveAngle = Math.atan2(dy, dx);
        moveAngle += (Math.random() - 0.5) * this.config.predatorNoise;
      } else {
        moveAngle = Math.random() * Math.PI * 2;
      }

      pred.x = this.surface.wrapX(pred.x + Math.cos(moveAngle) * this.config.predatorSpeed);
      pred.y = this.surface.wrapY(pred.y + Math.sin(moveAngle) * this.config.predatorSpeed);
      pred.energy -= this.config.predatorStarvation;

      // eat prey
      if (bestPrey && bestDist < 3) {
        pred.energy = Math.min(pred.energy + bestPrey.energy, this.config.predatorMaxEnergy);
        bestPrey.alive = false;
      }

      // reproduce
      if (pred.energy > this.config.predatorReproduceEnergy && !pred.reproduced && this.predators.length < this.config.maxPredators) {
        pred.energy *= 0.5;
        const [nx, ny] = this._randomPos();
        const child = new Predator(nx, ny, pred.energy);
        pred.reproduced = true;
        this.predators.push(child);
      }

      if (pred.energy <= 0) pred.alive = false;
    }
  }

  /* ── stats ─────────────────────────────── */
  stats() {
    return {
      tick: this.tickCount,
      food: this.food.length,
      prey: this.prey.length,
      predators: this.predators.length,
    };
  }
}
import { CONFIG_DEFAULTS } from './config.js';
import { Surface } from './surface.js';
import { Food, PreyAnimal, Predator } from './entities.js';

export { CONFIG_DEFAULTS };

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
    this.food = []; this.prey = []; this.predators = [];
    this.tickCount = 0;
    for (let i = 0; i < this.config.initialFood; i++) this._spawnFood();
    for (let i = 0; i < this.config.initialPrey; i++) this._spawnPrey();
    for (let i = 0; i < this.config.initialPredators; i++) this._spawnPredator();
  }

  _randomPos() { return [Math.random() * this.surface.width, Math.random() * this.surface.height]; }
  _spawnFood()  { const [x,y] = this._randomPos(); this.food.push(new Food(x, y, this.config.foodEnergy)); }
  _spawnPrey()  { const [x,y] = this._randomPos(); this.prey.push(new PreyAnimal(x, y, this.config.preyInitialEnergy)); }
  _spawnPredator() { const [x,y] = this._randomPos(); this.predators.push(new Predator(x, y, this.config.predatorInitialEnergy)); }

  // public spawn (for UI buttons)
  spawnFood() { this._spawnFood(); }
  spawnPrey() { this._spawnPrey(); }
  spawnPredator() { this._spawnPredator(); }

  /* ── tick pipeline ── */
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
  _spawnFoodCheck() { if (Math.random() < this.config.foodSpawnRate) this._spawnFood(); }
  _cleanup() {
    this.food = this.food.filter(f => f.alive);
    this.prey = this.prey.filter(p => p.alive);
    this.predators = this.predators.filter(p => p.alive);
  }

  /* ═══════════════════════════════════════════
     PREY UPDATE — V2: hunger state machine +
     surprise flee with memory window
     ═══════════════════════════════════════════ */
  _updatePrey() {
    const cfg = this.config;
    const sfc = this.surface;

    for (const p of this.prey) {
      if (!p.alive) continue;
      if (Math.random() < 0.0001) { p.alive = false; continue; }
      p.age++;
      let preyEatPaused = p.eatPauseTicks > 0;
      let hungerLevel;
      if (p.energy >= cfg.preySatiatedThreshold) hungerLevel = 0;
      else if (p.energy >= cfg.preyHungryThreshold) hungerLevel = 0.5;
      else if (p.energy >= cfg.preyStarvingThreshold) {
        hungerLevel = 0.75 + 0.25 * (1 - (p.energy - cfg.preyStarvingThreshold) / (cfg.preyHungryThreshold - cfg.preyStarvingThreshold));
      } else hungerLevel = 1;
      p.hungerLevel = Math.min(1, Math.max(0, hungerLevel));

      // ── Find nearest food (used for hunger-driven seeking) ──
      let bestFood = null, bestDist = Infinity;
      for (const f of this.food) {
        if (!f.alive) continue;
        const d = sfc.dist(p.x, p.y, f.x, f.y);
        if (d < bestDist && d <= cfg.preyFoodSightRadius) { bestDist = d; bestFood = f; }
      }

      // ── Find nearest predator (for flee / surprise) ──
      let nearestPred = null, nearestPredDist = Infinity;
      for (const d of this.predators) {
        if (!d.alive) continue;
        const pd = sfc.dist(p.x, p.y, d.x, d.y);
        if (pd < nearestPredDist && pd <= cfg.preyDetectionRadius) { nearestPredDist = pd; nearestPred = d; }
      }

      // ── Predator memory / surprise ──
      const predatorSeen = nearestPred !== null && nearestPredDist < cfg.preyDetectionRadius;
      if (preyEatPaused && !predatorSeen) {
        p.eatPauseTicks--;
        p.speedX = 0; p.speedY = 0;
        continue;
      }
      const tickSinceLastSeen = this.tickCount - p.lastSeenPredatorTick;
      const wasHidden = tickSinceLastSeen > cfg.preyMemoryWindow;
      const surpriseDetect = predatorSeen && wasHidden && p.lastSeenPredatorTick !== -Infinity;

      // Update memory
      p.lastSeenPredatorDist = nearestPredDist;
      if (predatorSeen) p.lastSeenPredatorTick = this.tickCount;

      // Surprise timer
      if (surpriseDetect) {
        p.surprised = true;
        p.surpriseTimer = 15;
        p.surpriseIntensity = Math.min(cfg.preySurpriseStrength * 2, tickSinceLastSeen * 0.1);
      } else if (p.surpriseTimer > 0) {
        p.surpriseTimer--;
        p.surpriseIntensity *= 0.9;
      } else {
        p.surprised = false;
        p.surpriseIntensity = 0;
      }

      // ── Decide movement angle ──
      let targetAngle = p.facingAngle; // default: keep going (inertia)

      // ── Prey separation: avoid crowding neighbors ──
      let sepX = 0, sepY = 0, sepCount = 0;
      let cohX = 0, cohY = 0, cohCount = 0;
      let alignX = 0, alignY = 0, alignCount = 0;
      for (const other of this.prey) {
        if (other === p || !other.alive) continue;
        const d = sfc.dist(p.x, p.y, other.x, other.y);
        if (d <= 0) continue;
        const [dx, dy] = sfc.wrappedVector(p.x, p.y, other.x, other.y);
        if (d < cfg.preySeparationRadius) {
          const weight = (cfg.preySeparationRadius - d) / cfg.preySeparationRadius;
          sepX -= (dx / d) * weight;
          sepY -= (dy / d) * weight;
          sepCount++;
        } else if (d <= cfg.preyFriendSightRadius) {
          const weight = (d - cfg.preySeparationRadius) / cfg.preyFriendSightRadius;
          cohX += (dx / d) * weight;
          cohY += (dy / d) * weight;
          cohCount++;
          const otherSpeed = Math.hypot(other.speedX, other.speedY);
          if (otherSpeed > 0) {
            alignX += other.speedX / otherSpeed;
            alignY += other.speedY / otherSpeed;
            alignCount++;
          }
        }
      }

      // Priority 1: predator flee always overrides hunger/satiation
      if (predatorSeen && nearestPred) {
        const [dx, dy] = sfc.wrappedVector(p.x, p.y, nearestPred.x, nearestPred.y);
        targetAngle = Math.atan2(-dy, -dx); // flee away
        targetAngle += (Math.random() - 0.5) * cfg.preyNoise * p.noiseScale * p.surpriseIntensity;
      }
      // Priority 2: HUNGER-DRIVEN FOOD SEEKING
      else if (p.hungerLevel > 0.5 && bestFood && bestDist > 1) {
        const [dx, dy] = sfc.wrappedVector(p.x, p.y, bestFood.x, bestFood.y);
        targetAngle = Math.atan2(dy, dx);
        const noiseScale = 0.3 + 0.7 * (1 - p.hungerLevel);
        targetAngle += (Math.random() - 0.5) * cfg.preyNoise * p.noiseScale * noiseScale;
      }
      // Priority 3: MILD FOOD INTEREST (hungry but not starving)
      else if (p.hungerLevel > 0 && bestFood && bestDist > 1) {
        const [dx, dy] = sfc.wrappedVector(p.x, p.y, bestFood.x, bestFood.y);
        targetAngle = Math.atan2(dy, dx);
        targetAngle += (Math.random() - 0.5) * cfg.preyNoise * 1.5;
      }
      // Priority 4: SATIATED — wander randomly
      else {
        targetAngle = p.facingAngle + (Math.random() - 0.5) * cfg.preyNoise * 2;
      }

      // ── Blend separation force into desire direction ──
      if (sepCount > 0 && cfg.preySeparationStrength > 0) {
        const sepAngle = Math.atan2(sepY, sepX);
        const sepMag = Math.min(1, Math.sqrt(sepX * sepX + sepY * sepY) / sepCount) * cfg.preySeparationStrength;
        targetAngle = Math.atan2(Math.sin(sepAngle) * sepMag + Math.sin(targetAngle),
                                 Math.cos(sepAngle) * sepMag + Math.cos(targetAngle));
      }

      if (cohCount > 0) {
        const cohAngle = Math.atan2(cohY, cohX);
        const cohMag = Math.min(1, Math.hypot(cohX, cohY) / cohCount) * cfg.preySeparationStrength * 0.4;
        targetAngle = Math.atan2(Math.sin(cohAngle) * cohMag + Math.sin(targetAngle),
          Math.cos(cohAngle) * cohMag + Math.cos(targetAngle));
      }

      if (alignCount > 0) {
        const alignAngle = Math.atan2(alignY / alignCount, alignX / alignCount);
        const alignMag = Math.min(1, Math.hypot(alignX, alignY) / alignCount) * 0.4;
        targetAngle = Math.atan2(Math.sin(alignAngle) * alignMag + Math.sin(targetAngle),
          Math.cos(alignAngle) * alignMag + Math.cos(targetAngle));
      }

      // ── Clamp turn to max angle ──
      let delta = targetAngle - p.facingAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      const maxTurnRad = (cfg.preyMaxTurnAngle * p.turnScale * Math.PI) / 180;
      delta = Math.max(-maxTurnRad, Math.min(maxTurnRad, delta));
      p.facingAngle += delta;

      // ── Idle check: satiated prey never move; hungry/scared ones move ──
      const hasUrgency = p.hungerLevel > 0 || predatorSeen || sepCount > 0;
      let applySpeed = true;
      if (!hasUrgency) {
        // Satiated prey graze for two ticks, then relocate with 10% chance.
        applySpeed = p.grazingTurns >= 2 ? Math.random() < 0.1 : false;
      } else if (p.hungerLevel < 0.5 && !predatorSeen && !p.surprised && Math.random() > 0.1) applySpeed = false;

      // ── Apply speed (with inertia / acceleration limit) ──
      let desireSpeed = applySpeed ? cfg.preySpeed * p.speedScale : 0;
      const prevSpeedX = p.speedX || 0;
      const prevSpeedY = p.speedY || 0;
      const desireX = Math.cos(p.facingAngle) * desireSpeed;
      const desireY = Math.sin(p.facingAngle) * desireSpeed;

      const maxAccel = cfg.preyMaxAcceleration * p.accelerationScale;
      p.speedX = desireX;
      p.speedY = desireY;
      // Simple accel clamp: blend towards desired, capped
      const dx = desireX - prevSpeedX;
      const dy = desireY - prevSpeedY;
      const accelMag = Math.sqrt(dx * dx + dy * dy);
      if (accelMag > maxAccel) {
        const scale = maxAccel / accelMag;
        p.speedX = prevSpeedX + dx * scale;
        p.speedY = prevSpeedY + dy * scale;
      }
      // Separation changes direction only; never exceed individual max speed.
      const preySpeedMag = Math.hypot(p.speedX, p.speedY);
      if (preySpeedMag > desireSpeed && desireSpeed > 0) {
        const scale = desireSpeed / preySpeedMag;
        p.speedX *= scale;
        p.speedY *= scale;
      }
      p.x = sfc.wrapX(p.x + p.speedX);
      p.y = sfc.wrapY(p.y + p.speedY);

      // ── Energy: grazing when slow, cost when moving ──
      if (this.tickCount > 1) {
        const speedMag = Math.abs(p.speedX) + Math.abs(p.speedY);
        if (speedMag < 0.1) {
          if (p.grazingTurns < 2) {
            p.energy += 0.001; // tiny grazing gain
            p.grazingTurns++;
          }
        } else {
          p.grazingTurns = 0;  // moved to a fresh patch
          p.energy -= speedMag * cfg.preyStarvation * 2 * p.energyUseScale;
        }
      }

      // ── Eat food (only if hungry enough) ──
      if (bestFood && bestDist < 3 && p.energy < cfg.preyEatThreshold) {
        p.energy = Math.min(p.energy + bestFood.energy, cfg.preyMaxEnergy);
        bestFood.alive = false;
        p.eatPauseTicks = 2;
      }

      // ── Reproduce ──
      if (p.energy > cfg.preyReproduceEnergy && !p.reproduced && this.prey.length < cfg.maxPrey) {
        p.energy *= 0.5;
        const [nx, ny] = this._randomPos();
        const child = new PreyAnimal(nx, ny, p.energy);
        p.reproduced = true;
        this.prey.push(child);
      }

      if (p.energy <= 0) p.alive = false;
    }
  }

  /* ═══════════════════════════════════════════
     PREDATOR UPDATE — V2: hunger-scaling speed
     ═══════════════════════════════════════════ */
  _updatePredators() {
    const cfg = this.config;
    const sfc = this.surface;

    for (const pred of this.predators) {
      if (!pred.alive) continue;
      if (Math.random() < 0.0001) { pred.alive = false; continue; }
      pred.age++;
      if (pred.eatPauseTicks > 0) { pred.eatPauseTicks--; pred.speedX = 0; pred.speedY = 0; continue; }
      pred.hungerLevel = Math.max(0, Math.min(1,
        1 - (pred.energy / cfg.predatorMaxEnergy)
      ));

      // Hungry predators are faster, less noisy, more aggressive
      const speedMult = 1 + pred.hungerLevel * 0.8;
      const noiseMult = 1 - pred.hungerLevel * 0.5;

      // Find nearest prey
      let bestPrey = null, bestDist = Infinity;
      for (const p of this.prey) {
        if (!p.alive) continue;
        const d = sfc.dist(pred.x, pred.y, p.x, p.y);
        if (d < bestDist && d <= cfg.predatorSightRadius) { bestDist = d; bestPrey = p; }
      }

      // Predator separation: same algorithm and radius as prey.
      const predSeparationRadius = cfg.preySeparationRadius;
      let predSepX = 0, predSepY = 0, predSepCount = 0;
      let predCohX = 0, predCohY = 0, predCohCount = 0;
      for (const other of this.predators) {
        if (other === pred || !other.alive) continue;
        const d = sfc.dist(pred.x, pred.y, other.x, other.y);
        if (d > 0 && d < predSeparationRadius) {
          const [dx, dy] = sfc.wrappedVector(pred.x, pred.y, other.x, other.y);
          const weight = (predSeparationRadius - d) / predSeparationRadius;
          predSepX -= (dx / d) * weight;
          predSepY -= (dy / d) * weight;
          predSepCount++;
        } else if (d >= predSeparationRadius && d <= cfg.predatorSightRadius) {
          const [dx, dy] = sfc.wrappedVector(pred.x, pred.y, other.x, other.y);
          const weight = (d - predSeparationRadius) / cfg.predatorSightRadius;
          predCohX += (dx / d) * weight;
          predCohY += (dy / d) * weight;
          predCohCount++;
        }
      }

      let targetAngle;
      if (bestPrey && bestDist > 1) {
        const [dx, dy] = sfc.wrappedVector(pred.x, pred.y, bestPrey.x, bestPrey.y);
        targetAngle = Math.atan2(dy, dx);
        targetAngle += (Math.random() - 0.5) * cfg.predatorNoise * pred.noiseScale * noiseMult;
      } else {
        targetAngle = pred.facingAngle + (Math.random() - 0.5) * Math.PI;
      }

      // Blend predator separation into pursuit/wandering direction.
      if (predSepCount > 0 && cfg.preySeparationStrength > 0) {
        const sepAngle = Math.atan2(predSepY, predSepX);
        const sepMag = Math.min(1, Math.sqrt(predSepX * predSepX + predSepY * predSepY) / predSepCount) * cfg.preySeparationStrength;
        targetAngle = Math.atan2(Math.sin(sepAngle) * sepMag + Math.sin(targetAngle),
          Math.cos(sepAngle) * sepMag + Math.cos(targetAngle));
      }

      if (predCohCount > 0) {
        const cohAngle = Math.atan2(predCohY, predCohX);
        const cohMag = Math.min(1, Math.hypot(predCohX, predCohY) / predCohCount) * cfg.preySeparationStrength * 0.1;
        targetAngle = Math.atan2(Math.sin(cohAngle) * cohMag + Math.sin(targetAngle),
          Math.cos(cohAngle) * cohMag + Math.cos(targetAngle));
      }

      // Turn with inertia
      let delta = targetAngle - pred.facingAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      const predMaxTurn = (cfg.predatorMaxTurnAngle * pred.turnScale * Math.PI) / 180;
      delta = Math.max(-predMaxTurn, Math.min(predMaxTurn, delta));
      pred.facingAngle += delta;

      const desireSpeed = cfg.predatorSpeed * pred.speedScale * speedMult;
      const desireX = Math.cos(pred.facingAngle) * desireSpeed;
      const desireY = Math.sin(pred.facingAngle) * desireSpeed;

      const prevSx = pred.speedX || 0;
      const prevSy = pred.speedY || 0;
      const dx = desireX - prevSx;
      const dy = desireY - prevSy;
      const accel = Math.sqrt(dx * dx + dy * dy);
      const maxAccel = cfg.predatorMaxAcceleration * pred.accelerationScale;
      if (accel > maxAccel) {
        const s = maxAccel / accel;
        pred.speedX = prevSx + dx * s;
        pred.speedY = prevSy + dy * s;
      } else {
        pred.speedX = desireX;
        pred.speedY = desireY;
      }

      // Separation changes direction only; never exceed individual max speed.
      const predSpeedMag = Math.hypot(pred.speedX, pred.speedY);
      if (predSpeedMag > desireSpeed && desireSpeed > 0) {
        const scale = desireSpeed / predSpeedMag;
        pred.speedX *= scale;
        pred.speedY *= scale;
      }

      pred.x = sfc.wrapX(pred.x + pred.speedX);
      pred.y = sfc.wrapY(pred.y + pred.speedY);

      if (this.tickCount > 1) {
        const moveCost = (Math.abs(pred.speedX) + Math.abs(pred.speedY)) * cfg.predatorStarvation * 2 * pred.energyUseScale;
        pred.energy -= moveCost;
      }

      // Eat prey
      if (bestPrey && bestDist < 3) {
        pred.energy = Math.min(pred.energy + bestPrey.energy * 0.8, cfg.predatorMaxEnergy);
        bestPrey.alive = false;
        pred.eatPauseTicks = 10;
      }

      // Reproduce
      if (pred.energy > cfg.predatorReproduceEnergy && !pred.reproduced && this.predators.length < cfg.maxPredators) {
        pred.energy *= 0.5;
        const [nx, ny] = this._randomPos();
        const child = new Predator(nx, ny, pred.energy);
        pred.reproduced = true;
        this.predators.push(child);
      }

      if (pred.energy <= 0) pred.alive = false;
    }
  }

  stats() {
    return {
      tick: this.tickCount,
      food: this.food.length,
      prey: this.prey.length,
      predators: this.predators.length,
    };
  }
}
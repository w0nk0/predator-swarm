// ─── Entity base + all 3 species ──────────────────
export class Entity {
  constructor(x, y, energy) {
    this.x = x;
    this.y = y;
    this.energy = energy;
    this.alive = true;
  }
}

export class Food extends Entity {
  constructor(x, y, energy = 50) {
    super(x, y, energy);
    this.type = 'food';
    this.age = 0;
  }
}

export class PreyAnimal extends Entity {
  constructor(x, y, energy = 100) {
    super(x, y, energy);
    this.type = 'prey';
    this.age = 0;
    this.reproduced = false;
    // ── V2: surprise / flee state ──
    this.surprised = false;
    this.surpriseTimer = 0;
    this.predatorMemory = []; // last N predator observations
    this.lastSeenPredatorDist = Infinity;
    this.lastSeenPredatorTick = -Infinity;
  }
}

export class Predator extends Entity {
  constructor(x, y, energy = 150) {
    super(x, y, energy);
    this.type = 'predator';
    this.age = 0;
    this.reproduced = false;
    // ── V2: hunger state ──
    this.hunger = 0;       // 0→1, drives speed & aggression
    this.accelHistory = []; // rolling window of recent accelerations
  }
}
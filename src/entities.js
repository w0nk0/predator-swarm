export class Entity {
  constructor(x, y, energy) {
    this.x = x;
    this.y = y;
    this.energy = energy;
    this.alive = true;
  }
}

const individualScales = () => ({
  speedScale: 0.9 + Math.random() * 0.2,
  noiseScale: 0.9 + Math.random() * 0.2,
  accelerationScale: 0.9 + Math.random() * 0.2,
  turnScale: 0.9 + Math.random() * 0.2,
  energyUseScale: 0.9 + Math.random() * 0.2,
});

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
    this.type = 'prey'; this.age = 0; this.reproduced = false;
    this.hungerLevel = 0; this.moveAngle = Math.random() * Math.PI * 2;
    this.speedX = 0; this.speedY = 0;
    this.lastSeenPredatorTick = -Infinity; this.lastSeenPredatorDist = Infinity;
    this.surprised = false; this.surpriseTimer = 0; this.surpriseIntensity = 0;
    this.grazingTurns = 0; this.eatPauseTicks = 0; this.facingAngle = Math.random() * Math.PI * 2;
    Object.assign(this, individualScales());
  }
}

export class Predator extends Entity {
  constructor(x, y, energy = 150) {
    super(x, y, energy);
    this.type = 'predator'; this.age = 0; this.reproduced = false;
    this.hungerLevel = 0; this.speedX = 0; this.speedY = 0;
    this.moveAngle = Math.random() * Math.PI * 2;
    this.facingAngle = Math.random() * Math.PI * 2;
    this.eatPauseTicks = 0;
    Object.assign(this, individualScales());
  }
}
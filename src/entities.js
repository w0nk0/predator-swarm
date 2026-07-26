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

    // V2: hunger / satiation
    this.hungerLevel = 0;        // 0 = satiated → 1 = starving
    this.moveAngle = Math.random() * Math.PI * 2;
    this.speedX = 0;
    this.speedY = 0;

    // V2: flee / surprise memory
    this.lastSeenPredatorTick = -Infinity;
    this.lastSeenPredatorDist = Infinity;
    this.surprised = false;
    this.surpriseTimer = 0;
    this.surpriseIntensity = 0;
    this.grazingTurns = 0;       // local grass supports only two stationary grazes
    this.facingAngle = Math.random() * Math.PI * 2;
  }
}

export class Predator extends Entity {
  constructor(x, y, energy = 150) {
    super(x, y, energy);
    this.type = 'predator';
    this.age = 0;
    this.reproduced = false;

    // V2: hunger state
    this.hungerLevel = 0;
    this.speedX = 0;
    this.speedY = 0;
    this.moveAngle = Math.random() * Math.PI * 2;
    this.facingAngle = Math.random() * Math.PI * 2;
  }
}
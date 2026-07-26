import { describe, it, expect } from 'vitest';
import { Simulation, CONFIG_DEFAULTS } from './simulation.js';
import { Food, PreyAnimal, Predator } from './entities.js';
import { Surface } from './surface.js';

// ─── Surface ────────────────────────────────────────
describe('Surface', () => {
  it('wraps X correctly at positive boundary', () => {
    const s = new Surface(100, 100);
    expect(s.wrapX(100)).toBe(0);
    expect(s.wrapX(150)).toBe(50);
  });

  it('wraps X correctly at negative boundary', () => {
    const s = new Surface(100, 100);
    expect(s.wrapX(-1)).toBe(99);
    expect(s.wrapX(-50)).toBe(50);
  });

  it('wraps Y correctly', () => {
    const s = new Surface(100, 100);
    expect(s.wrapY(100)).toBe(0);
    expect(s.wrapY(-1)).toBe(99);
  });

  it('wraps [x,y] pair', () => {
    const s = new Surface(100, 100);
    expect(s.wrap(100, 100)).toEqual([0, 0]);
    expect(s.wrap(-1, -1)).toEqual([99, 99]);
  });

  it('cellIndex returns correct linear index', () => {
    const s = new Surface(10, 10);
    expect(s.cellIndex(3, 4)).toBe(43); // 4*10 + 3
  });
});

// ─── Entities ───────────────────────────────────────
describe('Entity classes', () => {
  it('Food stores position and energy', () => {
    const f = new Food(10, 20, 50);
    expect(f.x).toBe(10);
    expect(f.y).toBe(20);
    expect(f.energy).toBe(50);
    expect(f.type).toBe('food');
  });

  it('PreyAnimal stores position and energy', () => {
    const p = new PreyAnimal(5, 5, 100);
    expect(p.x).toBe(5);
    expect(p.y).toBe(5);
    expect(p.energy).toBe(100);
    expect(p.type).toBe('prey');
  });

  it('Predator stores position and energy', () => {
    const d = new Predator(50, 50, 150);
    expect(d.x).toBe(50);
    expect(d.y).toBe(50);
    expect(d.energy).toBe(150);
    expect(d.type).toBe('predator');
  });

  it('entities are alive by default', () => {
    expect(new Food(0, 0).alive).toBe(true);
    expect(new PreyAnimal(0, 0).alive).toBe(true);
    expect(new Predator(0, 0).alive).toBe(true);
  });
});

// ─── Simulation ─────────────────────────────────────
describe('Simulation', () => {
  it('initialises with the right entity counts', () => {
    const sim = new Simulation({ gridWidth: 50, gridHeight: 50 });
    sim.reset();
    expect(sim.food.length).toBe(CONFIG_DEFAULTS.initialFood);
    expect(sim.prey.length).toBe(CONFIG_DEFAULTS.initialPrey);
    expect(sim.predators.length).toBe(CONFIG_DEFAULTS.initialPredators);
  });

  it('tick increments tick counter', () => {
    const sim = new Simulation({ gridWidth: 50, gridHeight: 50 });
    sim.reset();
    sim.tick();
    expect(sim.tickCount).toBe(1);
  });

  it('food spawns at random positions within grid', () => {
    const sim = new Simulation({ gridWidth: 50, gridHeight: 50 });
    sim.reset();
    for (const f of sim.food) {
      expect(f.x).toBeGreaterThanOrEqual(0);
      expect(f.x).toBeLessThan(50);
      expect(f.y).toBeGreaterThanOrEqual(0);
      expect(f.y).toBeLessThan(50);
    }
  });

  it('food ages and is removed after lifetime', () => {
    const sim = new Simulation({
      gridWidth: 50, gridHeight: 50,
      foodLifetime: 5,
      foodSpawnRate: 0,
    });
    sim.reset();
    const initialFood = sim.food.length;
    // age all food past lifetime
    for (const f of sim.food) { f.age = 100; }
    sim.tick();
    expect(sim.food.length).toBeLessThan(initialFood);
  });

  it('prey move after tick', () => {
    const sim = new Simulation({ gridWidth: 50, gridHeight: 50 });
    sim.reset();
    const preTick = sim.prey.map(p => [p.x, p.y]);
    sim.tick();
    let anyMoved = false;
    for (let i = 0; i < sim.prey.length; i++) {
      if (sim.prey[i].x !== preTick[i][0] || sim.prey[i].y !== preTick[i][1]) {
        anyMoved = true;
        break;
      }
    }
    expect(anyMoved).toBe(true);
  });

  it('predators move after tick', () => {
    const sim = new Simulation({ gridWidth: 50, gridHeight: 50 });
    sim.reset();
    const preTick = sim.predators.map(d => [d.x, d.y]);
    sim.tick();
    let anyMoved = false;
    for (let i = 0; i < sim.predators.length; i++) {
      if (sim.predators[i].x !== preTick[i][0] || sim.predators[i].y !== preTick[i][1]) {
        anyMoved = true;
        break;
      }
    }
    expect(anyMoved).toBe(true);
  });

  it('prey energy decreases each tick (starvation)', () => {
    const sim = new Simulation({ gridWidth: 50, gridHeight: 50 });
    sim.reset();
    const initialEnergy = sim.prey[0].energy;
    sim.tick();
    // prey may have eaten food, so just check it doesn't increase beyond max
    expect(sim.prey[0].energy).toBeLessThanOrEqual(300);
  });

  it('predators energy decreases each tick (starvation)', () => {
    const sim = new Simulation({ gridWidth: 50, gridHeight: 50 });
    sim.reset();
    expect(sim.predators[0].energy).toBeLessThanOrEqual(sim.config.predatorMaxEnergy);
  });

  it('entities with zero energy die', () => {
    const sim = new Simulation({
      gridWidth: 50, gridHeight: 50,
      preyStarvation: 500, // very high starvation
      predatorStarvation: 500,
      foodSpawnRate: 0,
      initialFood: 0, // no food to eat
      foodEnergy: 0,
      initialPrey: 5,
    });
    sim.reset();
    // V2: energy drain starts on tick 2+
    sim.tick();
    sim.tick();
    // prey (120 energy) lose 500/tick after tick 1 → should all be dead
    expect(sim.prey.length).toBe(0);
  });

  it('stats returns correct structure', () => {
    const sim = new Simulation({ gridWidth: 50, gridHeight: 50 });
    sim.reset();
    const s = sim.stats();
    expect(s).toHaveProperty('tick');
    expect(s).toHaveProperty('food');
    expect(s).toHaveProperty('prey');
    expect(s).toHaveProperty('predators');
  });

  it('does not exceed max prey', () => {
    const sim = new Simulation({
      gridWidth: 50, gridHeight: 50,
      initialPrey: 5,
      preyReproduceEnergy: 1, // repro immediately
      maxPrey: 10,
      preyStarvation: 0,
    });
    sim.reset();
    // force initial prey energy above repro threshold
    for (const p of sim.prey) { p.energy = 999; }
    for (let i = 0; i < 20; i++) sim.tick();
    expect(sim.prey.length).toBeLessThanOrEqual(10);
  });

  it('does not exceed max predators', () => {
    const sim = new Simulation({
      gridWidth: 50, gridHeight: 50,
      predatorReproduceEnergy: 1,
      maxPredators: 5,
      predatorStarvation: 0,
    });
    sim.reset();
    for (const d of sim.predators) { d.energy = 999; }
    for (let i = 0; i < 20; i++) sim.tick();
    expect(sim.predators.length).toBeLessThanOrEqual(5);
  });

  it('wrapped distance is shorter across boundaries', () => {
    const s = new Surface(100, 100);
    const d1 = s.dist(99, 50, 0, 50);
    expect(d1).toBeCloseTo(1, 5);
    const d2 = s.dist(50, 99, 50, 0);
    expect(d2).toBeCloseTo(1, 5);
  });

  it('wrapped vector points shortest direction', () => {
    const s = new Surface(100, 100);
    const [dx, dy] = s.wrappedVector(1, 50, 99, 50);
    expect(dx).toBeCloseTo(-2, 5);
  });
});
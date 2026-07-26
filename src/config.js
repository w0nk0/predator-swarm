export const CONFIG_DEFAULTS = {
  cellSize: 7, gridWidth: 140, gridHeight: 150,
  initialFood: 80, initialPrey: 61, initialPredators: 1,
  foodSpawnRate: 0.131, foodLifetime: 1650, foodEnergy: 200,

  preySpeed: 0.8, preyNoise: 0.5,
  preyStarvation: 0.07,
  preyInitialEnergy: 120, preyMaxEnergy: 300,
  preyReproduceEnergy: 200, maxPrey: 200,

  // V2: hunger thresholds
  preySatiatedThreshold: 250,  // above this = satiated, ignores food
  preyEatThreshold: 240,       // above this won't eat when touching food
  preyHungryThreshold: 100,    // below this = hungry seeking
  preyStarvingThreshold: 50,   // below this = desperate

  // V2: flee / surprise
  preyDetectionRadius: 30,
  preySurpriseStrength: 2.0,
  preyMemoryWindow: 10,
  preyMaxTurnAngle: 30,        // degrees per tick

  // prey separation
  preySeparationRadius: 15,
  preySeparationStrength: 1.0,

  // V2: acceleration limits
  preyMaxAcceleration: 2.0,

  predatorSpeed: 0.2, predatorNoise: 0.75,
  predatorStarvation: 0.43,
  predatorInitialEnergy: 180, predatorMaxEnergy: 400,
  predatorReproduceEnergy: 375, maxPredators: 60,

  predatorMaxAcceleration: 1.5,
  predatorMaxTurnAngle: 20,    // degrees per tick

  simSpeed: 0, // ms delay per frame
};

export const SLIDER_DEFS = [
  // ── Grid ──
  { id: 'gridW',           label: 'Grid Width',            min: 30,  max: 250, step: 10,   def: 140 },
  { id: 'gridH',           label: 'Grid Height',           min: 30,  max: 250, step: 10,   def: 150 },
  { id: 'cellSize',        label: 'Cell Size (px)',        min: 2,   max: 12,  step: 1,    def: 7 },

  // ── Initial populations ──
  { id: 'initialFood',     label: 'Initial Food',          min: 10,  max: 300, step: 5,    def: 80 },
  { id: 'initialPrey',     label: 'Initial Prey',          min: 0,   max: 100, step: 1,    def: 61 },
  { id: 'initialPredators',label: 'Initial Predators',     min: 0,   max: 30,  step: 1,    def: 1 },

  // ── Food ──
  { id: 'foodSpawnRate',   label: 'Food Spawn Rate',       min: 0.001, max: 0.5, step: 0.001, def: 0.131 },
  { id: 'foodLifetime',    label: 'Food Lifetime (ticks)', min: 50,  max: 2000,step: 50,   def: 1650 },
  { id: 'foodEnergy',      label: 'Food Energy',           min: 10,  max: 200, step: 5,    def: 200 },

  // ── Prey motion ──
  { id: 'preySpeed',       label: 'Prey Speed',            min: 0.1, max: 3,   step: 0.1,  def: 0.8 },
  { id: 'preyMaxAcceleration', label: 'Prey Max Accel',    min: 0.1, max: 5,   step: 0.1,  def: 2.0 },
  { id: 'preyNoise',       label: 'Prey Noise',            min: 0.05,max: 3,   step: 0.05, def: 0.5 },
  { id: 'preyMaxTurnAngle',label: 'Prey Max Turn (°/tick)', min: 1,   max: 180, step: 1,   def: 30 },

  // ── Prey energy / hunger ──
  { id: 'preyStarvation',  label: 'Prey Starvation/tick',  min: 0.01,max: 1,   step: 0.01, def: 0.07 },
  { id: 'preyInitialEnergy',label: 'Prey Initial Energy',  min: 50,  max: 300, step: 5,   def: 120 },
  { id: 'preyMaxEnergy',   label: 'Prey Max Energy',       min: 100, max: 500, step: 10,  def: 300 },
  { id: 'preySatiatedThreshold',label: 'Prey Satiated >',  min: 50,  max: 500, step: 5,   def: 250 },
  { id: 'preyEatThreshold',label: 'Prey Eat Below',        min: 10,  max: 300, step: 5,   def: 240 },
  { id: 'preyHungryThreshold',label: 'Prey Hungry <',      min: 10,  max: 300, step: 5,   def: 100 },
  { id: 'preyReproduceEnergy',label: 'Prey Reproduce >',   min: 100, max: 400, step: 5,   def: 200 },
  { id: 'maxPrey',         label: 'Max Prey',              min: 20,  max: 500, step: 10,  def: 200 },

  // ── Prey flee / surprise ──
  { id: 'preyDetectionRadius',label: 'Prey Detection Rad', min: 5,   max: 80,  step: 5,   def: 30 },
  { id: 'preySurpriseStrength',label: 'Surprise Strength', min: 0,   max: 5,   step: 0.1,  def: 2.0 },
  { id: 'preyMemoryWindow',label: 'Memory Window (ticks)', min: 1,   max: 50,  step: 1,   def: 10 },

  // ── Prey separation ──
  { id: 'preySeparationRadius',label: 'Separation Radius', min: 3,   max: 50,  step: 1,   def: 15 },
  { id: 'preySeparationStrength',label: 'Separation Strength',min: 0, max: 5, step: 0.1, def: 1.0 },

  // ── Predator motion ──
  { id: 'predatorSpeed',   label: 'Predator Speed',        min: 0.1, max: 3,   step: 0.1,  def: 0.2 },
  { id: 'predatorMaxAcceleration',label: 'Predator Max Accel',min: 0.1,max: 5, step: 0.1, def: 1.5 },
  { id: 'predatorMaxTurnAngle',label: 'Pred Max Turn (°/tick)',min: 1,max: 180,step: 1,def: 20 },
  { id: 'predatorNoise',   label: 'Predator Noise',        min: 0.05,max: 3,   step: 0.05, def: 0.75 },

  // ── Predator energy ──
  { id: 'predatorStarvation',label: 'Pred Starvation/tick',min: 0.01,max: 1,   step: 0.01, def: 0.43 },
  { id: 'predatorInitialEnergy',label: 'Pred Initial Energy',min: 50,max: 400,step: 5, def: 180 },
  { id: 'predatorMaxEnergy',label: 'Pred Max Energy',      min: 100,max: 600, step: 10,  def: 400 },
  { id: 'predatorReproduceEnergy',label: 'Pred Reproduce >',min: 100,max: 500, step: 5, def: 375 },
  { id: 'maxPredators',    label: 'Max Predators',         min: 5,   max: 100, step: 1,   def: 60 },

  // ── Speed ──
  { id: 'simSpeed',        label: 'Frame Delay (ms)',      min: 0,   max: 500, step: 10,  def: 0 },
];
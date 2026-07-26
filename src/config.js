export const CONFIG_DEFAULTS = {
  cellSize: 7, gridWidth: 140, gridHeight: 150,
  initialFood: 80, initialPrey: 61, initialPredators: 1,
  foodSpawnRate: 0.131, foodLifetime: 1650, foodEnergy: 500,

  preySpeed: 0.8, preyNoise: 0.5,
  preyStarvation: 0.1,
  preyInitialEnergy: 260, preyMaxEnergy: 300,
  preyReproduceEnergy: 200, maxPrey: 200,

  // V2: hunger thresholds
  preySatiatedThreshold: 250,  // above this = satiated, ignores food
  preyEatThreshold: 240,       // above this won't eat when touching food
  preyHungryThreshold: 100,    // below this = hungry seeking
  preyStarvingThreshold: 50,   // below this = desperate

  // V2: flee / surprise
  preyDetectionRadius: 5,
  preyFoodSightRadius: 15,
  preyFriendSightRadius: 30,
  preySurpriseStrength: 2.0,
  preyMemoryWindow: 10,
  preyMaxTurnAngle: 30,        // degrees per tick

  // prey separation
  preySeparationRadius: 5,
  preySeparationStrength: 1.0,

  // V2: acceleration limits
  preyMaxAcceleration: 2.0,

  predatorSpeed: 0.8, predatorNoise: 0.75,
  predatorSightRadius: 15,
  predatorStarvation: 0.15,
  predatorInitialEnergy: 180, predatorMaxEnergy: 400,
  predatorReproduceEnergy: 375, maxPredators: 60,

  predatorMaxAcceleration: 3.0,
  predatorMaxTurnAngle: 20,    // degrees per tick

  simSpeed: 100, // ms delay per frame
};

export const SLIDER_DEFS = [
  // ── Grid ──
  { id: 'gridW',           label: 'Grid Width',            group: 'grid', min: 30,  max: 250, step: 10,   def: 140 },
  { id: 'gridH',           label: 'Grid Height',           group: 'grid', min: 30,  max: 250, step: 10,   def: 150 },
  { id: 'cellSize',        label: 'Cell Size (px)',        group: 'grid', min: 2,   max: 12,  step: 1,    def: 7 },

  // ── Initial populations ──
  { id: 'initialFood',     label: 'Initial Food',          group: 'pop',  min: 10,  max: 300, step: 5,    def: 80 },
  { id: 'initialPrey',     label: 'Initial Prey',          group: 'pop',  min: 0,   max: 100, step: 1,    def: 61 },
  { id: 'initialPredators',label: 'Initial Predators',     group: 'pop',  min: 0,   max: 30,  step: 1,    def: 1 },

  // ── Food ──
  { id: 'foodSpawnRate',   label: 'Food Spawn Rate',       group: 'food', min: 0.001, max: 0.5, step: 0.001, def: 0.131 },
  { id: 'foodLifetime',    label: 'Food Lifetime (ticks)', group: 'food', min: 50,  max: 2000,step: 50,   def: 1650 },
  { id: 'foodEnergy',      label: 'Food Energy',           group: 'food', min: 10,  max: 800, step: 5,    def: 500 },

  // ── Prey motion ──
  { id: 'preySpeed',       label: 'Prey Speed',            group: 'prey-move',  min: 0.1, max: 3,   step: 0.1,  def: 0.8 },
  { id: 'preyMaxAcceleration', label: 'Prey Max Accel',    group: 'prey-move',  min: 0.1, max: 5,   step: 0.1,  def: 2.0 },
  { id: 'preyNoise',       label: 'Prey Noise',            group: 'prey-move',  min: 0.05,max: 3,   step: 0.05, def: 0.5 },
  { id: 'preyMaxTurnAngle',label: 'Prey Max Turn (°/tick)',group: 'prey-move',  min: 1,   max: 180, step: 1,   def: 30 },

  // ── Prey energy / hunger ──
  { id: 'preyStarvation',  label: 'Prey Move Cost',        group: 'prey-energy', min: 0.001,max: 0.5, step: 0.001, def: 0.1 },
  { id: 'preyInitialEnergy',label: 'Prey Initial Energy',  group: 'prey-energy', min: 50,  max: 500, step: 5,   def: 260 },
  { id: 'preyMaxEnergy',   label: 'Prey Max Energy',       group: 'prey-energy', min: 100, max: 500, step: 10,  def: 300 },
  { id: 'preySatiatedThreshold',label: 'Prey Satiated >',  group: 'prey-energy', min: 50,  max: 500, step: 5,   def: 250 },
  { id: 'preyEatThreshold',label: 'Prey Eat Below',        group: 'prey-energy', min: 10,  max: 300, step: 5,   def: 240 },
  { id: 'preyHungryThreshold',label: 'Prey Hungry <',      group: 'prey-energy', min: 10,  max: 300, step: 5,   def: 100 },
  { id: 'preyReproduceEnergy',label: 'Prey Reproduce >',   group: 'prey-energy', min: 100, max: 400, step: 5,   def: 200 },
  { id: 'maxPrey',         label: 'Max Prey',              group: 'prey-energy', min: 20,  max: 500, step: 10,  def: 200 },

  // ── Prey flee / surprise ──
  { id: 'preyDetectionRadius',label: 'Prey Detection Rad', group: 'prey-flee',  min: 3,   max: 50,  step: 1,   def: 5 },
  { id: 'preyFoodSightRadius',label: 'Prey Food Sight', group: 'prey-flee', min: 5, max: 80, step: 1, def: 15 },
  { id: 'preySurpriseStrength',label: 'Surprise Strength', group: 'prey-flee',  min: 0,   max: 5,   step: 0.1,  def: 2.0 },
  { id: 'preyMemoryWindow',label: 'Memory Window (ticks)', group: 'prey-flee',  min: 1,   max: 50,  step: 1,   def: 10 },

  // ── Prey separation ──
  { id: 'preySeparationRadius',label: 'Separation Radius',   group: 'prey-sep', min: 1,   max: 50,  step: 1,   def: 5 },
  { id: 'preySeparationStrength',label: 'Separation Strength',group: 'prey-sep', min: 0, max: 5, step: 0.1, def: 1.0 },
  { id: 'preyFriendSightRadius',label: 'Friend Sight Radius',group: 'prey-sep', min: 5, max: 80, step: 1, def: 30 },

  // ── Predator motion ──
  { id: 'predatorSpeed',   label: 'Predator Speed',        group: 'pred-move',  min: 0.1, max: 3,   step: 0.1,  def: 0.8 },
  { id: 'predatorSightRadius',label: 'Predator Sight', group: 'pred-move', min: 5, max: 80, step: 1, def: 15 },
  { id: 'predatorMaxAcceleration',label: 'Predator Max Accel',group: 'pred-move',min: 0.1,max: 5, step: 0.1, def: 3.0 },
  { id: 'predatorMaxTurnAngle',label: 'Pred Max Turn (°/tick)',group: 'pred-move',min: 1,max: 180,step: 1,def: 20 },
  { id: 'predatorNoise',   label: 'Predator Noise',        group: 'pred-move',  min: 0.05,max: 3,   step: 0.05, def: 0.75 },

  // ── Predator energy ──
  { id: 'predatorStarvation',label: 'Pred Starvation/tick',group: 'pred-energy', min: 0.001,max: 0.5, step: 0.001, def: 0.15 },
  { id: 'predatorInitialEnergy',label: 'Pred Initial Energy',group: 'pred-energy',min: 50,max: 400,step: 5, def: 180 },
  { id: 'predatorMaxEnergy',label: 'Pred Max Energy',      group: 'pred-energy', min: 100,max: 600, step: 10,  def: 400 },
  { id: 'predatorReproduceEnergy',label: 'Pred Reproduce >',group: 'pred-energy',min: 100,max: 500, step: 5, def: 375 },
  { id: 'maxPredators',    label: 'Max Predators',         group: 'pred-energy', min: 5,   max: 100, step: 1,   def: 60 },

  // ── Speed ──
  { id: 'simSpeed',        label: 'Frame Delay (ms)',      group: 'speed', min: 0,   max: 500, step: 10,  def: 100 },
];
// ─── Simulation constants ────────────────────────────────
// Every value here is the single source of truth for both the
// Simulation class and the slider UI.  The slider IDs match
// the JS keys 1:1 (with the exception of gridW/gridH aliases).

export const CONFIG_DEFAULTS = {
  cellSize: 7,
  gridWidth: 140,
  gridHeight: 150,
  initialFood: 80,
  initialPrey: 61,
  initialPredators: 1,
  foodSpawnRate: 0.131,
  foodLifetime: 1650,
  foodEnergy: 200,
  preySpeed: 0.8,
  preyNoise: 0.5,
  preyStarvation: 0.07,
  preyInitialEnergy: 120,
  preyMaxEnergy: 300,
  preyReproduceEnergy: 200,
  maxPrey: 200,
  predatorSpeed: 0.2,
  predatorNoise: 0.75,
  predatorStarvation: 0.43,
  predatorInitialEnergy: 180,
  predatorMaxEnergy: 400,
  predatorReproduceEnergy: 375,
  maxPredators: 60,
  simSpeed: 1, // frames per tick (1 = every frame sims a tick)
};

// ─── Slider definitions ──────────────────────────────────
// Each entry: id (matches the key in CONFIG_DEFAULTS), label, range, step, default.
// The gridW / gridH aliases are handled in readConfig() → gridWidth / gridHeight.
export const SLIDER_DEFS = [
  { id: 'gridW',           label: 'Grid Width',       min: 30,  max: 250, step: 10,  def: 140 },
  { id: 'gridH',           label: 'Grid Height',      min: 30,  max: 250, step: 10,  def: 150 },
  { id: 'cellSize',        label: 'Cell Size (px)',   min: 2,   max: 12,  step: 1,   def: 7 },
  { id: 'initialFood',     label: 'Initial Food',     min: 10,  max: 300, step: 5,   def: 80 },
  { id: 'initialPrey',     label: 'Initial Prey',     min: 0,   max: 100, step: 1,   def: 61 },
  { id: 'initialPredators',label: 'Initial Predators', min: 0,   max: 30,  step: 1,   def: 1 },
  { id: 'foodSpawnRate',   label: 'Food Spawn Rate',  min: 0.001, max: 0.5, step: 0.001, def: 0.131 },
  { id: 'foodLifetime',    label: 'Food Lifetime (ticks)', min: 50, max: 2000, step: 50, def: 1650 },
  { id: 'foodEnergy',      label: 'Food Energy',      min: 10,  max: 200, step: 5,   def: 200 },
  { id: 'preySpeed',       label: 'Prey Speed',       min: 0.1, max: 3,   step: 0.1, def: 0.8 },
  { id: 'preyNoise',       label: 'Prey Noise',       min: 0.05,max: 3,   step: 0.05,def: 0.5 },
  { id: 'preyStarvation',  label: 'Prey Starvation/tick', min: 0.01, max: 1, step: 0.01, def: 0.07 },
  { id: 'preyInitialEnergy',label: 'Prey Initial Energy',min: 50, max: 300, step: 5,   def: 120 },
  { id: 'preyMaxEnergy',   label: 'Prey Max Energy',  min: 100, max: 500, step: 10,  def: 300 },
  { id: 'preyReproduceEnergy',label: 'Prey Reproduce Threshold',min: 100, max: 400, step: 5, def: 200 },
  { id: 'maxPrey',         label: 'Max Prey',         min: 20,  max: 500, step: 10,  def: 200 },
  { id: 'predatorSpeed',   label: 'Predator Speed',   min: 0.1, max: 3,   step: 0.1, def: 0.2 },
  { id: 'predatorNoise',   label: 'Predator Noise',   min: 0.05,max: 3,   step: 0.05,def: 0.75 },
  { id: 'predatorStarvation',label: 'Predator Starvation/tick',min: 0.01, max: 1, step: 0.01, def: 0.43 },
  { id: 'predatorInitialEnergy',label: 'Predator Initial Energy',min: 50,max: 400,step: 5,def: 180 },
  { id: 'predatorMaxEnergy',label: 'Predator Max Energy',min: 100,max: 600,step: 10,def: 400 },
  { id: 'predatorReproduceEnergy',label: 'Predator Reproduce Threshold',min: 100,max: 500,step: 5,def: 375 },
  { id: 'maxPredators',    label: 'Max Predators',    min: 5,   max: 100, step: 1,   def: 60 },
  { id: 'simSpeed',        label: 'Frame Delay (ms)', min: 0, max: 500, step: 10, def: 0 },
];
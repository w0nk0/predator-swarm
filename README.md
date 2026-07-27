# Predator–Prey Swarm Simulation

A browser-based 2D predator–prey simulation built with Vite, vanilla JavaScript, and HTML Canvas.

The world wraps horizontally and vertically. Prey and predators move on a toroidal grid, search for food or prey within limited sight ranges, maintain swarm spacing, and respond to hunger, fear, and energy constraints.

## Features

- Toroidal wrapping grid
- Prey and predator populations
- Food spawning, decay, grazing, and eating
- Hunger and satiation states
- Predator pursuit and prey fleeing
- Two-tick prey eating pause
- Ten-tick predator post-kill pause
- Same-species separation and cohesion
- Boids-style local velocity alignment for prey
- Per-animal ±10% variation in movement parameters
- Maximum speed, acceleration, and turn-rate limits
- Rare independent background mortality: 1 in 10,000 per turn
- Canvas glyphs distinguish species:
  - food: square
  - prey: circle
  - predator: triangle
- Color-coded slider groups
- Runtime sliders for grid, food, movement, hunger, sight, separation, and simulation speed
- Manual spawn buttons for food, prey, and predators

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally:

```text
http://127.0.0.1:5173/
```

## Verify

```bash
npm test
npm run build
```

## Controls

- Pause / Resume: stop or continue the simulation
- Reset: rebuild the world using the current slider values
- +Food / +Prey / +Pred: spawn one entity manually
- Frame Delay: controls the delay between simulation ticks; default is 100 ms
- Sight sliders: independently control prey predator-sight, prey food-sight, prey friend-sight, and predator prey-sight
- Separation Radius: minimum comfortable distance for both species
- Separation Strength: repulsion strength; prey cohesion is currently 0.4× this value and predator cohesion 0.1×

## Project structure

```text
src/
  config.js       defaults and slider definitions
  entities.js     food, prey, and predator classes
  surface.js      toroidal geometry and wrapped-distance helpers
  simulation.js   update pipeline and behavior rules
  main.js         Canvas rendering and UI wiring
  style.css       interface styling
  simulation.test.js
index.html
```

## License

No license has been selected yet. All rights reserved by default.

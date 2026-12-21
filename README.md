# Neuroflight Lab

An original, browser-based autonomous flight and neuroevolution experiment. A population of 48 agents learns to clear obstacles using a deep residual neural network. The dashboard renders the real leading agent's activations and learned connections alongside the flight simulation.

## Run locally

### Option A — Node.js (recommended; Node.js 18 or newer)

Open this folder in VS Code. In the terminal run:

```bash
npm start
```

Open http://localhost:8000 in your browser. No npm dependencies need to be installed. Stop the local server with Ctrl+C.

### Option B — Python 3

```bash
python -m http.server 8000
```

Then open http://localhost:8000. On systems where the command is `python3`, use `python3 -m http.server 8000`. Use a local server rather than double-clicking index.html because the JavaScript uses ES modules.

## Project structure

- `index.html`: Dashboard and controls.
- `style.css`: Responsive UI and styling.
- `app.mjs`: Canvas rendering, live network, learning curve, control events, and champion export.
- `engine.mjs`: Physics, observations, neural network, genetic selection, crossover, mutation, and fitness evaluation.
- `server.mjs`: Optional dependency-free local HTTP server.
- `tests/engine.test.mjs`: Automated model and training checks.
- `package.json`: Local run and test commands.

The four browser files are the actual latest deployed code. The optional local server, test suite and this README are included for convenient local development.

## Model architecture

Input layer: 5 normalized features (altitude, vertical speed, gate distance, gap offset, gap bottom).
Hidden layers: ten layers with 8 neurons each, tanh activations and fixed 0.85 residual connections between successive hidden layers.
Output layer: one sigmoid neuron.
Total: 86 neurons, 624 learned connection weights, 81 learned biases, 705 trainable parameters.

A network output above 0.55 requests a flap; the physics engine applies a cooldown and collision rules.

## Learning

The genetic algorithm begins with random genomes, evaluates survival and gates cleared, keeps elites, selects parents, crosses over layers and mutates parameters. A generation ends when all agents crash or at 6,500 simulation ticks. The maximum evaluation score under the default configuration is 80 gates. The default experiment uses seed 123, 48 agents, and a 15% mutation probability. It evaluates a repeatable, seeded obstacle course for each generation; this is a demonstration of training, not proof of generalization to arbitrary unseen courses.

The exported champion JSON contains its architecture, weights, biases, residual coefficient, fitness and score. Training takes place entirely in the browser, without an AI API key or external ML dependencies. A refresh or reset restarts the simulation; champion export is the persistence option.

## Automated tests

With Node.js 18 or newer:

```bash
npm test
```

The test checks the architecture, parameter count, forward pass, mutation/crossover and seeded training progression. Your computer's rendering speed may differ from the deployed site.

# 🧠 NEUROFLIGHT LAB — Autonomous Deep Neuroevolution System

![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-Canvas-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Responsive-1572B6?logo=css3)
![Node.js](https://img.shields.io/badge/Node.js-Local%20Server-339933?logo=nodedotjs&logoColor=white)
![Neural Network](https://img.shields.io/badge/Neural%20Network-10%20Hidden%20Layers-00C8E8)
![Neuroevolution](https://img.shields.io/badge/Learning-Genetic%20Algorithm-7C3AED)
![Best Score](https://img.shields.io/badge/Observed%20Best%20Score-2339-16A34A)
![Status](https://img.shields.io/badge/Status-Functional%20Prototype-success)

## 🖥️ Live Training Dashboard

![Neuroflight Lab — live neural network visualization and training dashboard](assets/neuroflight-lab.webp)

*Actual local experiment: Generation 10, with a recorded best score of 2,339 gates. The screenshot shows the live agent population, ten hidden layers, and learning curve.*

---

## 📌 Project Overview

**NEUROFLIGHT LAB** is an autonomous AI flight simulation and real-time neural network visualization platform built from scratch using JavaScript.

A population of AI agents learns to navigate a dynamic obstacle course without manual control. Each agent is powered by a **deep residual neural network** whose weights and biases are optimized through **neuroevolution** using a genetic algorithm.

The platform provides a live view of the learning process, including agent survival, neural activations, connection weights, generation statistics, learning curves, and the strongest trained genome.

Unlike a conventional game controlled by a human player, Neuroflight Lab allows artificial agents to improve their behavior through repeated evaluations, selection, crossover, and mutation.

### 🎯 Main Objectives

* Design an autonomous flight environment and physics engine.
* Implement a deep neural network without external machine learning libraries.
* Develop a genetic algorithm to optimize neural network parameters.
* Visualize real neural network activations and connections in real time.
* Track population fitness and learning performance across generations.
* Export and import trained models for continued experimentation.
* Investigate the dynamics and limitations of neuroevolution-based learning.

---

## 🧠 Model Architecture

The project uses a **Deep Residual Multilayer Perceptron (MLP)** consisting of:

| Component | Configuration |
| --- | ---: |
| Input neurons | 5 |
| Hidden layers | 10 |
| Neurons per hidden layer | 8 |
| Total hidden neurons | 80 |
| Output neurons | 1 |
| Total neurons | 86 |
| Trainable connection weights | 624 |
| Trainable biases | 81 |
| Total trainable parameters | **705** |
| Hidden activation function | Tanh |
| Output activation function | Sigmoid |
| Fixed residual coefficient | 0.85 |

### Neural Network Topology

```text
Input     Hidden 1   Hidden 2             Hidden 10    Output
  5    →     8    →    8    →  ...  →       8       →    1
                 10 hidden layers × 8 neurons

                         ┌─────────────────┐
                         │  FLAP or GLIDE   │
                         └─────────────────┘
```

All ten hidden layers are connected through trainable dense transformations. The nine transitions between successive hidden layers additionally include fixed identity-style residual contributions.

### Forward Pass

For the first hidden layer:

```text
h₁ = tanh(W₁x + b₁)
```

For each subsequent hidden layer:

```text
hₗ = tanh(Wₗhₗ₋₁ + bₗ + 0.85hₗ₋₁)
```

The output layer produces a value in the range [0, 1]:

```text
output = sigmoid(Wout h₁₀ + bout)
```

If the output exceeds 0.55 and the flap cooldown permits it, the agent flaps. Otherwise, it glides.

The residual design helps preserve information across deeper layers. It does not guarantee better learning performance than a shallower architecture; that comparison requires controlled experiments.

---

## 📊 Environment and Input Features

Neuroflight Lab uses a procedurally generated flight environment rather than a static training dataset.

The environment provides five normalized observations to each neural network.

| Input feature | Description |
| --- | --- |
| Altitude | Agent's vertical position |
| Vertical speed | Current upward or downward velocity |
| Gate distance | Horizontal distance to the next obstacle |
| Gap offset | Vertical displacement from the target gap center |
| Gap bottom | Relative position of the lower gap boundary |

The observations are clamped to the range [-1, 1].

The simulated environment includes gravity, vertical velocity, flap impulses, an obstacle gap, scrolling gates, and boundary and obstacle collision detection.

---

## ✨ Key Features

* 🤖 Autonomous AI flight agents
* 🧠 Ten-layer deep residual neural network
* 🧬 Genetic algorithm and neuroevolution
* 🎯 Survival- and score-based fitness evaluation
* 📊 Live generation statistics and learning curves
* ⚡ Adjustable simulation speed
* 🔬 Real-time neural activations and connection visualization
* 🎛️ Adjustable mutation probability
* 💾 Trained champion genome export as JSON
* 📂 Trained genome import and generation restart
* ♾️ Configurable score limit, including unlimited mode
* 🌐 Browser-based execution with no external AI API

---

# 🛠️ Technologies Used

| Technology / Concept | Purpose |
| --- | --- |
| JavaScript (ES Modules) | Neural network, simulation, and genetic algorithm |
| HTML5 | Dashboard and interactive interface |
| Canvas 2D API | Flight arena, neural graph, and learning curve |
| CSS3 | Responsive dark-themed dashboard |
| Node.js | Local HTTP server and automated testing |
| Tanh and sigmoid | Neural activation functions |
| Genetic algorithms | Population-based parameter optimization |
| Neuroevolution | Learning through evolutionary search |
| JSON | Trained genome serialization |

No external machine learning framework or AI API key is required.

---

# 📁 Project Structure

```text
NEUROFLIGHT-LAB/
│
├── index.html             # Dashboard and simulation controls
├── style.css              # Responsive UI styling
├── app.mjs                # Rendering, controls, model import/export
├── engine.mjs             # Neural network, physics, and evolution
├── server.mjs             # Dependency-free local HTTP server
├── package.json           # Local run and test commands
├── tests/
│   └── engine.test.mjs    # Engine regression tests
├── assets/
│   └── neuroflight-lab.webp # Live dashboard screenshot
└── README.md              # Technical documentation
```

A trained model is exported separately as `neuroflight-champion.json`.

---

# ⚙️ Installation

## 1. Clone the Repository

After publishing the project to the intended GitHub repository:

```bash
git clone https://github.com/sudeeraattanayake/NEUROFLIGHT-LAB.git
cd NEUROFLIGHT-LAB
```

Alternatively, download the source archive, extract it, and open the project folder in VS Code.

## 2. System Requirements

```text
Node.js: 18 or newer (for the bundled server and tests)
Browser: Modern Chrome, Edge, Firefox or Safari
GPU:     Dedicated GPU not required
API key: Not required
```

No npm dependencies need to be installed.

---

# 🚀 Running the Project

## Option 1 — Node.js

Open a terminal in the project directory:

```bash
npm start
```

Open the following URL in your browser:

```text
http://localhost:8000
```

## Option 2 — Python Local Server

If Node.js is unavailable, you can serve the static browser application with Python 3:

```bash
python -m http.server 8000
```

Use `python3` instead of `python` if required by your system.

> Use a local HTTP server instead of opening index.html directly, because the project uses JavaScript ES modules.

---

# 📚 Methodology

The learning pipeline combines an autonomous simulation, neural-network inference, and population-based optimization.

```text
              Initialize 48 AI Agents
                        │
                        ▼
             Random Neural Network Genomes
                        │
                        ▼
               Observe Environment State
                        │
                        ▼
            10-Layer Residual Neural Network
                        │
                        ▼
                   FLAP / GLIDE
                        │
                        ▼
             Update Physics and Collisions
                        │
                        ▼
                Evaluate Agent Fitness
                        │
                        ▼
           Select Champions and Elite Agents
                        │
                        ▼
                Crossover + Mutation
                        │
                        ▼
                  Next Generation
                        │
                        └─────── Repeat
```

---

# 1️⃣ Environment Initialization

Each generation begins with a population of 48 agents on a seeded obstacle course. Agents start with the same initial physical state, while their neural-network genomes differ.

The default random seed is 123 for reproducible experimentation.

---

# 2️⃣ Neural Network Initialization

Each agent is assigned a genome containing:

* Ten matrices of trainable hidden-layer weights.
* Ten vectors of hidden-layer biases.
* One output weight vector.
* One output bias.

The initial generation uses randomized parameters. Later generations inherit and modify parameters from successful agents.

---

# 3️⃣ Observation Processing

The simulation extracts altitude, vertical speed, gate distance, gap offset, and relative lower-gap position.

These observations are passed through the neural network at each simulation step. The network predicts a flap probability rather than relying on a manually programmed flight path.

---

# 4️⃣ Autonomous Decision-Making

Every live agent independently chooses an action based on its network output.

```text
Output > 0.55 AND cooldown permits → FLAP
Otherwise                         → GLIDE
```

The physics engine then updates velocity and position and checks whether the agent has collided with a gate or the simulation boundaries.

---

# 5️⃣ Fitness Evaluation

The genetic algorithm measures how successfully each agent survives and navigates the environment.

The implemented fitness function combines:

```text
Fitness = survival steps
        + (gates cleared × 220)
        + gap-alignment bonus
```

The alignment bonus is bounded between 0 and 12 and rewards proximity to the target gap center at the current step.

Gate clearance receives a substantial reward so that evolution favors agents that successfully navigate obstacles rather than agents that merely survive briefly.

---

# 6️⃣ Genetic Selection and Crossover

At the end of each generation, the population is ranked by fitness.

The strongest genome and leading candidates are retained through elitism. Parent genomes are sampled from a top-performing subset using tournament-style selection.

Crossover can combine complete hidden-layer weight and bias groups from two parents, alongside selected output parameters. This helps preserve some learned pathways while exploring alternative network combinations.

---

# 7️⃣ Mutation and Evolution

Mutation introduces controlled changes to neural-network weights and biases.

The default mutation probability is 15%, and users can adjust it from the Evolution Settings panel. A small fraction of fresh random genomes also introduces diversity.

The cycle repeats until the agents crash or a configured evaluation score limit is reached.

This mechanism is neuroevolution: it directly searches neural-network parameter space. It does not rely on gradient descent, backpropagation, PPO, DQN, or a pretrained model.

---

# 📊 Observed Training Results

The following result comes from a locally exported champion model in the unlimited-score experiment.

| Metric | Observed value |
| --- | ---: |
| Best score | **2,339 gates** |
| Export generation | 10 |
| Champion fitness | 702,528.43 |
| Population size | 48 |
| Hidden layers | 10 |
| Trainable parameters | 705 |
| Seed | 123 |
| Mutation probability at observation | 15% |

The exported genome contains the actual learned neural-network parameters corresponding to the recorded champion.

### 📈 Result Interpretation

The agent progressed from randomized behavior to a policy capable of clearing thousands of gates on the seeded training course.

This demonstrates the potential of evolutionary parameter optimization in the simulated environment.

However, this is a single observed experiment. The result is not a mean over multiple seeds, an independent evaluation on unseen courses, or evidence that the ten-layer network outperforms every shallower network.

---

# 💾 Model Export and Import

## Export a Trained Model

1. Allow one or more generations to complete.
2. Select **Export best genome** from the Evolution Settings panel.
3. Save `neuroflight-champion.json`.

The export stores the architecture, activation functions, residual coefficient, seed, export generation, champion fitness, score, weights, and biases.

## Import a Trained Model

1. Launch the version of the application that includes the import feature.
2. Select **Import Trained Model**.
3. Choose a compatible champion JSON file.
4. The system restores the champion and its record and starts a fresh population from the champion and mutated copies.

The imported model must match the configured topology, residual coefficient, and activation functions.

> Model import is a genome-based restart, not an exact checkpoint of the complete running simulation. Previous gate positions, agent velocities, random generator state, and the full historical learning curve are not restored.

The import logic was smoke-tested with the actual 2,339-gate champion JSON. Full browser regression testing of the import flow is still a recommended next step.

---

# 🎛️ Experiment Configuration

The environment and neural-network parameters are defined in `engine.mjs`.

```javascript
INPUT: 5,
HIDDEN: 8,
DEPTH: 10,
OUT: 1,
RESIDUAL: .85,
MAX_SCORE: Infinity
```

Change `MAX_SCORE` to a finite number, such as 1000, to impose a gate-count evaluation limit.

In unlimited mode (`Infinity`), a generation ends when every agent crashes or the user manually requests evolution. An agent that survives indefinitely can therefore prevent automatic generation advancement.

### Simulation Controls

| Control | Function |
| --- | --- |
| 1× / 4× / 8× / 24× | Adjust training speed |
| Pause / Resume | Stop or restart the simulation |
| Evolve | Complete the current generation manually |
| Reset | Start a new experiment |
| Mutation probability | Adjust the mutation rate |
| Show full population | Show or hide additional agents |
| Export best genome | Save the champion model |
| Import Trained Model | Load a compatible champion model |

---

# 🧪 Testing and Validation

The original source includes Node.js tests for:

* Neural-network dimensions and trainable parameter counts.
* Numerical validity of forward-pass outputs.
* Genome mutation and crossover.
* Seeded training behavior in the original bounded configuration.

```bash
npm test
```

The original 80-gate regression test belongs to the earlier capped release. If using the new unlimited configuration, update that regression test to use a fixed, finite evaluation horizon before interpreting it as a valid test of the latest version.

---

# 📈 Performance Analysis

The application performs neural inference, physical simulation, evolution, and visualization directly in the browser.

Training speed depends on CPU performance, population size, neural-network depth, the selected simulation multiplier, and rendering overhead.

The dashboard displays generation progress, best-ever score, current-generation score, survival percentage, and a learning curve based on completed generations.

---

# ⚠️ Limitations

## 1. Generalization

Learning occurs on a repeatable, seeded obstacle course. Generalization to unseen courses has not yet been established.

## 2. Evolutionary Training

Neuroevolution can require substantial evaluation time and is sensitive to initialization, mutation strength, and selection pressure.

## 3. Network Depth

More hidden layers do not automatically improve learning. Deeper networks may make parameter search more difficult.

## 4. Unlimited Evaluations

An agent that survives for a very long period can delay the next generation. A finite evaluation limit is preferable for controlled benchmarking.

## 5. Checkpoint Persistence

Champion export preserves the best genome and metadata, not the complete simulation state or population.

---

# 🔐 Engineering and Responsible AI Considerations

The project is an educational simulation and research prototype. It is not designed or validated as a real-world flight controller.

All training occurs locally in the browser. The simulation does not require user credentials, external AI API keys, or the transmission of observations to an external AI service.

Results should be reported together with the configuration, score limit, seed, and evaluation methodology.

---

# 🚀 Future Improvements

### 🔹 Model and Training Improvements

* Compare shallow MLPs against the ten-layer residual MLP.
* Explore NEAT-based topology evolution.
* Implement PPO and DQN baselines for controlled comparison.
* Investigate adaptive mutation schedules and alternative selection strategies.

### 🔹 Evaluation Improvements

* Evaluate multiple independent training seeds.
* Use separate unseen obstacle courses for test evaluation.
* Report mean, variance, survival statistics, and computational cost.
* Run fixed-horizon comparisons under identical conditions.

### 🔹 System Improvements

* Add full checkpoint persistence for the complete population.
* Introduce Web Workers for background training.
* Explore GPU-accelerated inference and simulation.
* Build experimental configuration and benchmark export tools.

These items are proposed future directions, not features of the current implementation.

---

# 🎓 Learning Outcomes

This project provides practical experience in:

### Artificial Intelligence and Machine Learning

* Neural-network architecture design and forward propagation.
* Fitness-based autonomous decision-making.
* Population-based optimization and neuroevolution.
* Evaluation of agent behavior.

### Software Engineering

* Browser-based simulation systems.
* Modular JavaScript architecture.
* Real-time Canvas visualization.
* UI state management, model serialization, and validation.
* Reproducible experiments and technical documentation.

---

# 🛠️ Troubleshooting

## The application does not open correctly

Run the project through `npm start` or a Python HTTP server rather than opening the HTML file directly.

## The import button does not respond

Verify that both the updated `index.html` and the updated `app.mjs` are installed, then refresh the page.

## A trained model cannot be imported

Make sure the JSON file was exported by a compatible version of the application and contains the correct 5-input, ten-hidden-layer, 8-neuron-per-layer, 1-output architecture.

## Training takes a long time

Lower the speed multiplier for smoother visualization, or use a finite score limit when evaluating generations.

---

# 👨‍💻 Author

**Sudeera Attanayake**

AI Engineer

[GitHub — sudeeraattanayake](https://github.com/sudeeraattanayake)

### Areas of Interest

* Artificial Intelligence
* Machine Learning
* Deep Learning
* Reinforcement Learning
* Autonomous Agents
* Neuroevolution
* Generative AI
* AI Research

---

# ⭐ Project Highlights

```text
┌───────────────────────────────────────────────┐
│             NEUROFLIGHT LAB                   │
├───────────────────────────────────────────────┤
│  Environment   → Autonomous Flight           │
│  Architecture  → Deep Residual MLP            │
│  Hidden Layers → 10                          │
│  Hidden Neurons→ 80                          │
│  Parameters    → 705                         │
│  Learning      → Genetic Neuroevolution      │
│  Population    → 48                          │
│  Best Observed → 2,339 Gates                  │
│  Visualization → Real-time Neural Graph      │
│  Runtime       → JavaScript / Browser         │
└───────────────────────────────────────────────┘
```

---

# 📌 Conclusion

NEUROFLIGHT LAB demonstrates an end-to-end autonomous learning system that combines a custom flight environment, a deep residual neural network, genetic optimization, and real-time visualization.

The experiment provides a foundation for deeper research into autonomous agents, evolutionary learning, neural-network architecture comparisons, and reproducible AI evaluation.

---

## ⭐ If you found this project useful

Give the repository a ⭐ on GitHub and explore the implementation.

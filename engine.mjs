export const CFG = {
  W: 960, H: 540, X: 160, R: 10,
  GRAV: .36, FLAP: -6.55, SPEED: 3.3,
  GAP: 158, WIDTH: 66, SPACING: 265,
  INPUT: 5, HIDDEN: 8, DEPTH: 10, OUT: 1,
  RESIDUAL: .85, MAX_SCORE: Infinity
};

const clamp = (v, l, h) => Math.max(l, Math.min(h, v));

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6D2B79F5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const labels = ['Altitude', 'Vertical speed', 'Gate distance', 'Gap offset', 'Gap bottom'];
export const architecture = [CFG.INPUT, ...Array(CFG.DEPTH).fill(CFG.HIDDEN), CFG.OUT];

export function makeGenome(random) {
  const n = scale => (random() * 2 - 1) * scale;

  return {
    weights: Array.from({ length: CFG.DEPTH }, (_, l) =>
      Array.from({ length: CFG.HIDDEN }, () =>
        Array.from({ length: l === 0 ? CFG.INPUT : CFG.HIDDEN }, () => n(l === 0 ? 1.1 : .20)))),
    biases: Array.from({ length: CFG.DEPTH }, (_, l) =>
      Array.from({ length: CFG.HIDDEN }, () => n(l === 0 ? .55 : .12))),
    outputWeights: Array.from({ length: CFG.HIDDEN }, () => n(1.0)),
    outputBias: n(.55)
  };
}

export function forward(g, x) {
  const hiddenLayers = [];
  let prev = x;

  for (let l = 0; l < CFG.DEPTH; l++) {
    const w = g.weights[l], b = g.biases[l], next = new Array(CFG.HIDDEN);

    for (let i = 0; i < CFG.HIDDEN; i++) {
      let z = b[i] + (l === 0 ? 0 : CFG.RESIDUAL * prev[i]);
      for (let j = 0; j < prev.length; j++) z += w[i][j] * prev[j];
      next[i] = Math.tanh(z);
    }

    hiddenLayers.push(next);
    prev = next;
  }

  let z = g.outputBias;
  for (let i = 0; i < prev.length; i++) z += g.outputWeights[i] * prev[i];

  return { inputs: x, hiddenLayers, output: 1 / (1 + Math.exp(-z)) };
}

export function mutate(g, p, random) {
  const jitter = (v, scale) =>
    random() < p ? clamp(v + (random() + random() + random() - 1.5) * scale, -7, 7) : v;

  return {
    weights: g.weights.map((layer, l) => layer.map(w => w.map(v => jitter(v, l === 0 ? .65 : .16)))),
    biases: g.biases.map((layer, l) => layer.map(v => jitter(v, l === 0 ? .45 : .105))),
    outputWeights: g.outputWeights.map(v => jitter(v, .65)),
    outputBias: jitter(g.outputBias, .4)
  };
}

export function cross(a, b, random) {
  const choose = (v, w) => random() < .5 ? v : w;
  const layers = Array.from({ length: CFG.DEPTH }, () => random() < .5 ? a : b);

  return {
    weights: layers.map((g, l) => g.weights[l]),
    biases: layers.map((g, l) => g.biases[l]),
    outputWeights: a.outputWeights.map((v, i) => choose(v, b.outputWeights[i])),
    outputBias: choose(a.outputBias, b.outputBias)
  };
}

export class Lab {
  constructor({ size = 48, mutation = .15, seed = 123 } = {}) {
    this.size = size;
    this.mutation = mutation;
    this.seed = seed;
    this.random = rng(seed);
    this.history = [];
    this.generation = 1;
    this.record = 0;
    this.bestFitness = 0;
    this.champion = null;

    this.start(Array.from({ length: size }, () => makeGenome(this.random)));
  }

  start(genomes) {
    this.course = rng(this.seed + 81);
    this.gates = [];
    this.ticks = 0;
    this.passed = 0;

    this.birds = genomes.map((g, id) => ({
      g, id, y: CFG.H * .5, vy: 0, alive: true,
      score: 0, fit: 0, steps: 0, cool: 0,
      signal: 0, last: null
    }));

    this.addGate(535);
    this.addGate(535 + CFG.SPACING);
    this.addGate(535 + CFG.SPACING * 2);
    this.leader = this.birds[0];
  }

  addGate(x) {
    const center = 122 + this.course() * (CFG.H - 244);
    this.gates.push({
      x, center,
      top: center - CFG.GAP / 2,
      bottom: center + CFG.GAP / 2,
      passed: false
    });
  }

  next() {
    return this.gates.find(g => g.x + CFG.WIDTH > CFG.X - CFG.R) || this.gates[0];
  }

  features(b, gate = this.next()) {
    return [
      clamp((b.y - CFG.H / 2) / (CFG.H / 2), -1, 1),
      clamp(b.vy / 10, -1, 1),
      clamp((gate.x - CFG.X) / CFG.SPACING, -1, 1),
      clamp((gate.center - b.y) / (CFG.H / 2), -1, 1),
      clamp((gate.bottom - b.y) / (CFG.H / 2), -1, 1)
    ];
  }

  step() {
    this.ticks++;

    for (const g of this.gates) {
      g.x -= CFG.SPEED;
      if (!g.passed && g.x + CFG.WIDTH < CFG.X - CFG.R) {
        g.passed = true;
        this.passed++;
        for (const b of this.birds) if (b.alive) b.score++;
      }
    }

    if (this.gates[0].x + CFG.WIDTH < -50) this.gates.shift();

    const last = this.gates.at(-1);
    if (last.x < CFG.W + 150 - CFG.SPACING) this.addGate(last.x + CFG.SPACING);

    const target = this.next();
    let alive = 0, leader = null;

    for (const b of this.birds) {
      if (!b.alive) continue;

      b.steps++;
      b.cool = Math.max(0, b.cool - 1);
      b.last = forward(b.g, this.features(b, target));
      b.signal = b.last.output;

      if (b.signal > .55 && b.cool === 0) {
        b.vy = CFG.FLAP;
        b.cool = 8;
      }

      b.vy = Math.min(b.vy + CFG.GRAV, 10);
      b.y += b.vy;

      const edge = b.y - CFG.R <= 0 || b.y + CFG.R >= CFG.H;

      const hit = this.gates.some(g =>
        CFG.X + CFG.R > g.x &&
        CFG.X - CFG.R < g.x + CFG.WIDTH &&
        (b.y - CFG.R < g.top || b.y + CFG.R > g.bottom)
      );

      b.fit = b.steps + b.score * 220 +
        (1 - Math.min(1, Math.abs(b.y - target.center) / 270)) * 12;

      if (edge || hit) {
        b.alive = false;
        continue;
      }

      alive++;

      if (!leader || b.score > leader.score ||
        (b.score === leader.score &&
          Math.abs(b.y - target.center) < Math.abs(leader.y - target.center))) {
        leader = b;
      }
    }

    this.leader = leader || this.birds.reduce((a, b) => a.fit > b.fit ? a : b);
    this.record = Math.max(this.record, this.leader.score);
    this.bestFitness = Math.max(this.bestFitness, this.leader.fit);

    // Maximum score limit: 1000 gates
    if (alive === 0 || this.passed >= CFG.MAX_SCORE) {
      this.evolve();
      return true;
    }

    return false;
  }

  evolve() {
    const sorted = [...this.birds].sort((a, b) => b.fit - a.fit);
    const best = sorted[0];

    this.record = Math.max(this.record, best.score);
    this.bestFitness = Math.max(this.bestFitness, best.fit);

    const avg = sorted.reduce((s, b) => s + b.score, 0) / sorted.length;

    this.history.push({
      gen: this.generation,
      best: best.score,
      avg,
      fitness: Math.round(best.fit)
    });

    if (!this.champion || best.fit > this.champion.fit) {
      this.champion = { g: best.g, fit: best.fit, score: best.score };
    }

    const pool = sorted.slice(0, Math.max(4, Math.floor(sorted.length * .38)));

    const pick = () => {
      const a = pool[Math.floor(this.random() * pool.length)];
      const b = pool[Math.floor(this.random() * pool.length)];
      return a.fit > b.fit ? a : b;
    };

    const genomes = [this.champion.g, ...sorted.slice(0, 3).map(b => b.g)];

    while (genomes.length < this.size) {
      if (this.random() < .035) {
        genomes.push(makeGenome(this.random));
        continue;
      }

      const a = pick(), b = pick();

      genomes.push(mutate(
        this.random() < .35 ? cross(a.g, b.g, this.random) : a.g,
        this.mutation,
        this.random
      ));
    }

    this.generation++;
    this.start(genomes.slice(0, this.size));
  }

  get alive() {
    return this.birds.reduce((n, b) => n + Number(b.alive), 0);
  }
}

import { Lab, CFG, labels, forward, architecture, mutate } from './engine.mjs';
const $ = id => document.getElementById(id);
let lab = new Lab(), speed = 8, paused = false, swarm = true, trail = [], trailGen = 0, trailId = -1, chartDirty = true, lastGen = 0, acc = 0, lastTime = 0, lastNet = -100;
const arena = $('arena').getContext('2d'), net = $('network').getContext('2d'), history = $('history').getContext('2d');
const mono = 'ui-monospace, SFMono-Regular, Consolas, monospace';
const clamp = (v, l, h) => Math.max(l, Math.min(h, v));
function line(c, x, y, x2, y2, stroke, width = 1) { c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.strokeStyle = stroke; c.lineWidth = width; c.stroke() }
function circle(c, x, y, r, fill, stroke, width = 1) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); if (fill) { c.fillStyle = fill; c.fill() } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke() } }
function text(c, s, x, y, color, size = 12, align = 'left', weight = 500) { c.font = weight + ' ' + size + 'px ' + mono; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y) }
function rrect(c, x, y, w, h, r, fill, stroke) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill() } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke() } }
function drawGate(c, g, isTarget) {
    const w = CFG.WIDTH;
    let gradient = c.createLinearGradient(g.x, 0, g.x + w, 0); gradient.addColorStop(0, '#142d42'); gradient.addColorStop(.45, '#214963'); gradient.addColorStop(1, '#0e2338');
    for (const [y, h, cap] of [[0, g.top, g.top - 13], [g.bottom, CFG.H - g.bottom, g.bottom]]) {
        c.fillStyle = gradient; c.fillRect(g.x, y, w, h);
        c.fillStyle = '#132436'; c.fillRect(g.x + 7, y, 3, h); c.fillStyle = '#234d62'; c.fillRect(g.x + w - 10, y, 3, h);
        c.strokeStyle = '#365f73'; c.strokeRect(g.x + .5, y + .5, w - 1, h - 1);
        c.fillStyle = '#08192b'; for (let yy = y + 26; yy < y + h - 14; yy += 29) { c.fillRect(g.x + 18, yy, w - 36, 4) }
        c.shadowBlur = 14; c.shadowColor = isTarget ? '#46dac6' : '#2e8fab'; c.fillStyle = isTarget ? '#46d8c2' : '#38778c'; c.fillRect(g.x - 4, cap, w + 8, 4); c.shadowBlur = 0;
        c.fillStyle = '#0c2434'; c.fillRect(g.x - 4, cap + 4, w + 8, 9); c.strokeStyle = '#416774'; c.strokeRect(g.x - 4, cap + 4, w + 8, 9);
    }
    if (isTarget) { c.setLineDash([6, 8]); line(c, g.x - 16, g.center, g.x + w + 24, g.center, '#4e9e9a', 1.2); c.setLineDash([]); circle(c, g.x + w / 2, g.center, 8, null, '#39cab895', 1.5); line(c, g.x + w / 2 - 13, g.center, g.x + w / 2 - 4, g.center, '#39cab8'); line(c, g.x + w / 2 + 4, g.center, g.x + w / 2 + 13, g.center, '#39cab8') }
}
function drawBird(c, b, lead) {
    const x = CFG.X, y = b.y, angle = clamp(b.vy * .065, -.45, .65); c.save(); c.translate(x, y); c.rotate(angle);
    if (lead) { c.shadowColor = '#d5f7bc'; c.shadowBlur = 18 }
    c.fillStyle = lead ? '#eff4b6' : '#4ed4c1'; c.globalAlpha = lead ? 1 : .38;
    c.beginPath(); c.moveTo(15, 0); c.lineTo(1, -8); c.lineTo(-14, -4); c.lineTo(-7, 1); c.lineTo(-14, 6); c.lineTo(1, 7); c.closePath(); c.fill();
    c.shadowBlur = 0; c.fillStyle = lead ? '#72f1cf' : '#45c8ba'; c.beginPath(); c.moveTo(-2, 1); c.lineTo(-11, 14); c.lineTo(6, 5); c.closePath(); c.fill();
    if (lead) { c.fillStyle = '#f9fff1'; c.beginPath(); c.moveTo(-2, -3); c.lineTo(11, 0); c.lineTo(1, 2); c.closePath(); c.fill(); circle(c, 5, -1, 1.8, '#0a1a1d'); c.globalAlpha = .6; line(c, -15, 0, -34, 0, '#63dec3', 2) }
    c.restore();
}
function drawArena() {
    const c = arena, { W, H } = CFG;
    let bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#081222'); bg.addColorStop(.65, '#0b1c2a'); bg.addColorStop(1, '#081522'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    const phase = (lab.ticks * CFG.SPEED * .4) % 48; c.lineWidth = 1;
    for (let x = -phase; x < W; x += 48)line(c, x, 0, x, H, '#162a3b70'); for (let y = 0; y < H; y += 48)line(c, 0, y, W, y, '#162a3b70');
    // Horizon and layered silhouettes, unique digital terrain.
    c.fillStyle = '#10273a'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 40) { const y = H - 22 - (Math.sin(x * .021 + lab.ticks * .005) + 1) * 22; c.lineTo(x, y) } c.lineTo(W, H); c.fill();
    for (let i = 0; i < 46; i++) { const x = ((i * 197 + 19) - lab.ticks * .19 % W + W) % W; const y = 29 + ((i * 73 + 17) % 435); circle(c, x, y, i % 7 === 0 ? 1.3 : .65, i % 7 === 0 ? '#64b4d35e' : '#54718b59') }
    line(c, 0, 1, W, 1, '#3f657a'); line(c, 0, H - 1, W, H - 1, '#3f657a');
    const gate = lab.next(); for (const g of lab.gates) drawGate(c, g, g === gate);
    const b = lab.leader; if (b && b.alive) {
        if (trailGen !== lab.generation || trailId !== b.id) { trail = []; trailGen = lab.generation; trailId = b.id }
        if (!paused) { trail.push({ y: b.y, t: lab.ticks }); if (trail.length > 33) trail.shift() }
        for (let i = 1; i < trail.length; i++) { const x1 = CFG.X - (lab.ticks - trail[i - 1].t) * CFG.SPEED * .64, x2 = CFG.X - (lab.ticks - trail[i].t) * CFG.SPEED * .64; if (x2 < 0) continue; line(c, x1, trail[i - 1].y, x2, trail[i].y, 'rgba(63,225,199,' + (i / trail.length * .55) + ')', 1.6) }
        c.setLineDash([4, 8]); line(c, CFG.X + 15, b.y, gate.x + CFG.WIDTH / 2, gate.center, '#73d9c541', 1.1); c.setLineDash([]);
        if (swarm) { for (const flyer of lab.birds) if (flyer.alive && flyer.id !== b.id) drawBird(c, flyer, false) }
        drawBird(c, b, true); circle(c, CFG.X, b.y, 22, null, '#b3edd76b', 1.2);
        rrect(c, CFG.X - 43, b.y > 60 ? b.y - 48 : b.y + 25, 86, 19, 4, '#0c2330dc', '#2b585b');
        text(c, 'AGENT ' + String(b.id + 1).padStart(2, '0'), CFG.X, b.y > 60 ? b.y - 38 : b.y + 35, '#c7e9d8', 10, 'center', 700);
    }
    // Scale marks indicate virtual altitude.
    for (let y = 96; y < H - 50; y += 96) { line(c, 0, y, 8, y, '#6a8aa0'); text(c, String(Math.round((H - y) / H * 100)), 13, y, '#41647c', 10) }
}
function drawNetwork() {
    const canvas = $('network'), c = net, b = lab.leader, W = 1240, H = 550;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    c.clearRect(0, 0, W, H); if (!b) return;
    const actual = b.last || forward(b.g, lab.features(b)), g = b.g;
    const values = [actual.inputs, ...actual.hiddenLayers, [actual.output]];
    // Every layer is arranged as a simple column of circular neurons.
    const startX = 66, endX = W - 66, center = H / 2 + 8, spacing = 61;
    const points = values.map((layer, l) => layer.map((_, i) => ({ x: startX + (endX - startX) * l / (values.length - 1), y: center + (i - (layer.length - 1) / 2) * spacing })));
    const backdrop = c.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * .61);
    backdrop.addColorStop(0, '#14283d'); backdrop.addColorStop(.58, '#0b1425'); backdrop.addColorStop(1, '#060b15');
    c.fillStyle = backdrop; c.fillRect(0, 0, W, H);
    // All 624 learned weights are drawn, with real weight sign and strength.
    function connection(p, q, v, activation, maxAlpha = .9) {
        const strength = Math.min(1, Math.abs(v) * 1.6), a = clamp(.24 + strength * .50 + Math.abs(activation) * .12, .24, maxAlpha);
        line(c, p.x, p.y, q.x, q.y, v >= 0 ? 'rgba(40,196,233,' + a + ')' : 'rgba(72,119,229,' + a + ')', 1.25 + strength * 1.35);
    }
    for (let l = 0; l < CFG.DEPTH; l++) {
        const src = values[l], dst = values[l + 1];
        for (let i = 0; i < src.length; i++)for (let j = 0; j < dst.length; j++)connection(points[l][i], points[l + 1][j], g.weights[l][j][i], src[i]);
        if (l > 0) {
            c.setLineDash([5, 6]);
            for (let i = 0; i < CFG.HIDDEN; i++) { const p = points[l][i], q = points[l + 1][i]; line(c, p.x + 15, p.y, q.x - 15, q.y, 'rgba(151,229,255,.55)', 1.25) }
            c.setLineDash([])
        }
    }
    const last = values.at(-2);
    for (let i = 0; i < last.length; i++)connection(points.at(-2)[i], points.at(-1)[0], g.outputWeights[i], last[i], .9);
    // Filled cyan and blue neurons change intensity with real activations.
    values.forEach((layer, l) => layer.forEach((v, i) => {
        const { x, y } = points[l][i], a = clamp(Math.abs(v), 0, 1), output = l === values.length - 1;
        const r = output ? 22 : 14.5 + 2 * a;
        c.save();
        c.shadowBlur = 8 + a * 17; c.shadowColor = v >= 0 ? '#29d9ed' : '#5475f7';
        circle(c, x, y, r, v >= 0 ? 'rgb(' + Math.round(34 + 40 * a) + ',' + Math.round(165 + 65 * a) + ',' + Math.round(206 + 40 * a) + ')' : 'rgb(' + Math.round(48 + 26 * a) + ',' + Math.round(112 + 32 * a) + ',' + Math.round(211 + 36 * a) + ')');
        c.shadowBlur = 0;
        if (output) circle(c, x, y, r + 5, null, 'rgba(93,220,239,.5)', 1.8);
        c.restore();
    }));
    // Small labels describe the topology, without enclosing nodes in cards.
    for (let l = 0; l < points.length; l++)text(c, l === 0 ? 'INPUT' : l === points.length - 1 ? 'OUT' : 'H' + l, points[l][0].x, 28, '#9bb2cb', 17, 'center', 700);
    text(c, 'FLAP', points.at(-1)[0].x, center + 54, '#8dcde8', 15, 'center', 700);
    $('decision').textContent = actual.output > .55 ? 'FLAP' : 'GLIDE'; $('decision').style.color = actual.output > .55 ? '#b8f5a2' : '#62e8d5'; $('activationValue').textContent = actual.output.toFixed(2); $('activationBar').style.width = (actual.output * 100) + '%';
}
function drawChart() {
    const c = history, W = 760, H = 210; c.clearRect(0, 0, W, H); const data = lab.history.slice(-40), left = 39, right = W - 15, top = 13, bottom = H - 26;
    let max = Math.max(5, ...data.map(d => d.best)); max = Math.ceil(max / 5) * 5; const px = i => left + (right - left) * (data.length <= 1 ? .5 : i / (data.length - 1)), py = v => bottom - (bottom - top) * v / max;
    for (let i = 0; i <= 4; i++) { const y = top + (bottom - top) * i / 4; line(c, left, y, right, y, '#233348'); text(c, Math.round(max * (1 - i / 4)), left - 9, y, '#8294ac', 11, 'right') }
    if (!data.length) { text(c, 'First generation running…', W / 2, H / 2, '#8097b0', 13, 'center'); return }
    if (data.length > 1) { c.beginPath(); c.moveTo(px(0), bottom); data.forEach((d, i) => c.lineTo(px(i), py(d.best))); c.lineTo(px(data.length - 1), bottom); c.closePath(); const grad = c.createLinearGradient(0, top, 0, bottom); grad.addColorStop(0, '#3cddbc28'); grad.addColorStop(1, '#3cddbc00'); c.fillStyle = grad; c.fill() }
    for (const [key, color] of [['avg', '#829bc7'], ['best', '#63e7c2']]) { c.beginPath(); data.forEach((d, i) => i ? c.lineTo(px(i), py(d[key])) : c.moveTo(px(i), py(d[key]))); c.strokeStyle = color; c.lineWidth = 2; c.stroke(); data.forEach((d, i) => { if (data.length < 19 || i === data.length - 1) circle(c, px(i), py(d[key]), 3, color) }) }
    let stride = Math.max(1, Math.ceil(data.length / 7)); data.forEach((d, i) => { if (i % stride === 0 || i === data.length - 1) text(c, 'G' + d.gen, px(i), bottom + 16, '#8294ac', 10, 'center') });
}
function sync() { let score = Math.max(...lab.birds.map(b => b.score)); $('gen').textContent = String(lab.generation).padStart(3, '0'); $('alive').innerHTML = lab.alive + ' <em>/ ' + lab.size + '</em>'; $('aliveBar').style.width = (100 * lab.alive / lab.size) + '%'; $('record').textContent = lab.record; $('score').textContent = score; $('gateHUD').textContent = String(score).padStart(2, '0'); $('export').disabled = !lab.champion; if (lab.generation !== lastGen) { chartDirty = true; lastGen = lab.generation } }
function frame(t) { const dt = lastTime ? Math.min(50, t - lastTime) : 16.7; lastTime = t; if (!paused) { acc += dt * speed / 16.6667; let steps = Math.min(100, Math.floor(acc)); acc -= steps; while (steps-- > 0) lab.step() } drawArena(); if (t - lastNet >= 50) { drawNetwork(); lastNet = t } sync(); if (chartDirty) { drawChart(); chartDirty = false } requestAnimationFrame(frame) }
function setPaused(value) { paused = value; acc = 0; $('pause').innerHTML = paused ? '<span>▶</span> Resume' : '<span>Ⅱ</span> Pause'; $('status').classList.toggle('paused', paused); $('statusText').textContent = paused ? 'Training paused' : 'Training live'; $('pausedOverlay').classList.toggle('hidden', !paused) }
$('pause').addEventListener('click', () => setPaused(!paused));
$('speeds').addEventListener('click', e => { const btn = e.target.closest('button[data-speed]'); if (!btn) return; speed = Number(btn.dataset.speed); $('simSpeed').textContent = speed + '×';[...$('speeds').children].forEach(b => b.classList.toggle('selected', b === btn)) });
$('evolve').addEventListener('click', () => { lab.evolve(); trail = []; chartDirty = true });
$('reset').addEventListener('click', () => { lab = new Lab({ mutation: Number($('mutation').value) / 100 }); acc = 0; trail = []; chartDirty = true; lastGen = 0; setPaused(false) });
$('swarm').addEventListener('change', e => { swarm = e.target.checked });
$('mutation').addEventListener('input', e => { lab.mutation = Number(e.target.value) / 100; $('mutationValue').textContent = e.target.value + '%' });
$('export').addEventListener('click', () => { if (!lab.champion) return; const data = { experiment: 'Neuroflight Lab', architecture, activation: 'tanh', outputActivation: 'sigmoid', residualFactor: CFG.RESIDUAL, generation: lab.generation, seed: lab.seed, fitness: lab.champion.fit, score: lab.champion.score, genome: lab.champion.g }; const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'neuroflight-champion.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000) });
$('importModel').addEventListener('click', () => $('modelFile').click());
$('modelFile').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
        const data = JSON.parse(await file.text()), g = data.genome;
        const validVector = (v, size) => Array.isArray(v) && v.length === size && v.every(Number.isFinite);
        const validGenome = g && Array.isArray(g.weights) && g.weights.length === CFG.DEPTH &&
            g.weights.every((layer, l) => Array.isArray(layer) && layer.length === CFG.HIDDEN &&
                layer.every(row => validVector(row, l === 0 ? CFG.INPUT : CFG.HIDDEN))) &&
            Array.isArray(g.biases) && g.biases.length === CFG.DEPTH &&
            g.biases.every(layer => validVector(layer, CFG.HIDDEN)) &&
            validVector(g.outputWeights, CFG.HIDDEN) && Number.isFinite(g.outputBias);

        if (!validGenome || JSON.stringify(data.architecture) !== JSON.stringify(architecture) ||
            data.residualFactor !== CFG.RESIDUAL || data.activation !== 'tanh' || data.outputActivation !== 'sigmoid' ||
            !Number.isSafeInteger(data.seed) || data.seed < 0 || data.seed > 4294967295 ||
            !Number.isSafeInteger(data.generation) || data.generation < 1 ||
            !Number.isSafeInteger(data.score) || data.score < 0 || !Number.isFinite(data.fitness) || data.fitness < 0) {
            throw new Error('Invalid or incompatible trained model');
        }

        const newLab = new Lab({ size: 48, mutation: Number($('mutation').value) / 100, seed: data.seed });
        newLab.generation = data.generation + 1; newLab.record = data.score; newLab.bestFitness = data.fitness;
        newLab.champion = { g, fit: data.fitness, score: data.score };
        const genomes = [g, ...Array.from({ length: newLab.size - 1 }, () => mutate(g, newLab.mutation, newLab.random))];
        newLab.start(genomes);

        lab = newLab; acc = 0; trail = []; trailGen = 0; trailId = -1; chartDirty = true; lastGen = 0; lastNet = -100;
        $('arenaSeed').textContent = 'SEED ' + lab.seed; setPaused(false);
        alert('Trained model loaded successfully!');
    } catch (error) {
        alert('Model import failed: ' + error.message);
    } finally { e.target.value = ''; }
});
document.addEventListener('keydown', e => { if (e.code === 'Space' && !['BUTTON', 'INPUT'].includes(document.activeElement.tagName)) { e.preventDefault(); setPaused(!paused) } });
requestAnimationFrame(frame);

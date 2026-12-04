"use strict";

const {
  scenes, ids, metrics, metricLabels, counterKeys, symbols, render, currentPhase, totalDuration, stepTime, runCounters,
} = window.ArchitectureTopologies;
const diagram = document.getElementById("diagram");
const phaseText = document.getElementById("phase");
const playback = document.getElementById("playback");
const note = document.getElementById("architecture-note");
const metricList = document.getElementById("metrics");
const symbolList = document.getElementById("symbols");
const selection = [...document.querySelectorAll("[data-mode]")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let mode = ids.includes(location.hash.slice(1)) ? location.hash.slice(1) : ids[0];
let elapsed = 0;
let playing = !reducedMotion.matches;
let previousFrame = null;
let frameRequest = 0;
let currentLabel = "";
let countElements = [];

function draw() {
  const width = Math.max(535, Math.round(diagram.clientWidth));
  diagram.innerHTML = render(mode, elapsed, { width, tabs: false });
  const scene = scenes[mode];
  const phase = currentPhase(scene, elapsed);
  const { totals, recent } = runCounters(scene, phase);
  countElements.forEach((element, index) => {
    const key = counterKeys[index];
    const value = String(totals[key]);
    if (element.textContent !== value) element.textContent = value;
    const updated = String(Boolean(recent[key]));
    if (element.dataset.updated !== updated) element.dataset.updated = updated;
  });
  const label = "Step " + (phase.index + 1) + " of " + scene.phases.length + " · " + phase.label;
  if (label === currentLabel) return;
  currentLabel = label;
  phaseText.textContent = label;
}

function tick(time) {
  if (!playing) return;
  if (previousFrame === null) previousFrame = time;
  if (time - previousFrame >= 32) {
    const interval = Math.min((time - previousFrame) / 1000, 0.1);
    elapsed = (elapsed + interval) % totalDuration(scenes[mode]);
    previousFrame = time;
    draw();
  }
  frameRequest = requestAnimationFrame(tick);
}

function setPlayback(next) {
  cancelAnimationFrame(frameRequest);
  playing = next;
  playback.textContent = next ? "Pause" : "Play";
  previousFrame = null;
  if (next) frameRequest = requestAnimationFrame(tick);
}

function descriptionTerm(term, description) {
  const entry = document.createElement("div");
  const title = document.createElement("dt");
  title.textContent = term;
  const details = document.createElement("dd");
  details.append(description);
  entry.append(title, details);
  return entry;
}

function updateMetrics() {
  const data = metrics[mode];
  countElements = [];
  const items = data.values.map(([value, detail], index) => {
    const count = document.createElement("span");
    count.className = "metric-count";
    countElements.push(count);
    const formula = document.createElement("span");
    formula.className = "metric-formula";
    formula.textContent = value;
    const caption = document.createElement("span");
    caption.className = "metric-detail";
    caption.textContent = index === 3 ? "Retained entries" : detail;
    const description = document.createDocumentFragment();
    description.append(count, caption, formula);
    return descriptionTerm(metricLabels[index], description);
  });
  metricList.replaceChildren(...items);
  symbolList.replaceChildren(...data.symbols.map(key => descriptionTerm(key, symbols[key])));
}

function selectMode(next) {
  mode = next;
  elapsed = 0;
  previousFrame = null;
  selection.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.mode === mode)));
  note.href = "../../thinking/architectures/" + mode + ".md";
  note.textContent = "Read the " + scenes[mode].title.toLowerCase() + " note";
  updateMetrics();
  draw();
}

selection.forEach(button => button.addEventListener("click", () => {
  selectMode(button.dataset.mode);
  history.replaceState(null, "", "#" + mode);
}));
playback.addEventListener("click", () => setPlayback(!playing));
document.getElementById("step").addEventListener("click", () => {
  const scene = scenes[mode];
  const next = (currentPhase(scene, elapsed).index + 1) % scene.phases.length;
  setPlayback(false);
  elapsed = stepTime(scene, next);
  draw();
});
window.addEventListener("hashchange", () => {
  const next = location.hash.slice(1);
  if (ids.includes(next)) selectMode(next);
});
reducedMotion.addEventListener("change", event => {
  if (event.matches) setPlayback(false);
});
new ResizeObserver(draw).observe(diagram);
selectMode(mode);
setPlayback(playing);

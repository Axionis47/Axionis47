"use strict";

const traces = {
  coordination: {
    title: "Inside one coordinator round",
    summary: "Worker A needs two iterations. Worker B returns while A is still working.",
    captions: ["Assign both workers", "Both workers choose an action", "Both workers execute", "Both workers record an observation", "Worker B returns first", "Worker A executes its second action", "Worker A records its second observation", "Worker A returns its findings", "The coordinator reviews both results"],
    lanes: ["Worker A", "Worker B", "Coordinator"],
    tones: ["worker", "worker", "coord"],
    counters: [
      ["n", "Workers n", "neutral", 2],
      ["a", "A iterations", "worker", 0],
      ["b", "B iterations", "worker", 0],
      ["r", "Coordinator rounds r", "coord", 0],
    ],
    steps: [
      [null, null, ["Assign both workers"]],
      [["Choose action A₁"], ["Choose action B₁"], null],
      [["Execute A₁"], ["Execute B₁"], null],
      [["Record observation A₁", "a"], ["Record observation B₁", "b"], null],
      [["Use A₁ to choose A₂"], ["Return B findings"], null],
      [["Execute A₂"], null, null],
      [["Record observation A₂", "a"], null, null],
      [["Return A findings"], null, null],
      [null, null, ["Review both results", "r"]],
    ],
    workerIterations: [[[2, 3, 4], [5, 6, 7]], [[2, 3, 4]]],
    handoffs: { 1: ["right", "right"], 5: [null, "left"], 8: ["left", null] },
    note: "Worker A records two observations before returning. Worker B returns at step 5. Review waits for both findings.",
  },
  debate: {
    title: "Inside one peer debate round",
    summary: "Both peers propose, exchange evidence, and check agreement against the same rule.",
    captions: ["Peers form proposals", "Peers exchange evidence", "Peers reconcile their results", "The protocol records the result"],
    lanes: ["Peer A", "Peer B", "Shared protocol"],
    tones: ["debate", "debate", "debate"],
    counters: [
      ["n", "Peers n", "neutral", 2],
      ["d", "Debate rounds d", "debate", 0],
    ],
    steps: [
      [["Form proposal A"], ["Form proposal B"], null],
      [["Send A to peer B"], ["Send B to peer A"], null],
      [["Reconcile using B"], ["Reconcile using A"], null],
      [null, null, ["Record agreed result", "d"]],
    ],
    handoffs: { 2: ["both"] },
    note: "The round advances after both peers reconcile and the protocol records their result.",
  },
};

const params = new URLSearchParams(location.search);
const byId = id => document.getElementById(id);
const sceneControl = byId("scene");
const themeControl = byId("theme");
const play = byId("play");
let scene = params.get("scene") === "debate" ? "debate" : "coordination";
let step = traces[scene].steps.length;
let timer;
let animationFrame;
let particles = [];
let motionProgress = 1;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

sceneControl.value = scene;
themeControl.value = ["light", "dark"].includes(params.get("theme")) ? params.get("theme") : "system";
document.documentElement.dataset.theme = themeControl.value;
if (params.has("preview")) document.documentElement.dataset.preview = "true";

function node(tag, text) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  return element;
}

const svgNamespace = "http://www.w3.org/2000/svg";

function svgNode(tag, attributes = {}) {
  const element = document.createElementNS(svgNamespace, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

function tokenPosition(fraction) {
  motionProgress = fraction;
  for (const { particle, path, reverse } of particles) {
    const length = path.getTotalLength();
    const travel = Math.min(0.92, Math.max(0.08, reverse ? 1 - fraction : fraction));
    const point = path.getPointAtLength(length * travel);
    particle.setAttribute("cx", point.x);
    particle.setAttribute("cy", point.y);
  }
}

function drawHandoffs() {
  const graph = byId("actors");
  const origin = graph.getBoundingClientRect();
  const layer = svgNode("svg", { class: "paths", viewBox: `0 0 ${origin.width} ${origin.height}`, "aria-hidden": "true" });
  graph.querySelector(".paths")?.remove();
  const directions = traces[scene].handoffs[step] || [];
  const routes = scene === "coordination" ? [[2, 0], [2, 1]] : [[0, 1]];
  particles = [];

  routes.forEach(([from, to], index) => {
    const start = graph.querySelector(`[data-lane="${from}"] .disc`).getBoundingClientRect();
    const end = graph.querySelector(`[data-lane="${to}"] .disc`).getBoundingClientRect();
    const x1 = start.right - origin.left + 3;
    const x2 = end.left - origin.left - 3;
    const y1 = (start.top + start.bottom) / 2 - origin.top;
    const y2 = (end.top + end.bottom) / 2 - origin.top;
    const middle = (x1 + x2) / 2;
    const direction = directions[index];
    const group = svgNode("g", { class: "handoff", "data-port": index === 0 ? "a" : "b",
      "data-active": Boolean(direction), "data-tone": scene === "coordination" ? "coord" : "debate" });
    const route = y1 === y2 ? `M ${x1} ${y1} H ${x2}` : `M ${x1} ${y1} H ${middle} V ${y2} H ${x2}`;
    const path = svgNode("path", { d: route });
    group.append(path);
    for (const reverse of [false, true]) {
      if (direction !== "both" && direction !== (reverse ? "left" : "right")) continue;
      const [x, y, tail] = reverse ? [x1, y1, x1 + 7] : [x2, y2, x2 - 7];
      group.append(svgNode("path", { d: `M ${tail} ${y - 4} L ${x} ${y} L ${tail} ${y + 4}` }));
      const particle = svgNode("circle", { r: 4 });
      group.append(particle);
      particles.push({ particle, path, reverse });
    }
    layer.append(group);
  });

  graph.append(layer);
  tokenPosition(motionProgress);
}

function animateHandoffs() {
  cancelAnimationFrame(animationFrame);
  if (!particles.length || reducedMotion.matches) return;
  let start;
  function frame(now) {
    start ??= now;
    tokenPosition(Math.min(1, (now - start) / 520));
    if (motionProgress < 1) animationFrame = requestAnimationFrame(frame);
  }
  animationFrame = requestAnimationFrame(frame);
}

function render(progress = 1) {
  motionProgress = progress;
  const trace = traces[scene];
  const values = new Map(trace.counters.map(([key, , , initial]) => [key, initial]));
  const active = new Set();
  const latest = new Map();
  const eventsNow = trace.steps[step - 1] || [];
  trace.steps.slice(0, step).forEach((events, index) => {
    events.forEach((event, lane) => {
      if (!event) return;
      const [, tick] = event;
      latest.set(lane, event[0]);
      if (!tick) return;
      values.set(tick, values.get(tick) + 1);
      if (index + 1 === step) active.add(tick);
    });
  });

  byId("title").textContent = trace.captions[step - 1] || trace.title;
  byId("summary").textContent = trace.summary;
  byId("note").textContent = scene === "coordination"
    ? "Each recorded observation advances the worker’s k. Review advances r."
    : "Recording the reconciled result advances d.";
  const graph = byId("actors");
  graph.dataset.layout = scene;

  function actor(lane) {
    const card = node("div");
    card.className = "actor";
    card.dataset.tone = trace.tones[lane];
    card.dataset.lane = lane;
    card.dataset.active = Boolean(eventsNow[lane]);
    let event = latest.get(lane) || "Ready";
    if (scene === "coordination" && lane === 2 && step >= 2 && step <= 8) {
      event = step < 5 ? "Waiting for both workers" : step < 8 ? "Waiting for Worker A" : "Both findings received";
    }
    const key = scene === "coordination" ? ["a", "b", "r"][lane] : lane === 2 ? "d" : null;
    const symbol = key === "a" || key === "b" ? "k" : key;
    const disc = node("div", key ? `${symbol} = ${values.get(key)}` : trace.lanes[lane].slice(-1));
    disc.className = "disc";
    disc.dataset.tick = active.has(key) && !params.has("still");
    const detail = node("div");
    detail.className = "actor-body";
    detail.append(node("strong", trace.lanes[lane]), node("span", event));
    card.append(disc, detail);
    const stages = scene === "coordination"
      ? trace.workerIterations?.[lane]?.map((positions, index) => ({
        title: `Iteration ${index + 1}`,
        positions,
        labels: ["Choose", "Execute", "Observe"],
      }))
      : lane === 2
        ? [{ title: "", positions: [4], labels: ["Record"] }]
        : [{ title: "", positions: [1, 2, 3], labels: ["Propose", "Exchange", "Reconcile"] }];
    if (!stages) return card;
    const groups = node("div");
    groups.className = "worker-steps";
    stages.forEach(({ title, positions, labels }) => {
      const group = node("div");
      group.className = "iteration";
      const controls = node("div");
      positions.forEach((position, action) => {
        const label = labels[action];
        const button = node("button", label);
        button.type = "button";
        button.dataset.done = step >= position;
        button.dataset.position = position;
        button.setAttribute("aria-label", [trace.lanes[lane], title, label].filter(Boolean).join(", "));
        if (step === position && eventsNow[lane]) button.setAttribute("aria-current", "step");
        button.addEventListener("click", () => {
          showAt(scene, position);
          graph.querySelector(`[data-lane="${lane}"] [data-position="${position}"]`).focus();
        });
        controls.append(button);
      });
      if (title) group.append(node("small", title));
      group.append(controls);
      groups.append(group);
    });
    detail.append(groups);
    return card;
  }

  graph.replaceChildren(...(scene === "coordination" ? [2, 0, 1] : [0, 1, 2]).map(actor));
  const kind = scene === "coordination" ? "Coordinator round" : "Peer debate";
  const position = step ? `Step ${step} of ${trace.steps.length}` : "Ready to start";
  byId("step-label").textContent = `${position} · ${kind} · n = ${values.get("n")}`;
  drawHandoffs();
  byId("counters").replaceChildren(...trace.counters.map(([key, label, tone]) => {
    const counter = node("div");
    counter.className = "counter";
    counter.dataset.tone = tone;
    counter.dataset.tick = active.has(key) && !params.has("still");
    counter.dataset.counter = key;
    counter.append(node("dt", label), node("dd", String(values.get(key))));
    return counter;
  }));
  byId("back").disabled = step === 0;
  byId("next").disabled = step === trace.steps.length;
  play.textContent = timer !== undefined ? "Pause" : step === trace.steps.length ? "Replay" : "Play";
}

function pause() {
  cancelAnimationFrame(animationFrame);
  window.clearInterval(timer);
  timer = undefined;
}

function showAt(name, index, progress = 1) {
  pause();
  scene = name;
  sceneControl.value = name;
  step = Math.max(0, Math.min(index, traces[name].steps.length));
  render(progress);
}

sceneControl.addEventListener("change", () => showAt(sceneControl.value, traces[sceneControl.value].steps.length));
themeControl.addEventListener("change", () => { document.documentElement.dataset.theme = themeControl.value; });
byId("back").addEventListener("click", () => showAt(scene, step - 1));
byId("next").addEventListener("click", () => showAt(scene, step + 1));
play.addEventListener("click", () => {
  if (timer !== undefined) {
    pause();
  } else {
    if (step === traces[scene].steps.length) step = 0;
    timer = setInterval(() => {
      step++;
      if (step === traces[scene].steps.length) pause();
      render(reducedMotion.matches ? 1 : 0);
      animateHandoffs();
    }, 900);
  }
  render();
});
window.architectureRounds = Object.freeze({
  showAt,
  length: name => traces[name].steps.length,
  hasHandoff: (name, position) => Boolean(traces[name].handoffs[position]),
});
render();
new ResizeObserver(drawHandoffs).observe(byId("actors"));

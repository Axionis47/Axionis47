"use strict";

const traces = {
  coordination: {
    title: "Inside one coordinator round",
    summary: "Worker A needs two iterations. Worker B returns while A is still working.",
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
    handoffs: { 2: ["both", null] },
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

sceneControl.value = scene;
themeControl.value = ["light", "dark"].includes(params.get("theme")) ? params.get("theme") : "system";
document.documentElement.dataset.theme = themeControl.value;
if (params.has("preview")) document.documentElement.dataset.preview = "true";

function node(tag, text) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  return element;
}

function handoff(direction, tone) {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("class", "handoff");
  svg.setAttribute("viewBox", "0 0 40 16");
  svg.setAttribute("aria-hidden", "true");
  svg.dataset.active = Boolean(direction);
  svg.dataset.tone = tone;
  const arrow = document.createElementNS(namespace, "path");
  const left = direction === "left" || direction === "both" ? " M 8 4 L 3 8 L 8 12" : "";
  const right = direction === "right" || direction === "both" ? " M 32 4 L 37 8 L 32 12" : "";
  arrow.setAttribute("d", "M 3 8 H 37" + left + right);
  svg.append(arrow);
  return svg;
}

function render() {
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

  byId("title").textContent = trace.title;
  byId("summary").textContent = trace.summary;
  byId("note").textContent = trace.note;
  const graph = byId("actors");
  const directions = trace.handoffs[step] || [];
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
    card.append(node("strong", trace.lanes[lane]), node("span", event));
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
    card.append(groups);
    return card;
  }

  if (scene === "coordination") {
    const toA = handoff(directions[0], "coord");
    const toB = handoff(directions[1], "coord");
    toA.dataset.port = "a";
    toB.dataset.port = "b";
    graph.replaceChildren(actor(2), toA, actor(0), toB, actor(1));
  } else {
    graph.replaceChildren(actor(0), handoff(directions[0], "debate"), actor(1), handoff(directions[1], "debate"), actor(2));
  }
  byId("step-label").textContent = step ? `Step ${step} of ${trace.steps.length}` : "Ready to start";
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
  window.clearInterval(timer);
  timer = undefined;
}

function showAt(name, index) {
  pause();
  scene = name;
  sceneControl.value = name;
  step = Math.max(0, Math.min(index, traces[name].steps.length));
  render();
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
      render();
    }, 760);
  }
  render();
});
window.architectureRounds = Object.freeze({ showAt, length: name => traces[name].steps.length });
render();

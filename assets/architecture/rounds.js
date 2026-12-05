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
    order: [0, 2, 1],
    actions: ["Assign", "Choose A₁", "Execute A₁", "Observe A₁", "Choose A₂", "Execute A₂", "Observe A₂", "Return", "Review"],
    handoffs: { 1: ["left", "right"], 5: [null, "left"], 8: ["right", null] },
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
    order: [0, 1, 2],
    actions: ["Propose", "Exchange", "Reconcile", "Record"],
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
  const graph = document.createDocumentFragment();
  const directions = trace.handoffs[step] || [];
  trace.order.forEach((lane, index) => {
    if (index) graph.append(handoff(directions[index - 1], scene === "coordination" ? "coord" : "debate"));
    const card = node("div");
    card.className = "actor";
    card.dataset.tone = trace.tones[lane];
    card.dataset.active = Boolean(eventsNow[lane]);
    const waiting = scene === "coordination" && lane === 2 && step > 1 && step < 9;
    card.append(node("strong", trace.lanes[lane]), node("span", waiting ? "Waiting for findings" : latest.get(lane) || "Ready"));
    graph.append(card);
  });
  byId("actors").replaceChildren(graph);
  byId("step-label").textContent = step ? `Step ${step} of ${trace.steps.length}` : "Ready to start";
  const sequence = byId("sequence");
  sequence.style.setProperty("--steps", trace.steps.length);
  sequence.replaceChildren(...trace.actions.map((label, index) => {
    const item = node("li");
    const button = node("button", label);
    button.type = "button";
    button.dataset.tone = scene === "debate" ? "debate" : [0, 8].includes(index) ? "coord" : "worker";
    button.dataset.done = step > index;
    button.dataset.current = step === index + 1;
    if (step === index + 1) button.setAttribute("aria-current", "step");
    button.addEventListener("click", () => {
      showAt(scene, index + 1);
      sequence.children[index].firstElementChild.focus();
    });
    item.append(button);
    return item;
  }));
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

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
    note: "Same row means parallel work is possible. A completes two iterations across six dependent steps before returning.",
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

function render() {
  const trace = traces[scene];
  const values = new Map(trace.counters.map(([key, , , initial]) => [key, initial]));
  const active = new Set();
  const body = trace.steps.map((events, index) => {
    const row = node("tr");
    const current = index + 1 === step;
    row.dataset.current = current && !params.has("still");
    const number = node("th", String(index + 1).padStart(2, "0"));
    number.scope = "row";
    row.append(number);
    events.forEach((event, lane) => {
      const cell = node("td");
      if (event) {
        const [label, tick] = event;
        cell.textContent = label;
        cell.dataset.tone = trace.tones[lane];
        if (index >= step) cell.className = "future";
        if (tick && index < step) {
          const count = values.get(tick) + 1;
          values.set(tick, count);
          const change = node("span", ` · ${tick === "a" || tick === "b" ? "k" : tick} = ${count}`);
          change.className = "tick";
          change.dataset.tone = trace.tones[lane];
          cell.append(change);
          if (current) active.add(tick);
        }
      }
      row.append(cell);
    });
    return row;
  });

  byId("title").textContent = trace.title;
  byId("summary").textContent = trace.summary;
  byId("note").textContent = trace.note;
  const heading = node("tr");
  for (const name of ["Step", ...trace.lanes]) {
    const label = node("th", name);
    label.scope = "col";
    heading.append(label);
  }
  byId("lanes").replaceChildren(heading);
  byId("steps").replaceChildren(...body);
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

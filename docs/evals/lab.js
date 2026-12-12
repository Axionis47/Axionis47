"use strict";
const $ = (id) => document.getElementById(id);
const groups = [
  "Success criteria",
  "Failure analysis",
  "Repeatable tests",
  "Components",
  "Judge quality",
  "In production",
  "Release decisions",
];
const anchors = [
  "evaluation-units",
  "find-failures",
  "build-a-repeatable-test",
  "locate-the-fault",
  "check-the-judge",
  "follow-the-service",
  "regression-and-rollout",
];
const note = $("read").href,
  repo =
    "https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/";
let active,
  focusMetric = 0,
  state = [],
  opened;
const num = (x) => String(x).padStart(2, "0");
const defaults = (e) => e.controls.map((c) => c[1]);
function values(e, s) {
  return e.compute(...s);
}
for (const e of labs) {
  e.names = values(e, defaults(e))[1].map((m) => m[0]);
  if (e.id === "traffic")
    e.names.push("Escalation precision", "Escalation recall");
}
function showNav() {
  const scroll = $("chapters").scrollTop;
  $("chapters").innerHTML =
    '<div class="cap">Field guide</div>' +
    groups
      .map(
        (title, i) =>
          `<div class="chap ${i === active.group ? "active" : ""}"><button aria-expanded="${i === opened}" data-group="${i}"><span class="num">${num(i + 1)}</span>${title}</button>${
            i === opened
              ? labs
                  .filter((e) => e.group === i)
                  .map(
                    (e) =>
                      `<a href="#${e.id}" ${e === active ? 'aria-current="page"' : ""}>${e.title}</a>`,
                  )
                  .join("")
              : ""
          }</div>`,
      )
      .join("");
  $("chapters").scrollTop = scroll;
}
$("chapters").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) {
    opened = opened === +b.dataset.group ? -1 : +b.dataset.group;
    showNav();
    $("chapters")
      .querySelector('[data-group="' + b.dataset.group + '"]')
      .focus();
  }
  if (e.target.closest("a")) {
    closeMenu();
    if (e.target.closest("a").hash == location.hash) window.scrollTo(0, 0);
  }
};
function controls() {
  $("inputs").innerHTML = active.controls
    .map(
      ([label, v, opts, max, unit = "", step = 1], i) =>
        `<div class="control">${
          Array.isArray(opts)
            ? `<div class="optlabel" id="c${i}">${label}</div><div role="group" class="choices" aria-labelledby="c${i}">${opts.map((o, x) => `<button data-index="${i}" data-x="${x}" aria-pressed="${state[i] === x}">${o}</button>`).join("")}</div>`
            : `<label for="c${i}">${label}<output id="o${i}">${state[i]}${unit}</output></label><input id="c${i}" type="range" data-index="${i}" min="${opts}" max="${max}" step="${step}" value="${state[i]}">`
        }</div>`,
    )
    .join("");
}
function paint() {
  const [diagram, metrics, why] = values(active, state);
  const recordedChoice = { tools: [0], diagnosis: [0], traffic: [0, 1] };
  const mod =
    state.some(
      (x, i) =>
        x !== active.controls[i][1] && !recordedChoice[active.id]?.includes(i),
    ) && active.kind !== "Illustration";
  $("badge").innerHTML =
    `<span class="tag ${mod ? "edited" : ""}">${mod ? "Hypothetical · " : ""}${active.kind}</span>`;
  $("diagram").innerHTML = diagram;
  if (focusMetric >= metrics.length) focusMetric = 0;
  $("metrics").innerHTML = metrics
    .map(
      ([title, score, ratio, reason, color], i) =>
        `<button class="metric" aria-pressed="${i === focusMetric}" data-m="${i}"><span>${title}</span><strong class="${color || ""}">${score}</strong><small>${ratio}</small></button>`,
    )
    .join("");
  const selected = metrics[focusMetric];
  const before = values(active, defaults(active))[1].find(
    (m) => m[0] === selected[0],
  );
  const comparison =
    before &&
    before[1] !== selected[1] &&
    active.id !== "traffic" &&
    active.id !== "diagnosis" &&
    active.id !== "tools"
      ? '<div class="change">Baseline &nbsp;' +
        before[1] +
        " &nbsp; → &nbsp; " +
        selected[1] +
        "</div>"
      : "";
  $("reason").innerHTML =
    `${comparison}<b>${selected[0]}.</b> ${selected[3]}<div class="math">${why}</div>`;
}
$("inputs").oninput = (e) => {
  const t = e.target;
  if (t.type !== "range") return;
  const i = +t.dataset.index;
  state[i] = +t.value;
  $("o" + i).textContent = t.value + (active.controls[i][4] || "");
  paint();
};
$("inputs").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const i = +b.dataset.index;
  state[i] = +b.dataset.x;
  for (const child of b.parentElement.children)
    child.setAttribute("aria-pressed", child === b);
  paint();
};
$("metrics").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  focusMetric = +b.dataset.m;
  history.replaceState(
    null,
    "",
    "#" + active.id + (focusMetric ? "/" + focusMetric : ""),
  );
  paint();
  $("metrics").children[focusMetric].focus({ preventScroll: true });
};
$("reset").onclick = () => {
  state = defaults(active);
  controls();
  paint();
};
function route() {
  const [id, metric] = location.hash.slice(1).split("/");
  if (id === "main" && active) {
    $("main").focus();
    return;
  }
  const next = labs.find((e) => e.id === id) || labs[0];
  if (next !== active) {
    state = defaults(next);
    active = next;
  }
  focusMetric = /^\d+$/.test(metric) ? Number(metric) : 0;
  opened = active.group;
  document.title = active.title + " · Evals lab";
  $("read").href = note + "#" + anchors[opened];
  $("crumb").textContent = "Evals lab   /   " + groups[opened];
  $("intro").innerHTML =
    `<div class="eyebrow">${num(opened + 1)} &nbsp; / &nbsp; ${groups[opened]}</div><h1>${active.question}</h1><p>${active.sub}</p>`;
  $("more").innerHTML =
    `<details><summary>How to read this experiment</summary><p>${active.detail}</p><p>Choose a metric to see its meaning. Changing a control keeps the other inputs fixed. Reset restores this example. Calculations run in your browser. There are no live model calls.</p></details><a href="${$("read").href}">Read the full explanation ↗</a> &nbsp; · &nbsp; <a href="${repo + active.src}">Course source ↗</a>`;
  let i = labs.indexOf(active);
  if (active.id === "traffic" && metric && Number(metric) >= 2) {
    state[0] = 2;
  }
  const link = (e, t) =>
    e ? `<a href="#${e.id}"><small>${t}</small>${e.title}</a>` : "";
  $("prev").innerHTML = link(labs[i - 1], "← Previous");
  $("next").innerHTML = link(
    labs[i + 1] || labs[0],
    labs[i + 1] ? "Next →" : "Back to the start ↑",
  );
  showNav();
  controls();
  paint();
  window.scrollTo(0, 0);
  $("chapters")
    .querySelector("[aria-current]")
    ?.scrollIntoView({ block: "nearest" });
}
function closeMenu() {
  $("sidebar").classList.remove("open");
  $("shade").hidden = true;
  $("menu").setAttribute("aria-expanded", "false");
  $("page").inert = false;
}
$("menu").onclick = () => {
  $("sidebar").classList.add("open");
  $("shade").hidden = false;
  $("menu").setAttribute("aria-expanded", "true");
  $("page").inert = true;
  $("close").focus();
};
$("close").onclick = $("shade").onclick = () => {
  closeMenu();
  $("menu").focus();
};
matchMedia("(max-width:850px)").onchange = closeMenu;
function search() {
  const q = $("query").value.toLowerCase().trim();
  $("results").innerHTML =
    labs
      .map((e) => {
        const basic = [e.title, e.question, e.sub, e.kind, groups[e.group]]
          .join(" ")
          .toLowerCase()
          .includes(q);
        const hit = e.names.findIndex((n) => n.toLowerCase().includes(q));
        if (!basic && hit < 0 && !e.detail.toLowerCase().includes(q)) return "";
        return `<a href="#${e.id}${q && hit > 0 ? "/" + hit : ""}">${e.title}<small>${e.names.join(" · ")}</small></a>`;
      })
      .join("") || "<p>No results. Try “recall” or “judge”.</p>";
}
$("find").onclick = () => {
  closeMenu();
  $("query").value = "";
  search();
  $("search").showModal();
  $("query").focus();
};
$("query").oninput = search;
$("results").onclick = (e) => {
  if (e.target.closest("a")) $("search").close();
};
$("query").onkeydown = (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    $("results").querySelector("a")?.click();
  }
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("shade").hidden) closeMenu();
  if (
    (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key === "k")) &&
    !$("search").open
  ) {
    e.preventDefault();
    $("find").click();
  }
});
let mode = 0;
function theme() {
  document.documentElement.dataset.theme = ["auto", "light", "dark"][mode];
  $("theme").textContent = ["◐ Auto", "☼ Light", "☾ Dark"][mode];
  $("theme").setAttribute(
    "aria-label",
    "Theme " + $("theme").textContent.slice(2) + ". Change theme",
  );
}
$("theme").onclick = () => {
  mode = (mode + 1) % 3;
  theme();
};
theme();
addEventListener("hashchange", route);
route();

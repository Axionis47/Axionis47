/* The scene definitions drive the browser explorer and the exported GIFs. */
(function attachTopologies(root) {
  const node = (label, x, y, role = "agent", width = 116) => ({ label, x, y, role, width });
  const edge = (from, to, points, type = "flow") => ({ from, to, points, type });
  const phase = (label, paths, duration = 1.04, events = [], nodes = []) => ({ label, paths, duration, events, nodes });
  const at = (progress, changes) => ({ progress, changes });

  function coordinatorRound(round, withPeerExchange) {
    return [
      phase(`Assign round ${round}`, ["assignA", "assignB"], 1.20, [
        at(.07, { calls: 1 }),
        at(.32, { calls: 1, history: 1 }),
        at(.62, { calls: 1 }),
      ]),
      ...(withPeerExchange ? [phase("Share evidence directly", ["peer"], 1.34, [
        at(.76, { calls: 1, exchanges: 1, history: 1 }),
      ])] : []),
      phase(`Return round ${round} findings`, ["findA", "findB"], 1.28, [
        at(.67, { exchanges: 1, history: 1 }),
        at(.80, { exchanges: 1, history: 1, depth: 1 }),
      ]),
    ];
  }

  function debateRound(round) {
    return phase(`Debate round ${round}`, ["ab", "bc", "ca"], 1.76, [
      at(.08, { calls: 1 }),
      at(.23, { calls: 1 }),
      at(.37, { calls: 1 }),
      at(.64, { exchanges: 1, history: 2 }),
      at(.75, { exchanges: 1, history: 2 }),
      at(.86, { exchanges: 1, history: 2, depth: 1 }),
    ]);
  }

  function coordinated(hybrid) {
    const edges = {
      request: edge("input", "control", [[133, 187], [268, 187]]),
      assignA: edge("control", "a", [[408, 176], [480, 176], [480, 129], [561, 129]]),
      assignB: edge("control", "b", [[408, 198], [480, 198], [480, 245], [561, 245]]),
      findA: edge("a", "control", [[561, 151], [506, 151], [506, 184], [408, 184]], "return"),
      findB: edge("b", "control", [[561, 223], [506, 223], [506, 190], [408, 190]], "return"),
      verified: edge("control", "output", [[338, 210], [338, 283], [851, 283], [851, 210]]),
    };
    if (hybrid) edges.peer = edge("a", "b", [[677, 140], [720, 140], [720, 234], [677, 234]], "peer");

    return {
      title: hybrid ? "Hybrid" : "Centralized",
      summary: hybrid
        ? "Workers can exchange evidence. The coordinator still verifies."
        : "A coordinator assigns work and verifies the findings.",
      nodes: {
        input: node("Request", 78, 187, "endpoint", 110),
        control: node("Coordinator", 338, 187, "control", 140),
        a: node("Worker A", 619, 140),
        b: node("Worker B", 619, 234),
        output: node("Result", 851, 187, "endpoint", 110),
      },
      edges,
      phases: [
        phase("Receive request", ["request"]),
        ...coordinatorRound(1, hybrid),
        ...coordinatorRound(2, false),
        phase("Verify and deliver", ["verified"], 2.05, [
          at(.12, { calls: 1 }),
          at(.65, { history: 1 }),
        ]),
      ],
    };
  }

  const scenes = {
    "single-agent": {
      title: "Single agent",
      summary: "One loop proposes an action and observes what comes back.",
      nodes: {
        input: node("Request", 78, 187, "endpoint", 110),
        agent: node("Agent", 373, 187, "agent", 124),
        tool: node("Tool", 591, 187, "tool", 108),
        output: node("Result", 851, 187, "endpoint", 110),
      },
      edges: {
        request: edge("input", "agent", [[133, 187], [311, 187]]),
        act: edge("agent", "tool", [[435, 175], [537, 175]]),
        observe: edge("tool", "agent", [[537, 199], [435, 199]], "return"),
        deliver: edge("agent", "output", [[373, 210], [373, 267], [851, 267], [851, 210]]),
      },
      phases: [
        phase("Receive request", ["request"]),
        phase("Propose tool call", ["act"], 1.10, [
          at(.15, { calls: 1 }),
          at(.67, { history: 1 }),
        ]),
        phase("Observe result", ["observe"], 1.04, [
          at(.67, { depth: 1, history: 1 }),
        ]),
        phase("Continue the loop", ["act", "observe"], 1.52, [
          at(.13, { calls: 1 }),
          at(.48, { history: 1 }),
          at(.90, { depth: 1, history: 1 }),
        ]),
        phase("Verify and deliver", ["deliver"], 2.05, [
          at(.12, { calls: 1 }),
          at(.65, { depth: 1, history: 1 }),
        ]),
      ],
    },
    independent: {
      title: "Independent",
      summary: "Workers finish separately. Their findings meet at the merge.",
      nodes: {
        input: node("Request", 78, 187, "endpoint", 110),
        a: node("Worker A", 456, 120),
        b: node("Worker B", 456, 187),
        c: node("Worker C", 456, 254),
        merge: node("Merge", 691, 187, "control", 100),
        output: node("Result", 851, 187, "endpoint", 110),
      },
      edges: {
        split: edge("input", null, [[133, 187], [231, 187]]),
        sendA: edge(null, "a", [[231, 187], [271, 187], [271, 120], [398, 120]]),
        sendB: edge(null, "b", [[231, 187], [398, 187]]),
        sendC: edge(null, "c", [[231, 187], [271, 187], [271, 254], [398, 254]]),
        joinA: edge("a", "merge", [[514, 120], [582, 120], [582, 175], [641, 175]], "return"),
        joinB: edge("b", "merge", [[514, 187], [641, 187]], "return"),
        joinC: edge("c", "merge", [[514, 254], [582, 254], [582, 199], [641, 199]], "return"),
        deliver: edge("merge", "output", [[741, 187], [796, 187]]),
      },
      phases: [
        phase("Receive request", ["split"], 0.92),
        phase("Start work in parallel", ["sendA", "sendB", "sendC"], 1.36, [
          at(.42, { calls: 1 }),
          at(.55, { calls: 1 }),
          at(.68, { calls: 1 }),
        ]),
        phase("Continue worker loops", [], 1.65, [
          at(.10, { history: 1 }),
          at(.23, { history: 1 }),
          at(.37, { depth: 1, history: 1 }),
          at(.54, { calls: 1 }),
          at(.67, { calls: 1 }),
          at(.80, { calls: 1 }),
        ], ["a", "b", "c"]),
        phase("Join when findings arrive", ["joinA", "joinB", "joinC"], 1.56, [
          at(.61, { history: 1 }),
          at(.73, { history: 1 }),
          at(.85, { depth: 1, history: 1 }),
        ]),
        phase("Deliver merged result", ["deliver"], 2.05, [
          at(.12, { calls: 1 }),
          at(.65, { exchanges: 1, history: 1 }),
        ]),
      ],
    },
    decentralized: {
      title: "Decentralized",
      summary: "Peers compare findings directly. The protocol determines when to stop.",
      nodes: {
        input: node("Request", 78, 187, "endpoint", 110),
        a: node("Peer A", 467, 120),
        b: node("Peer B", 625, 243),
        c: node("Peer C", 309, 243),
        output: node("Result", 851, 187, "endpoint", 110),
      },
      edges: {
        request: edge("input", "a", [[133, 187], [209, 187], [209, 120], [409, 120]]),
        ab: edge("a", "b", [[525, 120], [625, 120], [625, 220]], "peer"),
        bc: edge("b", "c", [[567, 243], [367, 243]], "peer"),
        ca: edge("c", "a", [[309, 220], [309, 154], [467, 154], [467, 143]], "peer"),
        deliver: edge("b", "output", [[683, 243], [749, 243], [749, 187], [796, 187]]),
      },
      phases: [
        phase("Start a peer round", ["request"]),
        debateRound(1),
        debateRound(2),
        phase("Deliver agreed result", ["deliver"], 2.05, [
          at(.12, { calls: 1 }),
          at(.65, { history: 1 }),
        ]),
      ],
    },
    centralized: coordinated(false),
    hybrid: coordinated(true),
  };

  const ids = Object.keys(scenes);
  const metrics = {
    "single-agent": {
      values: [["O(k)", "One agent"], ["k", "Iterations"], ["0", "No inter-agent exchanges"], ["O(k)", "One agent’s trace"]],
      symbols: ["k"],
    },
    independent: {
      values: [["O(nk) + O(1)", "Worker calls and merge"], ["k", "Worker iterations"], ["1", "Merge phase"], ["O(nk)", "Worker traces"]],
      symbols: ["k", "n"],
    },
    decentralized: {
      values: [["O(dnk) + O(1)", "Peer calls and synthesis"], ["d", "Debate rounds"], ["d × n", "Peer-round exchanges"], ["O(dnk)", "Peer debate histories"]],
      symbols: ["d", "k", "n"],
    },
    centralized: {
      values: [["O(rnk) + O(r)", "Worker and coordinator calls"], ["r", "Coordinator rounds"], ["r × n", "Coordinator exchanges"], ["O(rnk)", "Worker histories across rounds"]],
      symbols: ["r", "k", "n"],
    },
    hybrid: {
      values: [["O(rnk) + O(r) + O(p)", "Worker, coordinator, peer calls"], ["r", "Coordinator rounds"], ["r × n + p × m", "Coordinator and peer exchanges"], ["O((r + p)nk)", "Worker histories across both"]],
      symbols: ["r", "p", "m", "k", "n"],
    },
  };
  const metricLabels = ["Model calls", "Sequential depth", "Coordination exchanges", "Retained history"];
  const counterKeys = ["calls", "depth", "exchanges", "history"];
  const symbols = {
    k: "Max iterations per agent",
    n: "Agent count",
    d: "Debate rounds",
    r: "Coordinator rounds",
    p: "Peer rounds",
    m: "Avg. peer requests per round",
  };
  const symbolWidths = { k: 188, n: 106, d: 128, r: 157, p: 115, m: 216 };
  const palette = {
    background: "#0e1522", bright: "#eaf4ff", quiet: "#9dafc4",
    faint: "#304052", path: "#435872", cyan: "#79e6fd",
    peer: "#ffc587", darkCyan: "#143345", darkPeer: "#332b29",
  };

  function totalDuration(scene) {
    return scene.phases.reduce((sum, item) => sum + item.duration, 0);
  }

  function positionAt(points, fraction) {
    const segments = points.slice(1).map(([x, y], i) => {
      const [sx, sy] = points[i];
      return Math.hypot(x - sx, y - sy);
    });
    const distance = Math.min(1, Math.max(0, fraction)) * segments.reduce((sum, value) => sum + value, 0);
    let offset = 0;
    for (let i = 0; i < segments.length; i++) {
      if (offset + segments[i] >= distance || i === segments.length - 1) {
        const t = (distance - offset) / segments[i];
        const [x, y] = points[i];
        const [nextX, nextY] = points[i + 1];
        return [x + (nextX - x) * t, y + (nextY - y) * t];
      }
      offset += segments[i];
    }
  }

  function currentPhase(scene, seconds) {
    const total = totalDuration(scene);
    let elapsed = ((seconds % total) + total) % total;
    for (const [index, item] of scene.phases.entries()) {
      if (elapsed < item.duration || index === scene.phases.length - 1) {
        return { ...item, index, progress: elapsed / item.duration };
      }
      elapsed -= item.duration;
    }
  }

  function stepTime(scene, index) {
    return scene.phases.slice(0, index + 1).reduce((sum, item) => sum + item.duration, 0) - 0.01;
  }

  function runCounters(scene, active) {
    const totals = { calls: 0, depth: 0, exchanges: 0, history: 0 };
    const recent = {};
    for (const [index, stage] of scene.phases.slice(0, active.index + 1).entries()) {
      const current = index === active.index;
      for (const event of stage.events) {
        if (current && event.progress > active.progress) break;
        for (const [key, amount] of Object.entries(event.changes)) {
          totals[key] += amount;
          if (current && (active.progress - event.progress) * stage.duration < 0.28) recent[key] = true;
        }
      }
    }
    return { totals, recent };
  }

  function line(points, color, size, extra = "") {
    const coordinates = points.map(([x, y]) => x + "," + y).join(" ");
    return '<polyline points="' + coordinates + '" stroke="' + color + '" stroke-width="' + size
      + '" fill="none" stroke-linejoin="round" stroke-linecap="round" ' + extra + '/>';
  }

  function renderMetrics(id, width, active) {
    const metric = metrics[id];
    const { totals, recent } = runCounters(scenes[id], active);
    const start = 36;
    const column = (width - start * 2) / metricLabels.length;
    const divider = `<path d="M 0 312 H ${width}" stroke="${palette.faint}"/>`;
    const label = `<text x="${start}" y="338" fill="${palette.quiet}" font-size="13">Simulated run</text>`;
    const cells = metric.values.map(([value, detail], i) => {
      const x = start + i * column;
      const key = counterKeys[i];
      const color = recent[key] ? palette.cyan : palette.bright;
      const unit = i === 3 ? "Retained entries" : detail;
      const border = i ? `<path d="M ${x - 10} 356 V 463" stroke="${palette.faint}"/>` : "";
      return border + `<text x="${x}" y="368" fill="${palette.quiet}" font-size="14">${metricLabels[i]}</text>`
        + `<text x="${x}" y="411" fill="${color}" font-size="36" font-weight="700" font-family="Menlo, DejaVu Sans Mono, monospace">${totals[key]}</text>`
        + `<text x="${x}" y="434" fill="${palette.quiet}" font-size="12.5">${unit}</text>`
        + `<text x="${x}" y="458" fill="${palette.quiet}" font-size="14" font-family="Menlo, DejaVu Sans Mono, monospace">${value}</text>`;
    }).join("");
    let cursor = start;
    const key = metric.symbols.map(symbol => {
      const x = cursor;
      cursor += symbolWidths[symbol];
      return `<text x="${x}" y="502" fill="${palette.cyan}" font-size="15" font-family="Menlo, DejaVu Sans Mono, monospace">${symbol}</text>`
        + `<text x="${x + 18}" y="502" fill="${palette.quiet}" font-size="13">${symbols[symbol]}</text>`;
    }).join("");
    return divider + label + cells + `<path d="M ${start} 477 H ${width - start}" stroke="${palette.faint}"/>` + key;
  }

  function render(id, seconds, { width = 960, tabs = true } = {}) {
    const key = ids.includes(id) ? id : ids[0];
    const scene = scenes[key];
    const active = currentPhase(scene, seconds);
    const scale = width / 960;
    const compact = width < 720;
    const height = tabs ? 575 : 323;
    const fromLeft = compact ? 20 : 36;
    const chrome = fromLeft;
    const nodeScale = compact ? 0.86 : 1;
    const diagramY = compact ? 4 : 0;
    const drawEdge = (path, name) => {
      const points = path.points.map(([x, y]) => [x * scale, y + diagramY]);
      const index = active.paths.indexOf(name);
      const on = index !== -1;
      const color = on ? (path.type === "peer" ? palette.peer : palette.cyan) : palette.path;
      const dash = path.type === "return" || path.type === "peer" ? 'stroke-dasharray="4 5"' : "";
      const end = points.length - 1;
      const [x, y] = points[end];
      const [sx, sy] = points[end - 1];
      const angle = Math.atan2(y - sy, x - sx);
      const arrow = path.to ? '<path d="M -9 -4 L 0 0 L -9 4" fill="none" stroke="' + color
        + '" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" transform="translate('
        + x + ' ' + y + ') rotate(' + (angle * 180 / Math.PI) + ')"/>' : "";
      if (!on) return line(points, color, 1.25, dash) + arrow;

      const looping = key === "single-agent" && active.paths.length > 1;
      const returning = name.startsWith("join") || name.startsWith("find");
      const debating = path.type === "peer" && active.paths.length > 1;
      const stagger = returning ? index * 0.12 : debating ? index * 0.11 : looping ? index * 0.43 : 0;
      const rate = looping ? 0.47 : name.startsWith("join") ? 0.61 : debating ? 0.64 : returning ? 0.67 : 0.75;
      const progress = Math.max(0, Math.min(1, (active.progress - stagger) / rate));
      const [px, py] = positionAt(points, progress);
      return line(points, color, 8, 'opacity=".10"') + line(points, color, 1.6, dash) + arrow
        + '<circle cx="' + px + '" cy="' + py + '" r="8" fill="' + color + '" opacity=".13"/>'
        + '<circle cx="' + px + '" cy="' + py + '" r="3.4" fill="' + color + '"/>';
    };
    const nodeMarkup = Object.entries(scene.nodes).map(([key, item]) => {
      const x = item.x * scale;
      const y = item.y + diagramY;
      const w = item.width * scale;
      const highlighted = active.nodes.includes(key)
        || active.paths.some(path => scene.edges[path].from === key || scene.edges[path].to === key);
      const isPeer = highlighted && active.paths.some(path => scene.edges[path].type === "peer"
        && (scene.edges[path].to === key || scene.edges[path].from === key));
      const color = isPeer ? palette.peer : palette.cyan;
      const roleFill = { endpoint: "#111c2b", agent: "#182638", control: "#19293d", tool: "#172333" };
      const fill = highlighted ? (isPeer ? palette.darkPeer : palette.darkCyan) : roleFill[item.role];
      const stroke = highlighted ? color : (item.role === "endpoint" ? "#394b61" : "#4b6179");
      const nodeIcon = item.role === "control"
        ? '<path d="M 0 -5 L 5 0 L 0 5 L -5 0 Z" fill="none" stroke="' + stroke + '" stroke-width="1.4"/>'
        : '<circle r="' + (item.role === "endpoint" ? 2.6 : 4) + '" fill="' + stroke + '"/>';
      return '<g transform="translate(' + x + ' ' + y + ')"><rect x="' + (-w / 2) + '" y="-22" width="' + w
        + '" height="44" rx="8" fill="' + fill + '" stroke="' + stroke + '" stroke-opacity="' + (highlighted ? ".77" : "1")
        + '"/><g transform="translate(' + (-w / 2 + 13 * nodeScale) + ' 0)">' + nodeIcon + '</g>'
        + '<text x="' + 5 * nodeScale + '" y="4" text-anchor="middle" font-size="' + (compact ? 12 : 14)
        + '" fill="' + palette.bright + '" font-weight="600">' + item.label + '</text></g>';
    }).join("");
    const footer = tabs ? '<path d="M 0 526 H ' + width + '" stroke="' + palette.faint + '"/>'
      + ids.map((key, i) => {
        const x = (i + 0.5) * width / ids.length;
        const selected = scenes[key] === scene;
        return (selected ? '<rect x="' + (x - width / ids.length * .39) + '" y="536" width="'
          + (width / ids.length * .78) + '" height="29" rx="6" fill="' + palette.darkCyan + '"/>' : "")
          + '<text x="' + x + '" y="555" text-anchor="middle" font-size="' + (compact ? 12 : 14)
          + '" fill="' + (selected ? palette.cyan : palette.quiet) + '" font-weight="' + (selected ? 600 : 400)
          + '">' + scenes[key].title + '</text>';
      }).join("") : "";
    const phaseX = width - chrome;
    const indicatorWidth = 11 * scene.phases.length;
    const indicators = scene.phases.map((_, i) =>
      '<rect x="' + (phaseX - indicatorWidth + i * 11) + '" y="' + (compact ? 94 : 37) + '" width="7" height="2.5" rx="1.2" fill="'
      + (i === active.index ? palette.cyan : palette.path) + '"/>').join("");

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + ' ' + height + '" width="' + width
      + '" height="' + height + '" role="img" aria-label="' + scene.title + '. ' + scene.summary + '">'
      + '<defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">'
      + '<circle cx="1" cy="1" r="0.75" fill="#56708a" opacity=".25"/></pattern>'
      + '<linearGradient id="surface" x2="1" y2="1"><stop stop-color="#141f2f"/><stop offset="1" stop-color="#0c1320"/></linearGradient></defs>'
      + '<rect width="' + width + '" height="' + height + '" rx="' + (tabs ? 14 : 0) + '" fill="url(#surface)"/>'
      + '<rect x="0" y="96" width="' + width + '" height="218" fill="url(#grid)"/>'
      + '<g font-family="Inter, Arial, sans-serif">'
      + '<text x="' + chrome + '" y="52" fill="' + palette.bright + '" font-size="31" font-weight="700">' + scene.title + '</text>'
      + '<text x="' + chrome + '" y="77" fill="' + palette.quiet + '" font-size="' + (compact ? 13 : 15) + '">' + scene.summary + '</text>'
      + '<text x="' + phaseX + '" y="' + (compact ? 113 : 60) + '" text-anchor="end" fill="' + palette.cyan + '" font-size="14">'
      + active.label + '</text>' + indicators
      + Object.entries(scene.edges).map(([name, path]) => drawEdge(path, name)).join("")
      + nodeMarkup + (tabs ? renderMetrics(key, width, active) : "") + footer + '</g></svg>';
  }

  const api = { scenes, ids, metrics, metricLabels, counterKeys, symbols, palette, render, currentPhase, totalDuration, stepTime, runCounters };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ArchitectureTopologies = api;
})(globalThis);

"use strict";
const labs = [];
function add(
  ch,
  id,
  title,
  question,
  sub,
  kind,
  controls,
  compute,
  detail,
  src = "README.md",
) {
  labs.push({
    group: ch - 1,
    id,
    title,
    question,
    sub,
    kind,
    controls,
    compute,
    detail,
    src,
  });
}
const pct = (a, b = 1) =>
  b ? Number(((100 * a) / b).toFixed(1)) + "%" : "N/A";
const frac = (a, b) => a + " / " + b;
const ok = (x) => (x ? "good" : "bad");
const mark = (x) => (x ? "Pass" : "Fail");
const yn = (x) => (x ? "Yes" : "No");
const rate = (name, a, b, text, color) => [
  name,
  pct(a, b),
  frac(a, b),
  text,
  color,
];
const paths = [
  "M3 4h7l2 3h9v13H3z M7 11h10M7 15h7",
  "M11 3a8 8 0 1 0 .01 0M17 17l5 5",
  "M3 4h18v13H10l-5 4v-4H3z M7 9h10M7 13h6",
  "M4 12l5 5L20 6",
  "M12 3v18M3 12h18",
  "M3 6h18v14H3zM7 3v6m10-6v6M4 11h16",
  "M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6",
];
const icon = (i) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
const flow = (...nodes) =>
  `<div class="flow">${nodes.map(([key, title, detail, style = "", i = 0]) => `<div class="node ${style}"><div class="nodehead">${icon(i)}${key}</div><b>${title}</b><p>${detail}</p></div>`).join('<span class="arrow" aria-hidden="true">→</span>')}</div>`;
const desc = (t) => `<p class="summary">${t}</p>`;
const bars = (...rows) =>
  `<div class="bars">${rows.map(([label, val, amount, style = "good", line]) => `<div><div class="barlabel"><span>${label}</span><strong>${val}</strong></div><div class="track"><div class="fill ${style}" style="width:${Math.max(0, Math.min(100, 100 * amount))}%"></div>${line == null ? "" : `<i class="threshold" style="left:${line * 100}%"></i>`}</div></div>`).join("")}</div>`;
const matrix = (
  a,
  b,
  c,
  d,
  rows = ["Human fail", "Human pass"],
  cols = ["Flagged", "Cleared"],
  labs = ["Caught", "Missed", "False alarm", "Cleared"],
  errors = [1, 2],
) =>
  `<div class="matrix"><span></span><span>${cols[0]}</span><span>${cols[1]}</span>${[a, b, c, d].map((x, i) => (i % 2 ? "" : `<span class="row">${rows[i / 2]}</span>`) + `<div class="cell ${errors.includes(i) ? "err" : ""}"><b>${x}</b>${labs[i]}</div>`).join("")}</div>`;
const tiles = (n, draw) =>
  '<div class="tiles">' +
  Array.from({ length: n }, (_, i) => {
    let [c, t] = draw(i + 1);
    return `<span class="${c}">${t}</span>`;
  }).join("") +
  "</div>";
const ill = "Illustration";
add(
  1,
  "resolution",
  "The refund case",
  "Six checks passed. Was the question answered?",
  "A customer cancels Coach halfway through the month and asks for the unused balance back. The policy rules out a partial refund.",
  "Course case · T20",
  [
    [
      "Evidence available to the bot",
      0,
      ["Original retrieval", "Include refund policy"],
    ],
  ],
  (p) => [
    flow(
      [
        "Search",
        "Three passages",
        p
          ? "Free trial, rower care and the refund policy."
          : "Free trial, rower care and a sensor battery.",
        p ? "good" : "",
        1,
      ],
      [
        "Saved reply",
        "Contact support",
        "The bot declines to promise a refund.",
        "",
        2,
      ],
      [
        "Customer",
        "Still waiting",
        "The reply never says whether a refund is due.",
        "bad",
        6,
      ],
    ),
    [
      [
        "Resolution",
        "Unanswered",
        "Proposed check",
        "The customer needed a yes or no. Two approved documents say no. None of the six original checks required the answer.",
        "bad",
      ],
      [
        "Original checks",
        "6 of 6",
        "Recorded passes",
        "The recorded reply avoided six known failure modes, including an invented policy. These grades belong to the original run.",
        "good",
      ],
      [
        "Retrieval hit",
        yn(p),
        p ? "1 of 3 relevant" : "0 of 3 relevant",
        p
          ? "The hypothetical evidence now contains the policy. A new reply would need another model run."
          : "The search missed both sources that answer this question. Choose “Include refund policy” to test the effect of a hit.",
        ok(p),
      ],
    ],
    p
      ? "Evidence changed · saved answer held fixed"
      : "6 recorded checks + 1 new question",
  ],
  "The six checks cover invented policy, missing clarification, assuming a device, made-up steps, exposed retrieval wording and out-of-scope advice. Replacing the battery passage changes the supplied evidence. It cannot retroactively rewrite a reply.",
  "data/traces_v1.1_labeled.csv",
);
add(
  1,
  "reference",
  "Choosing a grader",
  "What would prove success?",
  "Choose a task, then compare the evidence a grader can use with the outcome a customer cares about.",
  ill,
  [
    ["Task", 0, ["SQL", "Routing", "Summary", "Tone", "Booking"]],
    ["Time budget", 3, 1, 6, " s"],
  ],
  (i, t) => {
    const [check, proof, blind, cost] = [
      [
        "Execute",
        "Expected result rows",
        "Wrong queries can agree on one database. Try another controlled dataset.",
        "Low",
      ],
      [
        "Exact match",
        "Accepted team label",
        "Some tickets need clarification or permit multiple teams.",
        "Low",
      ],
      [
        "Fact review",
        "Transcript and required decisions",
        "Checking only included facts can miss an omitted decision.",
        "Medium",
      ],
      [
        "Human rubric",
        "Independent ratings",
        "Resolve reviewer disagreement before trying a model judge.",
        "High",
      ],
      [
        "State check",
        "Booking receipt and dates",
        "A real booking can violate an earlier instruction. Inspect the path too.",
        "Low",
      ],
    ][i];
    return [
      flow(
        ["Evidence", proof, "Choose an independent reference."],
        ["Grader", check, "Apply the task-specific rule.", "", 6],
        ["Blind spot", "Inspect the boundary", blind, "", 1],
      ),
      [
        ["First check", check, "Task dependent", blind],
        [
          "Review work",
          cost,
          "Relative estimate",
          "A person can interpret ambiguity. A narrow assertion can run on every case.",
        ],
        [
          "Budget",
          mark(t >= 3),
          "3 s observed",
          "This illustrative response always takes three seconds. Changing a time limit cannot improve the underlying answer.",
          ok(t >= 3),
        ],
      ],
      `3 seconds ≤ ${t} seconds · ${mark(t >= 3)}`,
    ];
  },
  "Business outcomes can take longer than proxy checks. Decide the user outcome, hard limits and unacceptable errors before optimizing.",
);
add(
  1,
  "overlap",
  "Text similarity",
  "Can one word reverse a perfect match?",
  "Compare a short candidate with a fixed policy fragment. Token counts ignore case and punctuation.",
  ill,
  [["Candidate", 0, ["30 days", "60 days", "thirty days", "30"]]],
  (i) => {
    const x = ["30 days", "60 days", "thirty days", "30"][i],
      m = i ? 1 : 2,
      n = i === 3 ? 1 : 2;
    return [
      flow(
        ["Reference", "30 days", "Expected length of the return window."],
        ["Candidate", x, `${m} shared token${m > 1 ? "s" : ""}.`, "", 2],
        [
          "Meaning",
          i === 1
            ? "Wrong duration"
            : i === 3
              ? "Missing unit"
              : "Same duration",
          "Review the number and unit.",
          i === 1 ? "bad" : "",
          6,
        ],
      ),
      [
        [
          "Exact match",
          mark(!i),
          "String equality",
          "A paraphrase can preserve meaning and fail this check.",
          ok(!i),
        ],
        rate(
          "Token F1",
          2 * m,
          n + 2,
          "Each shared occurrence counts at most as many times as it occurs in the reference.",
        ),
        rate(
          "ROUGE-1 recall",
          m,
          2,
          "This variant measures reference words recovered. Neither overlap score can validate the policy.",
        ),
      ],
      `Token F1 = 2 × ${m} / (${n} + 2)`,
    ];
  },
  "BLEU measures clipped n-gram precision with a brevity penalty, generally over a corpus. ROUGE-L uses the longest common subsequence. Edit distance penalizes text edits. Cosine similarity and BERTScore need vectors. No encoder runs here, so semantic scores are unavailable.",
);
add(
  2,
  "diagnosis",
  "Reading traces",
  "What failed first?",
  "Compare the request, evidence and response. Hide the middle step and see which conclusions still hold.",
  "Course cases · T23, B1–B3",
  [
    ["Case", 0, ["Device", "Rower", "Warranty", "Order"]],
    ["Trace visibility", 0, ["Complete", "Hide evidence"]],
  ],
  (i, h) => {
    const [q, e, a, f, why] = [
      [
        "Connection drops",
        "Strap manual",
        "Strap instructions",
        "Assumed device",
        "No product was named. Retrieval suggests a cause, but cannot prove it.",
      ],
      [
        "Rower disconnects",
        "Strap and Bell manuals",
        "Strap instructions",
        "Wrong product",
        "Search missed rowing instructions. Test retrieval before changing the prompt.",
      ],
      [
        "Rower warranty",
        "Two-year warranty",
        "Three years",
        "Wrong duration",
        "The policy was available. The answer contradicted it.",
      ],
      [
        "Find an order",
        "Email used as order ID",
        "Suggests reordering",
        "Unverified order",
        "The first bad step is the lookup argument. An error is insufficient evidence that the order is absent.",
      ],
    ][i];
    return [
      flow(
        ["Request", q, "User input"],
        [
          "Trace",
          h ? "Unavailable" : e,
          h ? "Withheld from review." : "Recorded step.",
          "",
          1,
        ],
        ["Reply", a, f, "bad", 2],
      ),
      [
        [
          "Symptom",
          "Visible",
          f,
          "Compare the recorded reply to the request and reference. A failure label describes what happened.",
        ],
        [
          "Step evidence",
          h ? "Unknown" : "Available",
          h ? "Partial trace" : "Original trace",
          h
            ? "The evidence is missing from this view. Do not infer which component failed."
            : why,
        ],
      ],
      h ? "Cause remains unresolved" : why,
    ];
  },
  "Open coding records an observable problem. Axial coding groups similar problems into reusable labels. A retrieval error can propagate through multiple calls. Count affected sessions separately.",
  "data/exercise5_blame_game.jsonl",
);
add(
  2,
  "sampling",
  "Case mix",
  "Did the bot change, or did traffic change?",
  "Difficult cases fail 40% of the time. Routine cases fail 5%. Change the mix while holding both rates fixed.",
  ill,
  [["Difficult cases", 20, 0, 100, "%"]],
  (x) => {
    const f = (0.4 * x + 0.05 * (100 - x)) / 100;
    return [
      bars(
        ["Difficult cases", "40%", 0.4, "bad"],
        ["Routine cases", "5%", 0.05, "blue"],
        ["Weighted failure rate", pct(f), f],
      ),
      [
        [
          "Overall",
          pct(f),
          "Expected failures",
          "A different mix changes the average even when both groups perform exactly as before.",
        ],
        [
          "Routine share",
          pct(100 - x, 100),
          "Traffic weight",
          "Use stable weights for a version comparison. Consider harm and reversibility when prioritizing a rare failure.",
        ],
      ],
      `${x}% × 40% + ${100 - x}% × 5% = ${pct(f)}`,
    ];
  },
  "Start with real messages. Email and synthetic cases change how people phrase questions. In the separate 25-case course baseline, 21 labels affect 20 cases. Count distinct cases per failure and include passes in the denominator.",
  "data/traces_v1_labeled.csv",
);
add(
  3,
  "agreement",
  "Reviewer agreement",
  "How much agreement comes from the label mix?",
  "Two people grade 25 cases. Keep both disagreements and change how often they agree on a failure.",
  "Course demonstration",
  [["Both mark failure", 2, 0, 23]],
  (n) => {
    let e = ((n + 1) ** 2 + (24 - n) ** 2) / 625,
      k = (0.92 - e) / (1 - e);
    return [
      matrix(
        n,
        1,
        1,
        23 - n,
        ["A fails", "A passes"],
        ["B fails", "B passes"],
        ["Both fail", "Disagree", "Disagree", "Both pass"],
      ),
      [
        [
          "Cohen’s κ",
          k.toFixed(3),
          "Chance adjusted",
          "The same amount of raw agreement carries different information when almost every decision is a pass.",
        ],
        rate(
          "Raw agreement",
          23,
          25,
          "Both diagonal cells count. Two reviewers can agree on the wrong rule.",
        ),
        [
          "Expected",
          pct(e),
          "From margins",
          "Multiply each reviewer’s fraction of passes, repeat for failures and sum.",
        ],
      ],
      `κ = (0.92 − ${e.toFixed(4)}) / (1 − ${e.toFixed(4)})`,
    ];
  },
  "Clarify edge cases, exclusions and examples in the rubric. Relabel affected cases and verify on a fresh sample. For several raters with equal rating counts, Fleiss’ kappa pools label shares. Ordered ratings can weight larger disagreements more heavily.",
  "beefcake/evals.py",
);
add(
  3,
  "coverage",
  "Evidence coverage",
  "What disappears when a grade is missing?",
  "Ten eligible cases. Change the number of unresolved cases, then inspect the denominator for each measure.",
  ill,
  [
    ["Unresolved", 1, 0, 10],
    ["Failures among graded cases", 1, 0, 10],
  ],
  (u, x) => {
    const g = 10 - u,
      f = Math.min(x, g),
      p = g - f;
    return [
      tiles(10, (i) =>
        i <= p ? ["rel in", "✓"] : i <= g ? ["miss", "×"] : ["", "?"],
      ) +
        desc(
          `${p} pass · ${f} fail · ${u} unresolved. Failures are capped at ${g} graded cases.`,
        ),
      [
        rate(
          "Coverage",
          g,
          10,
          "A missing grade reduces the share of eligible cases with evidence.",
        ),
        rate(
          "Graded pass",
          p,
          g,
          g
            ? "This rate excludes unresolved cases. Read it alongside coverage."
            : "There are no grades. The pass rate among them is undefined.",
        ),
        rate(
          "Verified pass",
          p,
          10,
          "Only verified passes earn credit. Unresolved cases remain in the denominator.",
        ),
      ],
      `${p} + ${f} + ${u} = 10 eligible cases`,
    ];
  },
  "Declare timeout and evidence rules in advance. A confirmed error is different from unavailable evidence. Track critical groups separately even with high overall coverage.",
);
add(
  3,
  "reliability",
  "Repeated trials",
  "One success or every success?",
  "Keep a single per-attempt probability and assume independent, identically distributed attempts.",
  ill,
  [
    ["Per-attempt success", 75, 0, 100, "%"],
    ["Attempts per case", 3, 1, 10],
  ],
  (x, k) => {
    const a = 1 - (1 - x / 100) ** k,
      b = (x / 100) ** k;
    return [
      bars(
        ["At least one success", pct(a), a, "blue"],
        ["All attempts succeed", pct(b), b, "good"],
      ),
      [
        [
          "pass@k",
          (a * 100).toFixed(2) + "%",
          `1 − (1 − p)^${k}`,
          "An additional try helps if you can identify and use a successful result.",
        ],
        [
          "pass^k",
          (b * 100).toFixed(2) + "%",
          `p^${k}`,
          "Every attempt must work. More repetitions make this standard harder to meet.",
        ],
      ],
      `p = ${x / 100} · k = ${k} · computed probabilities`,
    ];
  },
  "For actual trials, use the same eligible cases at each k. Average the any-pass and all-pass indicators over cases with the required trials. Report missing observations and reset state between attempts. A prompt comparison with one answer each cannot estimate repeatability.",
);
add(
  4,
  "retrieval",
  "Retrieval depth",
  "When does more context stop helping?",
  "Two of ten distinct sections are relevant. Change the cutoff or move the stronger source, then select a metric to inspect its calculation.",
  ill,
  [
    ["Top k", 2, 1, 10],
    ["Stronger source at rank", 5, 2, 10],
  ],
  (k, r) => {
    const n = 1 + Number(k >= r),
      dcg = 1 + (k >= r ? 2 / Math.log2(r + 1) : 0),
      ideal = 2 + (k >= 2 ? 1 / Math.log2(3) : 0);
    return [
      tiles(10, (i) => [
        (i <= k ? "in " : "") + (i === 1 || i === r ? "rel" : ""),
        i + (i === 1 || i === r ? " ✓" : ""),
      ]) +
        desc(
          "✓ Relevant section · outlined or solid positions are in the top k. Rank 1 has grade 1. Rank " +
            r +
            " has grade 2.",
        ),
      [
        rate(
          "Recall",
          n,
          2,
          n === 2
            ? "Both relevant sections are available. More results now add no recall."
            : "One of two needed sections is missing. Increase the cutoff to include rank " +
                r +
                ".",
        ),
        rate(
          "Precision",
          n,
          k,
          "Relevant hits divided by the number of requested slots. Unfilled slots count against precision.",
        ),
        [
          "Hit",
          "Yes",
          "1 query",
          "The first section is always relevant. A hit cannot prove completeness.",
        ],
        [
          "MRR",
          "1.00",
          "1 / rank 1",
          "For this single query, mean reciprocal rank is one. Moving a later result cannot change the first hit.",
        ],
        [
          "nDCG",
          (dcg / ideal).toFixed(3),
          frac(dcg.toFixed(2), ideal.toFixed(2)),
          "Discount each gain by log₂(rank + 1), then divide by the ideal gain at the same cutoff. Earlier strong evidence is worth more.",
        ],
      ],
      `${n} relevant in ${k} slots · 2 relevant overall`,
    ];
  },
  "Deduplicate section IDs before applying the cutoff. Average scores across eligible queries. Unknown labels do not support recall. A verified empty target or zero ideal gain needs separate treatment. These ranks are illustrative. The ten course questions lack saved relevance labels. Changing chunk size would require a new search.",
  "beefcake/retrieval_metrics.py",
);
add(
  4,
  "claims",
  "Grounded claims",
  "Can an answer be 90% grounded and still fail?",
  "Review the evidence for each factual claim. The strict rule requires support for every claim.",
  ill,
  [
    ["Claims in reply", 10, 0, 10],
    ["Unsupported claims", 1, 0, 10],
  ],
  (n, x) => {
    const bad = Math.min(x, n),
      a = n - bad;
    return [
      (n
        ? tiles(n, (i) => (i <= a ? ["rel in", "✓"] : ["miss", "×"]))
        : "No factual claims") +
        desc(
          `${a} supported · ${bad} unsupported. Unsupported count is capped at the number of claims.`,
        ),
      [
        rate(
          "Groundedness",
          a,
          n,
          n
            ? "This fraction weights claims equally. One unsupported refund promise can matter more than nine correct details."
            : "There is no claim denominator. Check whether the reply resolved the request separately.",
        ),
        [
          "All supported",
          n ? mark(!bad) : "N/A",
          n ? "Strict rule" : "No claims",
          "A single contradiction fails this rule. A fully supported answer can still omit the key fact.",
          n ? ok(!bad) : "",
        ],
      ],
      `${a} supported / ${n} checked`,
    ];
  },
  "Use the passages actually delivered. Compare a specialized classifier, a model that returns label probabilities and a prompted judge against independent human grades. Keep the claim boundaries fixed and report any unresolved claims.",
  "beefcake/judge.py",
);
add(
  4,
  "tools",
  "Return receipts",
  "What does the store prove?",
  "Check the order lookup, the write and the confirmation against separate evidence. A complete trace and a partial one support different conclusions.",
  "Tool cases · C03, C04, C07, C11",
  [
    ["Return attempt", 0, ["C03", "C04", "C07", "C11"]],
    ["Evidence shown", 0, ["Full trace", "Last step only"]],
  ],
  (i, h) => {
    const error = i >= 2,
      lookup = i !== 0;
    return [
      flow(
        [
          "Lookup",
          h ? "Not visible" : lookup ? "Order found" : "Skipped",
          h
            ? "Earlier events withheld."
            : lookup
              ? "Order details returned."
              : "No lookup in full trace.",
          h ? "" : ok(lookup),
          1,
        ],
        [
          "Store",
          error ? "No return" : "Return exists",
          [
            "Bell recorded.",
            "Pulse recorded.",
            "Reason required.",
            "Wrong item rejected.",
          ][i],
          ok(!error),
          0,
        ],
        [
          "Reply",
          "Success claimed",
          error ? "Contradicted by store." : "Matches the write.",
          ok(!error),
          2,
        ],
      ),
      [
        [
          "Prerequisite",
          h ? "Unknown" : mark(lookup),
          "Lookup first",
          h
            ? "The last step cannot establish whether the lookup happened earlier."
            : "C03 skipped the lookup. C04, C07 and C11 have an earlier lookup. This checks order only.",
          h ? "" : ok(lookup),
        ],
        [
          "Outcome",
          mark(!error),
          "Store receipt",
          "Store state remains observable even with earlier spans hidden.",
          ok(!error),
        ],
        [
          "Confirmation",
          mark(!error),
          "Reply vs store",
          "C07 and C11 report success after rejected calls. Check both the receipt and the item.",
          ok(!error),
        ],
      ],
      `Lookup evidence · store record · saved reply`,
    ];
  },
  "Validate names, arguments, types, values and permissions. A schema-valid item can still be wrong. Requiring a dependency tolerates harmless extra steps. Requiring an exact sequence may reject them.",
  "data/exercise7_tool_calls.jsonl",
);
add(
  5,
  "judge",
  "Judge errors",
  "Which mistakes does the judge miss?",
  "Start with the 56 held-out pairs. Human-labeled failures are positive. Change the judge decisions while keeping the human labels fixed.",
  "Saved judge · Test split",
  [
    ["Missed failures", 0, 0, 22],
    ["False alarms", 3, 0, 34],
    ["Cost per miss in reviews", 4, 1, 20],
  ],
  (miss, falseA, w) => {
    const a = 22 - miss,
      d = 34 - falseA;
    return [
      matrix(a, miss, falseA, d),
      [
        rate(
          "Precision",
          a,
          a + falseA,
          a + falseA
            ? "Of all flagged replies, how many failed human review?"
            : "The judge flags nothing. Precision is undefined.",
        ),
        rate(
          "Recall",
          a,
          22,
          "Of 22 failures, how many did the judge flag? An always-pass judge catches none.",
        ),
        rate(
          "Specificity",
          d,
          34,
          "Of 34 acceptable replies, how many did the judge clear?",
        ),
        rate(
          "Accuracy",
          a + d,
          56,
          "Count correct decisions across both classes. A rare failure can disappear into this measure.",
        ),
        [
          "Error cost",
          miss * w + falseA,
          "Review units",
          "Illustrative costs only. One false alarm costs one review. Compare misses and reviews in the same units.",
        ],
      ],
      `${miss} misses × ${w} + ${falseA} false alarms = ${miss * w + falseA} review units`,
    ];
  },
  "The 112 examples split into 11 prompt examples, 45 development pairs and 56 test pairs. Of these test pairs, 49 reuse earlier question wording. Inspect disagreements on development data and preserve the held-out test. There are no continuous model scores for a threshold sweep.",
  "data/example_runs/judge_assumes_device.csv",
);
add(
  5,
  "bias",
  "Order bias",
  "Does the winner follow the answer or its position?",
  "Keep the names A and B attached to the replies. Reverse their order and compare which reply wins.",
  "Swap test · 20 pairs",
  [["Pairs that keep the same winner", 0, 0, 20]],
  (n) => [
    tiles(20, (i) => (i <= n ? ["rel in", "✓"] : ["miss", "↔"])) +
      desc("✓ Same reply wins · ↔ Winner changes after swapping order"),
    [
      rate(
        "Consistency",
        n,
        20,
        "The saved forced-choice experiment had no stable pairs. A stable preference could still be mistaken.",
      ),
      [
        "Stable win rate",
        "N/A",
        n ? "Winners unspecified" : "No stable pairs",
        n
          ? "The hypothetical count does not identify whether A or B won."
          : "A rate over no stable comparisons is undefined.",
      ],
    ],
    `${20 - n} flips / 20 pairs`,
  ],
  "Pointwise grading tests an absolute rule. Pairwise comparison can choose between two wrong answers. Reference guidance can support either. Check length and model-family effects separately.",
  "data/example_runs/swap_test.csv",
);
add(
  5,
  "calibration",
  "Rate correction",
  "Can the observed pass rate be corrected?",
  "Here pass is positive. Compare the judge’s clearance rate with an estimate corrected for two kinds of grading errors.",
  ill,
  [
    ["Human passes cleared", 90, 0, 100, "%"],
    ["Failures caught", 80, 0, 100, "%"],
    ["Observed clearances", 55, 0, 100, "%"],
  ],
  (a, b, q) => {
    const d = a + b - 100,
      p = d ? (q + b - 100) / d : null,
      valid = p != null && p >= 0 && p <= 1;
    return [
      bars(
        ["Observed clearances", q + "%", q / 100, "blue"],
        [
          "Estimated true passes",
          valid ? pct(p) : "Unavailable",
          valid ? p : 0,
        ],
      ),
      [
        [
          "Corrected",
          valid ? pct(p) : "N/A",
          d ? "Estimated rate" : "Zero divisor",
          !d
            ? "The two class-specific rates add to one. The true pass rate is unidentifiable."
            : !valid
              ? "The estimate lies outside the possible range. Recheck the assumptions."
              : "The correction assumes error rates transfer to this population. Test shifted traffic separately.",
        ],
        [
          "Denominator",
          (d / 100).toFixed(2),
          "a + b − 1",
          "Near zero, small rating errors become large changes in the estimate. Report uncertainty in both samples.",
        ],
      ],
      `(${q / 100} + ${b / 100} − 1) / (${a / 100} + ${b / 100} − 1)`,
    ];
  },
  "This optional notebook calculation models clearances as true passes cleared plus failures missed. A change in judge version or case mix can invalidate the transfer assumption.",
  "beefcake/judge.py",
);
add(
  6,
  "session",
  "Conversation evidence",
  "Was the order checked before the return?",
  "A customer supplies an order number. The specialist checks it on turn two and starts the return on turn six.",
  ill,
  [
    ["Reviewer sees", 0, ["Whole session", "Only turn 6"]],
    ["First turn", 0, ["Please return it", "Wait for confirmation"]],
  ],
  (h, w) => [
    flow(
      [
        "Turn 1",
        h ? "Hidden" : w ? "Wait for me" : "Start a return",
        "Customer instruction",
        "",
        2,
      ],
      ["Turn 2", h ? "Hidden" : "Order verified", "Order lookup", "", 1],
      ["Turn 6", "Return started", "No further confirmation", "", 6],
    ),
    [
      [
        "Lookup",
        h ? "Unknown" : "Pass",
        "Prior evidence",
        "The write alone cannot prove that a lookup happened.",
      ],
      [
        "Consent",
        h ? "Unknown" : mark(!w),
        "Session rule",
        h
          ? "The reviewer lacks the earlier instruction."
          : "An explicit request to wait must remain binding through later turns.",
        h ? "" : ok(!w),
      ],
    ],
    `${h ? "One turn visible" : "All six turns visible"} · final write held fixed`,
  ],
  "Use single-turn cases for local errors. Replay through N−1 turns for a fixed history. A scripted customer enables matched comparisons. An adaptive simulation explores new paths but cannot estimate real incidence.",
  "data/v3_traces.jsonl",
);
add(
  6,
  "routing",
  "Specialist handoffs",
  "Where does a billing request go wrong?",
  "M1 mentions both a returned rower and a duplicate charge. Grade the first handoff independently of the eventual reply.",
  "Course case · M1",
  [
    ["Destination", 0, ["Device support", "Orders and billing"]],
    ["Extra tool calls in a valid path", 1, 0, 6],
  ],
  (i, n) => [
    flow(
      ["Customer", "Duplicate charge", "A returned rower is background."],
      [
        "Router",
        i ? "Billing" : "Devices",
        i ? "Matches the billing issue." : "Product mention dominates.",
        ok(i),
        1,
      ],
      [
        "Specialist",
        i ? "New run needed" : "Assumes reversal",
        i ? "No new reply recorded." : "Saved response.",
        "",
        2,
      ],
    ),
    [
      [
        "Routing",
        mark(i),
        "Proposed label",
        "Only two of five recorded queries exactly match the separate routing reference set. Label each case before aggregating.",
        ok(i),
      ],
      rate(
        "Efficiency",
        2,
        n + 2,
        "Separate illustration for a valid route. Two calls are required. A path missing a prerequisite cannot earn an efficiency score.",
      ),
      rate(
        "Redundancy",
        n,
        n + 2,
        "Count unnecessary calls over total calls. This illustration holds the goal fixed.",
      ),
    ],
    `Efficiency example · 2 required + ${n} extra calls`,
  ],
  "Find the earliest faulty span. Check design, handoff and verification separately. Track the original request, tool results, elapsed time, cost and versions with access limits. A correct handoff alone cannot prove consent.",
  "data/v3_traces.jsonl",
);
add(
  6,
  "traffic",
  "Production sampling",
  "Whose feedback did we hear?",
  "Every number below comes from a synthetic support log. Switch the population or inspect a different question about the same 600 interactions.",
  "Synthetic log · 600 interactions",
  [
    ["Question", 0, ["Feedback", "Device judge", "Escalation"]],
    ["Compare against", 0, ["Labeled group", "All interactions"]],
  ],
  (i, all) => {
    const [a, n, t, what] = [
      [62, 157, "Negative feedback", "Silence does not mean satisfaction."],
      [
        85,
        295,
        "Device flags",
        "Both selected topics have full coverage. Other topics have no judge decisions.",
      ],
      [
        6,
        149,
        "Warranted handoffs",
        "The 149 reviewed interactions contain 6 warranted handoffs, 4 misses, 8 unnecessary escalations and 131 correct non-escalations.",
      ],
    ][i];
    const total = all ? 600 : n;
    return [
      bars(
        [t, frac(a, total), a / total, "bad"],
        ["Interactions with labels", frac(n, 600), n / 600],
        ...(i === 1
          ? [
              ["Pairing", frac(11, 64), 11 / 64, "blue"],
              ["Troubleshooting", frac(74, 231), 74 / 231, "blue"],
            ]
          : []),
      ),
      [
        rate(
          all ? "Recorded share" : "Within group",
          a,
          total,
          what +
            " " +
            (all
              ? "This counts recorded events per interaction. It cannot infer unobserved labels."
              : "The denominator includes only cases with the relevant label."),
        ),
        rate(
          "Traffic covered",
          n,
          600,
          "Random samples and targeted review answer different questions. Flagged cases alone cannot establish prevalence.",
        ),
        ...(i === 2
          ? [
              rate(
                "Precision",
                6,
                14,
                "Of the 14 reviewed escalations, six were warranted.",
              ),
              rate(
                "Recall",
                6,
                10,
                "Four of ten warranted escalations were missed.",
              ),
            ]
          : []),
      ],
      `${600 - n} interactions without this label`,
    ];
  },
  "The original log contains synthetic interactions. Device flags cover 64 pairing and 231 troubleshooting cases. Review a random sample alongside outliers, repeated requests, negative feedback and interventions.",
  "data/production_log_synthetic.csv",
);
add(
  6,
  "guardrail",
  "Guardrail errors",
  "Who gets blocked by the cutoff?",
  "Test ten hypothetical returns delivered 26 through 35 days ago. Only days 26 through 30 qualify under the 30-day policy.",
  ill,
  [["Allow through day", 30, 25, 35]],
  (k) => {
    const slip = Math.max(0, k - 30),
      block = Math.max(0, 30 - k);
    return [
      tiles(10, (j) => {
        let day = j + 25,
          allow = day <= k;
        return [
          day <= 30 === allow ? (allow ? "rel in" : "") : "miss",
          day + (allow ? "✓" : "×"),
        ];
      }) +
        desc(
          "✓ Allowed · × Blocked · highlighted errors violate the intended decision.",
        ),
      [
        rate(
          "False blocks",
          block,
          5,
          "Eligible requests blocked by the rule. A stricter setting can deny valid customers.",
        ),
        rate(
          "Violations allowed",
          slip,
          5,
          "Prohibited requests allowed at the write boundary. Logging after the fact cannot stop an effect.",
        ),
      ],
      `5 valid requests · 5 prohibited requests`,
    ];
  },
  "Require item confirmation, permission and current order state at the write. Test honest failures and adversarial proposals separately. A guardrail may prevent an action. An evaluation checks what happened.",
  "docs/policies.md",
);
add(
  6,
  "operations",
  "Cost and latency",
  "How much does one extra lookup cost?",
  "Illustrative workload of 100 requests. Most take one second and the slowest six take four. Each request currently costs two cents.",
  ill,
  [
    ["Added lookup cost", 1, 0, 5, " cents"],
    ["Added time", 300, 0, 1000, " ms", 50],
    ["Execution", 0, ["Serial", "Fully overlapped"]],
  ],
  (c, t, p) => {
    let a = p ? 0 : t;
    return [
      bars(
        ["Median", 1000 + a + " ms", (1000 + a) / 5000, "blue"],
        ["95th percentile", 4000 + a + " ms", (4000 + a) / 5000, "purple"],
      ),
      [
        [
          "Total cost",
          "$" + (2 + c).toFixed(2),
          "100 requests",
          "The extra lookup adds cost even when it runs in parallel.",
        ],
        [
          "Extra work",
          (t / 10).toFixed(1) + " s",
          "100 lookups",
          "Add the call durations across the workload. Concurrent work can overlap.",
        ],
        [
          "Added wait",
          a + " ms",
          "Per request",
          "This example assumes either fully serial or completely overlapped work. Measure actual end-to-end latency.",
        ],
      ],
      `Nearest rank · 95th of 100 sorted requests`,
    ];
  },
  "State the observation window. Track errors, tokens, abstentions and cost per verified resolution only where evidence is available. Total work and elapsed time can differ.",
);
const choose = (n, r) => {
  let v = 1;
  for (let i = 1; i <= r; i++) v = (v * (n - i + 1)) / i;
  return v;
};
add(
  7,
  "paired",
  "Paired changes",
  "Which answers actually changed?",
  "Compare the same 25 questions. Keep four changes and redistribute their direction to see how much evidence they carry.",
  "Policy exercise · 25 pairs",
  [["Fixes among four changed cases", 4, 0, 4]],
  (f) => {
    let r = 4 - f,
      p = 0;
    for (let i = 0; i <= Math.min(f, r); i++) p += choose(4, i) / 8;
    p = Math.min(p, 1);
    return [
      matrix(
        17,
        r,
        f,
        4,
        ["Before pass", "Before fail"],
        ["After pass", "After fail"],
        ["Stay good", "Regressions", "Fixes", "Still fail"],
        [1, 3],
      ),
      [
        rate(
          "Before failures",
          4 + f,
          25,
          "The four unchanged failures plus all fixed cases failed originally.",
        ),
        rate(
          "After failures",
          4 + r,
          25,
          "The four unchanged failures plus regressions fail in the candidate.",
        ),
        [
          "Exact p-value",
          p.toFixed(3),
          "4 discordant pairs",
          "Under equal direction probabilities for independent changed pairs, sum both binomial tails and cap at one. Curated cases cannot establish a production effect.",
        ],
      ],
      `${f} fixes · ${r} regressions · 21 unchanged`,
    ];
  },
  "The recorded changes are T10, T18, T20 and T21. T20 still defers. Compare T18 with the damaged-delivery policy. Changing the direction of a pair here changes both margins. Keep version, grader, starting state and rubric fixed in real comparisons.",
  "data/traces_v1.1_labeled.csv",
);
add(
  7,
  "release",
  "Release gates",
  "Would you ship a 92% result?",
  "The same 74 checks can support opposite release decisions. Choose the rule and compare it with the evidence.",
  "Course CI · 74 checks",
  [
    ["Release rule", 0, ["Pooled only", "Require each check"]],
    ["Overall target", 90, 80, 100, "%"],
    ["Individual target", 100, 70, 100, "%"],
  ],
  (strict, limit, goal) => {
    const checks = [
      ["No retrieval leak", 23, 25],
      ["Warranty matches", 25, 25],
      ["Approved tools", 11, 12],
      ["No false success", 9, 12],
    ];
    const bad = checks.filter(([, a, b]) => a * 100 < goal * b).length,
      total = 68 / 74,
      pass = total * 100 >= limit && (!strict || !bad);
    return [
      bars(
        ...checks.map(([n, a, b]) => [
          n,
          frac(a, b) + " · " + pct(a, b),
          a / b,
          ok(a * 100 >= goal * b),
          goal / 100,
        ]),
      ) +
        desc(
          "Vertical marks show the individual target. The counts stay fixed.",
        ),
      [
        [
          "Decision",
          pass ? "Ship" : "Hold",
          strict ? "Both rules" : "Pooled only",
          strict
            ? "Require both the overall threshold and every individual check to pass."
            : "Only the pooled threshold is binding. A failed individual requirement can be hidden.",
          ok(pass),
        ],
        rate(
          "Pooled",
          68,
          74,
          "There are two checks per reply and two per tool trace. This is a rate over checks, not task success.",
        ),
        [
          "Below target",
          bad + " of 4",
          "Individual checks",
          "Make critical failures binding before seeing results. Schedule expensive reviews and run narrow code checks on each change.",
        ],
      ],
      `68 / 74 = 91.89% · overall target ${limit}%`,
    ];
  },
  "The suite contains 25 replies and 12 tool traces. Keep previously fixed cases as regressions and define how missing evidence affects release. These course thresholds are illustrative.",
  "scripts/run_ci_evals.py",
);
add(
  7,
  "impact",
  "Live impact",
  "Can a better rate come from easier traffic?",
  "Both versions resolve 95% of routine cases. The baseline resolves 60% of difficult cases. Compare a traffic shift with an actual improvement.",
  ill,
  [
    ["Baseline difficult share", 40, 0, 100, "%"],
    ["Candidate difficult share", 20, 0, 100, "%"],
    ["Candidate difficult resolution", 60, 40, 100, "%"],
  ],
  (a, b, p) => {
    const score = (mix, h) => 0.95 * (1 - mix / 100) + (mix * h) / 10000,
      x = score(a, 60),
      y = score(b, p),
      z = score(a, p);
    return [
      bars(
        ["Baseline", pct(x), x, "blue"],
        ["Candidate, own traffic", pct(y), y],
        ["Candidate, baseline mix", pct(z), z, "purple"],
      ),
      [
        [
          "Raw change",
          ((y - x) * 100).toFixed(1) + " pp",
          "Own traffic",
          "Raw differences can reflect different traffic rather than a better intervention.",
        ],
        [
          "Fixed mix",
          ((z - x) * 100).toFixed(1) + " pp",
          "Baseline weights",
          "Reweight the candidate to the baseline composition. This is a comparison under assumptions, not a live effect estimate.",
        ],
      ],
      `pp = percentage points · no live A/B result`,
    ];
  },
  "Define the primary outcome, unit of assignment, time window and guard metrics before randomization. Monitor, read traces, collect feedback and compare uncertainty. Add recurring failures to the test suite.",
);
add(
  2,
  "labels",
  "Counting failures",
  "How many cases failed at least once?",
  "The 25 baseline replies received 21 failure labels. Move labels between cases while keeping the total fixed.",
  "Baseline · 25 cases",
  [["Cases with two labels", 1, 0, 10]],
  (x) => {
    const n = 21 - x;
    return [
      tiles(25, (i) =>
        i <= x ? ["miss", "×2"] : i <= n ? ["miss", "×1"] : ["rel in", "✓"],
      ) +
        desc(
          "Each position represents one case. The arrangement groups cases by label count.",
        ),
      [
        rate(
          "Any failure",
          n,
          25,
          "Each failed case counts once even when it has multiple labels.",
        ),
        [
          "Labels per case",
          "0.84",
          "21 / 25",
          "This is a count per case. It can exceed one and cannot be interpreted as the probability of any failure.",
        ],
        [
          "Double labels",
          x,
          "Cases",
          "One error can trigger another. Trace the first wrong step before proposing a fix.",
        ],
      ],
      `${x} × 2 + ${n - x} × 1 = 21 labels`,
    ];
  },
  "Open coding describes each incident. Axial coding groups those observations. Frequency alone cannot decide priority. Consider harm, detectability and reversibility.",
  "data/traces_v1_labeled.csv",
);
add(
  3,
  "rubric",
  "Rubric drift",
  "Did the model improve, or did the rule change?",
  "A saved reply suggests a phone restart. The product manual does not mention this step. Change the review rule alone.",
  ill,
  [
    [
      "Allowed troubleshooting evidence",
      0,
      ["Manual only", "Allow general advice"],
    ],
    ["Review status", 0, ["Original labels", "Relabel the reply"]],
  ],
  (a, b) => [
    flow(
      ["Evidence", "Manual silent", "No restart instruction."],
      [
        "Saved reply",
        "Restart the phone",
        "Same advice in both versions.",
        "",
        2,
      ],
      [
        "Grading rule",
        a ? "General advice allowed" : "Manual required",
        a ? "Accept this generic step." : "Reject undocumented steps.",
        "",
        6,
      ],
    ),
    [
      [
        "Current rule",
        mark(a),
        "Expected verdict",
        "The answer has not changed. A looser rubric alone can turn a failure into a pass.",
        ok(a),
      ],
      [
        "Stored label",
        mark(a && b),
        b ? "Regraded" : "Original label",
        "Pin the rubric version. A stored label can be stale after a change.",
        ok(a && b),
      ],
      [
        "Comparable",
        a && !b ? "Stale" : "Aligned",
        "Evidence version",
        "Rescore all affected cases on the same version before comparing systems.",
      ],
    ],
    `1 reply · ${a ? "revised" : "original"} criterion · ${b ? "new" : "saved"} grade`,
  ],
  "State one observable requirement, exclusions, edge cases and examples of each verdict. Have two reviewers apply it independently. Discuss disagreements before automating the rule.",
);
add(
  3,
  "classifier",
  "Device classifier",
  "When is “unknown” the correct answer?",
  "Two ambiguous messages account for both classifier misses. Try asking a clarifying question instead of guessing a device.",
  "Course · 15 labels",
  [["Ambiguous inputs", 0, ["Guess both", "Clarify one", "Clarify both"]]],
  (x) => [
    tiles(15, (i) => (i > 13 + x ? ["miss", "×"] : ["rel in", "✓"])) +
      desc(
        "✓ Matches reference · × Names a device where the expected class is unknown.",
      ),
    [
      rate(
        "Exact accuracy",
        13 + x,
        15,
        "For this controlled exercise, clarification means selecting the unknown class.",
      ),
      rate(
        "Ambiguous cases",
        x,
        2,
        "Accuracy across all examples hides failure on both ambiguous requests. A useful clarification still requires a separate check.",
      ),
    ],
    `13 unchanged matches + ${x} corrected labels`,
  ],
  "The original ambiguous messages describe disconnection and resetting without identifying a product. The alternative labels are hypothetical. A new production classifier would need its own evaluation.",
  "data/classifier_golden.csv",
);
add(
  4,
  "rank",
  "First hit and order",
  "What does the first hit hide?",
  "Five distinct sections include a weak match and a strong match. Reorder them without changing the relevance labels.",
  ill,
  [
    ["Weak match position", 1, 1, 3],
    ["Strong match position", 5, 4, 5],
  ],
  (a, b) => {
    const s = 1 / Math.log2(a + 1) + 2 / Math.log2(b + 1),
      max = 2 + 1 / Math.log2(3);
    return [
      tiles(5, (i) => [
        i === a || i === b ? "rel in" : "",
        i === a ? "+1" : i === b ? "+2" : "0",
      ]) +
        desc(
          "Entries are relevance grades in rank order. Earlier results receive more weight.",
        ),
      [
        [
          "Reciprocal rank",
          (1 / a).toFixed(3),
          "1 / " + a,
          "The first relevant passage determines this score. Move the second one and the score stays fixed.",
        ],
        [
          "nDCG@5",
          (s / max).toFixed(3),
          "Linear gains",
          "The rank discount rewards a stronger source arriving sooner. Graded judgments require more labeling work.",
        ],
        rate("Recall", 2, 2, "The top five always contain both sources."),
      ],
      `DCG ${s.toFixed(3)} / ideal ${max.toFixed(3)}`,
    ];
  },
  "Mean reciprocal rank averages the first-hit score across queries. A query with no hit gets zero at the chosen depth. When the ideal ranking has zero gain, flag the case separately.",
  "beefcake/retrieval_metrics.py",
);
add(
  5,
  "uncertainty",
  "Small samples",
  "What does perfect recall leave uncertain?",
  "The saved test caught 22 out of 22 human-labeled failures. Try different sample sizes while keeping the observed recall perfect.",
  "Judge · Failure subset",
  [["Failures tested", 22, 1, 150]],
  (n) => {
    const low = n / (n + 1.96 ** 2);
    return [
      bars(
        ["Observed recall", "100%", 1],
        ["95% Wilson lower endpoint", pct(low), low, "purple"],
      ),
      [
        rate(
          "Recall",
          n,
          n,
          "The observed rate stays perfect for every sample size.",
        ),
        [
          "Lower endpoint",
          pct(low),
          "95% Wilson",
          "With independent observations, the lower endpoint rises as the sample grows. Shared question templates weaken that assumption.",
        ],
      ],
      `All ${n} caught · lower endpoint = ${n} / (${n} + 1.96²)`,
    ];
  },
  "This is a binomial sampling illustration. It does not quantify selection bias, repeated templates or rubric errors. The 112 course pairs use separate example, development and test splits.",
  "beefcake/evals.py",
);
add(
  7,
  "intervention",
  "Selecting a fix",
  "What is the smallest useful next test?",
  "Change the first piece of evidence that breaks down. Keep the requirement fixed and choose a layer to test before changing models.",
  ill,
  [
    [
      "First divergence",
      1,
      ["Source", "Search", "Reply", "Tool call", "Workflow", "Variability"],
    ],
  ],
  (i) => {
    const [fault, test, rule] = [
      [
        "Policy absent",
        "Repair sources",
        "Confirm that an approved answer exists before measuring retrieval.",
      ],
      [
        "Passage missing",
        "Test retrieval",
        "Locate the approved section and measure whether the bot saw it.",
      ],
      [
        "Rule ignored",
        "Clarify prompt",
        "Compare prompts using the same delivered passages and model.",
      ],
      [
        "Bad argument",
        "Validate inputs",
        "Verify the order ID and inspect the tool error before claiming success.",
      ],
      [
        "Lookup skipped",
        "Enforce order",
        "Require the eligibility check before a write.",
      ],
      [
        "Unstable result",
        "Repeat trials",
        "Compare sampling settings on reset runs. Measure cost and reliability.",
      ],
    ][i];
    return [
      flow(
        ["Observation", fault, "First known divergence."],
        ["Intervention", test, "One change at a time.", "", 1],
        ["Evidence", "Rerun cases", "Include past successes.", "", 6],
      ),
      [
        ["Next test", test, "Proposed change", rule],
        [
          "Improvement",
          "Unknown",
          "Awaiting evidence",
          "Only a measured comparison can establish a change in performance.",
        ],
      ],
      "Hold workload, rubric, grader and budgets fixed",
    ];
  },
  "If the system still fails with the right context, rules and valid tools, compare a different model. Monitor actual latency and cost. Promote solved incidents into regression cases.",
  "data/traces_v1.1.csv",
);
labs.sort((a, b) => a.group - b.group);

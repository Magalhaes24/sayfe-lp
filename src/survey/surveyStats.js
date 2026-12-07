// Calculations and exports for the survey admin page. Pure functions.
import { COPY, QUESTIONS } from "./surveyData";

const text = COPY.pt.questions;
export const labelOf = (id, code) =>
  code === undefined || code === null || !text[id].o[code] ? "" : [].concat(text[id].o[code]).join(", ");

export const share = (part, total) => (total ? part / total : 0);
export const percent = (value) => `${Math.round(value * 100)}%`;

// P5 splits who counts with estimated coverage from who needs confirmed data.
export const GROUPS = [
  { id: "", label: "Todos", test: () => true },
  { id: "decidir", label: "Usa estimativas para decidir", test: (r) => r.p5 === "decidir" },
  { id: "perguntar", label: "Estimativas só para ir perguntar", test: (r) => r.p5 === "perguntar" },
  { id: "nao-usaria", label: "Só confia em confirmados", test: (r) => r.p5 === "nao-usaria" }
];

export const EMPTY_FILTERS = { from: "", to: "", source: "", lang: "", profile: "", zone: "" };

// Local calendar day (YYYY-MM-DD) of an ISO date.
export function dayOf(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const two = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export function filterRows(rows, f) {
  return rows.filter((r) => {
    const day = dayOf(r.createdAt);
    return (
      (!f.from || day >= f.from) &&
      (!f.to || day <= f.to) &&
      (!f.source || r.source === f.source) &&
      (!f.lang || r.lang === f.lang) &&
      (!f.profile || r.p1 === f.profile) &&
      (!f.zone || (r.p3 || []).includes(f.zone))
    );
  });
}

// People who count for N_pot: everyone except "No" on question 1.
export const eligible = (rows) => rows.filter((r) => r.p1 !== "nao");

// Answers to the coverage question as it reads today; older wordings drop out.
const THRESHOLDS = QUESTIONS.find((q) => q.id === "p6").options;
export const rated = (rows) => eligible(rows).filter((r) => THRESHOLDS.includes(r.p6));

export const countAnswer = (rows, id, code) => rows.filter((r) => [].concat(r[id] ?? []).includes(code)).length;

// Who could have answered this question.
export const baseFor = (rows, id) => (id === "p1" ? rows : eligible(rows));

export function bySource(rows) {
  const map = new Map();
  rows.forEach((r) => {
    const item = map.get(r.source) || { source: r.source, total: 0, count: 0 };
    item.total += 1;
    if (r.p1 !== "nao") item.count += 1;
    map.set(r.source, item);
  });
  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

export function byDay(rows) {
  const map = new Map();
  rows.forEach((r) => {
    const day = dayOf(r.createdAt);
    if (day) map.set(day, (map.get(day) || 0) + 1);
  });
  return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
}

// F(C): share of people whose threshold is met at coverage C (0 to 1).
export function reached(rows, coverage) {
  const people = rated(rows);
  return share(people.filter((r) => r.p6 / 100 <= coverage + 1e-9).length, people.length);
}

// How many people chose each P6 threshold.
export function thresholds(rows) {
  const people = rated(rows);
  return THRESHOLDS.map((c) => ({ c, n: people.filter((r) => r.p6 === c).length }));
}

const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];

// Cumulative regression. Those who answered "none" join at zero coverage, so F(0)
// is their share; a log-logistic curve, fitted by maximum likelihood to the other
// five bands, covers the rest. The last band ("9 or 10") stays open, so only the
// 20, 40, 60 and 80% cuts shape the curve.
export function fitThresholds(rows) {
  const [none, ...counts] = thresholds(rows).map((t) => t.n);
  // Two parameters need answers in at least three bands.
  if (counts.filter(Boolean).length < 3) return null;
  const cuts = [0.2, 0.4, 0.6, 0.8];
  const curve = (mu, scale) => (c) => (c > 0 ? 1 / (1 + Math.exp(-(Math.log(c) - mu) / scale)) : 0);
  const loss = (mu, logScale) => {
    const f = curve(mu, Math.exp(logScale));
    const edges = [0, ...cuts.map(f), 1];
    return counts.reduce((sum, n, i) => sum - n * Math.log(Math.max(edges[i + 1] - edges[i], 1e-12)), 0);
  };

  // Pattern search: two parameters and a smooth, single-peaked likelihood.
  let best = [Math.log(0.4), Math.log(0.5)];
  let low = loss(...best);
  for (let step = 1, i = 0; step > 1e-7 && i < 5000; i += 1) {
    let moved = null;
    for (const [x, y] of DIRECTIONS) {
      const next = [best[0] + x * step, Math.max(-5, Math.min(3, best[1] + y * step))];
      const value = loss(...next);
      if (value < low - 1e-12) {
        low = value;
        moved = next;
      }
    }
    if (moved) best = moved;
    else step /= 2;
  }
  const [mu, logScale] = best;
  const scale = Math.exp(logScale);
  const base = curve(mu, scale);
  const zero = share(none, none + counts.reduce((sum, n) => sum + n, 0));
  // Coverage at which half the group is in: none needed if half answered "none".
  const half = (0.5 - zero) / (1 - zero);
  const median = half > 0 ? Math.exp(mu + scale * Math.log(half / (1 - half))) : 0;
  return { mu, scale, median, f: (c) => zero + (1 - zero) * base(c) };
}

// The critical mass model of the study: N = Npot × F((S + k·N) / M).
// F is the observed share unless a fitted curve is passed.
export function simulate(rows, { m, npot, s, k }, f = (c) => reached(rows, c)) {
  if (!(m > 0) || !(npot > 0) || s < 0 || k < 0 || !rated(rows).length) return null;
  const coverage = (n, seeds) => Math.min((seeds + k * n) / m, 1);
  const next = (n, seeds) => Math.floor(npot * f(coverage(n, seeds)) + 1e-9);

  // From a starting base, users bring menus until it stops growing.
  const settle = (seeds, from = 0) => {
    let n = from;
    for (let i = 0; i < 10000; i += 1) {
      const after = next(n, seeds);
      if (after <= n) break;
      n = after;
    }
    return n;
  };

  const start = next(0, s);
  const stable = settle(s);

  // Critical mass: the first base above the resting point that grows by itself.
  let critical = null;
  for (let n = stable + 1; n <= npot; n += 1) {
    if (next(n, s) > n) {
      critical = n;
      break;
    }
  }

  // Where the base comes to rest once past the tipping point.
  const upper = critical === null ? null : settle(s, critical);

  // Fewest seeded menus that lift the resting point.
  let seeds = null;
  for (let more = Math.floor(s) + 1; more <= m; more += 1) {
    if (settle(more) > stable) {
      seeds = more;
      break;
    }
  }

  const steps = [0, 0.1, 0.25, 0.5, 0.75, 1].map((f) => {
    const n = Math.round(npot * f);
    return { n, coverage: coverage(n, s), next: next(n, s) };
  });

  return { start, stable, critical, upper, seeds, coverage: coverage(stable, s), steps, next: (n) => next(n, s) };
}

const COLUMNS = ["createdAt", "source", "lang", ...QUESTIONS.map((q) => q.id)];

function readable(row, id) {
  if (!QUESTIONS.some((q) => q.id === id)) return row[id] ?? "";
  return [].concat(row[id] ?? []).map((code) => labelOf(id, code)).join(" | ");
}

const coded = (row, id) => (Array.isArray(row[id]) ? row[id].join("|") : row[id] ?? "");

// A leading = + - @ would run as a formula in a spreadsheet.
const cell = (value) => `"${String(value).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;

export function toCsv(rows, { labels = false, separator = "," } = {}) {
  const head = COLUMNS.map((id) => {
    const index = QUESTIONS.findIndex((q) => q.id === id);
    return labels && index >= 0 ? `P${index + 1}. ${text[id].q}` : id;
  });
  const lines = rows.map((row) =>
    COLUMNS.map((id) => cell(labels ? readable(row, id) : coded(row, id))).join(separator)
  );
  return [head.map(cell).join(separator), ...lines].join("\r\n");
}

// The sheet for Excel: one response per line, P1 to P6 as numbered on screen,
// then where the link came from, the language and the date and time.
export function toSheet(rows) {
  const two = (n) => String(n).padStart(2, "0");
  const stampOf = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return `${dayOf(iso)} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`;
  };
  // Only the main label: "Arredores de Lisboa", without the list of places.
  const answer = (row, id) =>
    [].concat(row[id] ?? []).map((code) => (text[id].o[code] === undefined ? String(code) : [].concat(text[id].o[code])[0])).join(" | ");
  return [
    [...QUESTIONS.map((_, i) => `P${i + 1}`), "Origem", "Língua", "Data e hora"],
    ...rows.map((row) => [...QUESTIONS.map((q) => answer(row, q.id)), row.source ?? "", row.lang ?? "", stampOf(row.createdAt)])
  ];
}

export function toJson(rows, filters) {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      filters,
      total: rows.length,
      questions: QUESTIONS.map((q) => ({
        id: q.id,
        question: text[q.id].q,
        options: q.options.map((code) => ({ code, label: labelOf(q.id, code) }))
      })),
      responses: rows
    },
    null,
    2
  );
}

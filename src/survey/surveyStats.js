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
  const people = eligible(rows);
  return share(people.filter((r) => r.p6 / 100 <= coverage + 1e-9).length, people.length);
}

// The critical mass model of the study: N = Npot × F((S + k·N) / M).
export function simulate(rows, { m, npot, s, k }) {
  if (!(m > 0) || !(npot > 0) || s < 0 || k < 0 || !eligible(rows).length) return null;
  const coverage = (n, seeds) => Math.min((seeds + k * n) / m, 1);
  const next = (n, seeds) => Math.floor(npot * reached(rows, coverage(n, seeds)) + 1e-9);

  // Starting from nobody, users bring menus until the base stops growing.
  const settle = (seeds) => {
    let n = 0;
    for (let i = 0; i < 1000; i += 1) {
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

  return { start, stable, critical, seeds, coverage: coverage(stable, s), steps };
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

import { filterRows, EMPTY_FILTERS, reached, simulate, toCsv } from "./surveyStats";

// The worked example of the study: 10% / 20% / 30% / 25% / 15% across the P6 steps.
const rows = [[10, 2], [25, 4], [50, 6], [75, 5], [90, 3]].flatMap(([p6, n]) =>
  Array.from({ length: n }, () => ({ p1: "alergia", p3: ["sul"], p6, source: "a", lang: "pt", createdAt: "2026-12-02T10:00:00Z" }))
);
const zone = { m: 100, npot: 1000, k: 0.02 };

test("F(C) accumulates the thresholds", () => {
  expect(reached(rows, 0.3)).toBeCloseTo(0.3);
  expect(reached(rows.concat({ p1: "nao" }), 0.5)).toBeCloseTo(0.6);
});

test("matches the study's example", () => {
  const result = simulate(rows, { ...zone, s: 30 });
  expect(result.start).toBe(300);
  expect(result.stable).toBe(300);
  expect(result.critical).toBeNull();
  expect(result.seeds).toBe(44);
});

test("never takes off without seeded menus", () => {
  const result = simulate(rows, { ...zone, s: 0 });
  expect(result.stable).toBe(0);
  expect(result.critical).toBeNull();
});

test("finds a tipping point when users bring many menus", () => {
  const result = simulate(rows, { m: 100, npot: 1000, s: 0, k: 0.2 });
  expect(result.stable).toBe(0);
  expect(result.critical).toBe(50);
});

test("filters and exports", () => {
  expect(filterRows(rows, { ...EMPTY_FILTERS, zone: "ilhas" })).toHaveLength(0);
  const csv = toCsv([{ source: "=x", lang: "pt", p1: "alergia", p3: ["sul", "ilhas"] }]);
  expect(csv).toContain('"\'=x"');
  expect(csv).toContain('"sul|ilhas"');
});

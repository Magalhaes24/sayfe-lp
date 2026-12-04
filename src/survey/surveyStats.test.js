import { filterRows, EMPTY_FILTERS, fitThresholds, reached, simulate, thresholds, toCsv } from "./surveyStats";

// 10% / 20% / 30% / 25% / 15% across the five bands of P6 above "none".
const rows = [[20, 2], [40, 4], [60, 6], [80, 5], [100, 3]].flatMap(([p6, n]) =>
  Array.from({ length: n }, () => ({ p1: "alergia", p3: ["sul"], p6, source: "a", lang: "pt", createdAt: "2026-12-02T10:00:00Z" }))
);
const zone = { m: 100, npot: 1000, k: 0.02 };

test("F(C) accumulates the thresholds", () => {
  expect(reached(rows, 0.4)).toBeCloseTo(0.3);
  expect(reached(rows.concat({ p1: "nao" }, { p1: "alergia", p6: 25 }), 0.6)).toBeCloseTo(0.6);
});

test("finds the resting point and the menus needed to leave it", () => {
  const result = simulate(rows, { ...zone, s: 30 });
  expect(result.start).toBe(100);
  expect(result.stable).toBe(100);
  expect(result.critical).toBeNull();
  expect(result.seeds).toBe(38);
});

test("never takes off without seeded menus", () => {
  const result = simulate(rows, { ...zone, s: 0 });
  expect(result.stable).toBe(0);
  expect(result.critical).toBeNull();
});

test("finds a tipping point when users bring many menus", () => {
  const result = simulate(rows, { m: 100, npot: 1000, s: 0, k: 0.2 });
  expect(result.stable).toBe(0);
  expect(result.critical).toBe(200);
});

test("fits a cumulative curve close to the observed shares", () => {
  expect(thresholds(rows).map((t) => t.n)).toEqual([0, 2, 4, 6, 5, 3]);
  const fit = fitThresholds(rows);
  expect(fit.f(0)).toBe(0);
  [0.2, 0.4, 0.6, 0.8].forEach((c) => expect(Math.abs(fit.f(c) - reached(rows, c))).toBeLessThan(0.08));
  expect(fit.f(fit.median)).toBeCloseTo(0.5);
  expect(fitThresholds(rows.filter((r) => r.p6 <= 40))).toBeNull();
});

test("counts those who need no coverage at all", () => {
  const none = Array.from({ length: 5 }, () => ({ ...rows[0], p6: 0 }));
  const all = rows.concat(none);
  expect(reached(all, 0)).toBeCloseTo(0.2);
  const fit = fitThresholds(all);
  expect(fit.f(0)).toBeCloseTo(0.2);
  expect(fit.f(fit.median)).toBeCloseTo(0.5);
});

test("reports where the base rests after the tipping point", () => {
  const result = simulate(rows, { m: 100, npot: 1000, s: 0, k: 0.2 });
  expect(result.upper).toBeGreaterThan(result.critical);
  expect(result.next(result.upper)).toBe(result.upper);
});

test("filters and exports", () => {
  expect(filterRows(rows, { ...EMPTY_FILTERS, zone: "ilhas" })).toHaveLength(0);
  const csv = toCsv([{ source: "=x", lang: "pt", p1: "alergia", p3: ["sul", "ilhas"] }]);
  expect(csv).toContain('"\'=x"');
  expect(csv).toContain('"sul|ilhas"');
});

/**
 * @jest-environment node
 */
import { TextEncoder } from "util";

global.TextEncoder = TextEncoder;
const { toXlsx } = require("./xlsx");
const { toSheet } = require("./surveyStats");

const rows = [
  { p1: "intolerancia", p2: "4-8", p3: ["lisboa", "lisboa-arredores"], p5: "decidir", p6: 40, p7: "recompensa", source: "direto", lang: "pt", createdAt: "2026-12-03T14:04:32.312Z" },
  { p1: "nao", source: "site", lang: "en", createdAt: "2026-12-03T12:00:26.099Z" }
];

test("one response per line, P1 to P6, the date and time last", () => {
  const sheet = toSheet(rows);
  expect(sheet[0]).toEqual(["P1", "P2", "P3", "P4", "P5", "P6", "Origem", "Língua", "Data e hora"]);
  expect(sheet[1].slice(0, 6)).toEqual([
    "Sim, intolerância", "4 a 8 vezes", "Cidade de Lisboa | Arredores de Lisboa",
    "Para decidir onde comer", "3 ou 4", "Faria, se ganhasse algo em troca: conquistas, níveis de contribuidor ou destaque na comunidade"
  ]);
  expect(sheet[1][8]).toMatch(/^2026-12-03 \d\d:04:32$/);
  expect(sheet[2].slice(0, 2)).toEqual(["Não", ""]);
});

test("writes a zip that Excel can open", () => {
  const bytes = toXlsx(toSheet(rows));
  expect(String.fromCharCode(bytes[0], bytes[1])).toBe("PK");
  if (process.env.XLSX_OUT) require("fs").writeFileSync(process.env.XLSX_OUT, bytes);
});

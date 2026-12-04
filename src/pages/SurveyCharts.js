// Charts for the critical mass tab, drawn as plain SVG.
import React, { useState } from "react";

const OBSERVED = "#3d8a57";
const FITTED = "#5b4bc4";
const GRID = "rgba(31, 42, 34, 0.1)";
const REFERENCE = "#8a968e";

const W = 480;
const H = 300;
const BOX = { left: 52, right: 22, top: 18, bottom: 42 };
const INNER_W = W - BOX.left - BOX.right;
const INNER_H = H - BOX.top - BOX.bottom;
const TICKS = [0, 0.25, 0.5, 0.75, 1];

export const count = (n) => Number(n).toLocaleString("pt-PT");
const pct = (v) => `${Math.round(v * 100)}%`;

const px = (share) => BOX.left + share * INNER_W;
const py = (share) => BOX.top + (1 - share) * INNER_H;

function Axes({ x, y, xTicks = TICKS, xLabel }) {
  return (
    <g>
      {TICKS.map((t) => (
        <g key={t}>
          <line x1={BOX.left} x2={W - BOX.right} y1={py(t)} y2={py(t)} stroke={GRID} />
          <text x={BOX.left - 8} y={py(t) + 4} textAnchor="end">{y(t)}</text>
        </g>
      ))}
      {xTicks.map((t) => (
        <text key={t} x={px(t)} y={H - BOX.bottom + 16} textAnchor="middle">{x(t)}</text>
      ))}
      <text x={BOX.left + INNER_W / 2} y={H - 6} textAnchor="middle">{xLabel}</text>
    </g>
  );
}

function Legend({ items }) {
  return (
    <ul className="asv-legend">
      {items.map(({ label, mark }) => (
        <li key={label}>
          <svg viewBox="0 0 22 12" style={{ width: 22, height: 12 }} aria-hidden="true">{mark}</svg>
          {label}
        </li>
      ))}
    </ul>
  );
}

const lineMark = (color, dashed) => (
  <line x1="1" x2="21" y1="6" y2="6" stroke={color} strokeWidth="2" strokeDasharray={dashed ? "4 3" : undefined} />
);

// A plot on a 0 to 1 square with a crosshair that follows the pointer.
function Plot({ label, readout, children, ...axes }) {
  const [at, setAt] = useState(null);
  const move = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (((event.clientX - box.left) / box.width) * W - BOX.left) / INNER_W;
    setAt(Math.max(0, Math.min(1, share)));
  };
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)}>
        <Axes {...axes} />
        {children}
        {at !== null && <line x1={px(at)} x2={px(at)} y1={BOX.top} y2={py(0)} stroke={REFERENCE} />}
      </svg>
      <p className="asv-readout">{at === null ? "" : readout(at)}</p>
    </>
  );
}

const path = (points) => points.map(([x, y], i) => `${i ? "L" : "M"}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join(" ");
const sample = (f, steps = 480) => Array.from({ length: steps + 1 }, (_, i) => [i / steps, f(i / steps)]);

// 40 is the answer "3 or 4" of ten restaurants.
const band = (c) => (c === 0 ? "Nenhum" : `${c / 10 - 1}-${c / 10}`);

export function ThresholdHistogram({ data }) {
  const total = data.reduce((sum, d) => sum + d.n, 0);
  const most = Math.max(1, ...data.map((d) => d.n));
  const slot = INNER_W / data.length;
  const width = Math.min(44, slot - 12);
  return (
    <figure className="asv-chart">
      <figcaption>Histograma: restaurantes a verde necessários (P6)</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Respostas por limiar: ${data.map((d) => `${band(d.c)}: ${d.n}`).join(", ")}`}>
        <line x1={BOX.left} x2={W - BOX.right} y1={py(0)} y2={py(0)} stroke={REFERENCE} />
        {data.map((d, i) => {
          const x = BOX.left + slot * i + (slot - width) / 2;
          const height = (d.n / most) * (INNER_H - 16);
          const top = py(0) - height;
          const r = Math.min(4, height);
          return (
            <g key={d.c}>
              <title>{`${band(d.c)}: ${d.n} de ${total}`}</title>
              <rect x={BOX.left + slot * i} y={BOX.top} width={slot} height={INNER_H} fill="transparent" />
              {d.n > 0 && (
                <path
                  fill={OBSERVED}
                  d={`M${x} ${py(0)}V${top + r}Q${x} ${top} ${x + r} ${top}H${x + width - r}Q${x + width} ${top} ${x + width} ${top + r}V${py(0)}Z`}
                />
              )}
              <text className="asv-chart__value" x={x + width / 2} y={top - 6} textAnchor="middle">
                {d.n} ({pct(total ? d.n / total : 0)})
              </text>
              <text x={x + width / 2} y={H - BOX.bottom + 16} textAnchor="middle">{band(d.c)}</text>
            </g>
          );
        })}
        <text x={BOX.left + INNER_W / 2} y={H - 6} textAnchor="middle">Restaurantes a verde, em 10</text>
      </svg>
    </figure>
  );
}

export function CumulativeChart({ observed, fit }) {
  const dots = [0, 0.2, 0.4, 0.6, 0.8, 1];
  return (
    <figure className="asv-chart">
      <figcaption>Curva cumulativa F(C)</figcaption>
      <Legend
        items={[
          { label: "Observado", mark: lineMark(OBSERVED) },
          ...(fit ? [{ label: "Regressão", mark: lineMark(FITTED) }] : [])
        ]}
      />
      <Plot
        label="Parte do grupo com o limiar atingido, por cobertura"
        x={pct}
        y={pct}
        xLabel="Cobertura C"
        readout={(c) => `Cobertura ${pct(c)}: observado ${pct(observed(c))}${fit ? `, regressão ${pct(fit.f(c))}` : ""}`}
      >
        <path d={path(sample(observed))} fill="none" stroke={OBSERVED} strokeWidth="2" />
        {fit && <path d={path(sample(fit.f))} fill="none" stroke={FITTED} strokeWidth="2" />}
        {dots.map((c) => (
          <circle key={c} cx={px(c)} cy={py(observed(c))} r="4.5" fill={OBSERVED} stroke="#fff" strokeWidth="2" />
        ))}
      </Plot>
    </figure>
  );
}

// Shape says which point it is; colour says which curve it came from.
const SHAPES = {
  stable: (x, y, color) => <circle cx={x} cy={y} r="5.5" fill={color} stroke="#fff" strokeWidth="2" />,
  critical: (x, y, color) => <path d={`M${x} ${y - 8}L${x + 8} ${y}L${x} ${y + 8}L${x - 8} ${y}Z`} fill="#fff" stroke={color} strokeWidth="2.5" />,
  upper: (x, y, color) => <rect x={x - 5.5} y={y - 5.5} width="11" height="11" fill={color} stroke="#fff" strokeWidth="2" />
};

const POINTS = [["stable", "Estabiliza"], ["critical", "Massa crítica"], ["upper", "Base depois de a passar"]];

export function MassChart({ npot, observed, fitted }) {
  const curves = [
    { label: "Observado", color: OBSERVED, result: observed },
    ...(fitted ? [{ label: "Regressão", color: FITTED, result: fitted }] : [])
  ];
  const people = (share) => Math.round(share * npot);
  const short = (t) => count(people(t));
  return (
    <figure className="asv-chart">
      <figcaption>Base seguinte em função da base atual</figcaption>
      <Legend
        items={[
          ...curves.map((c) => ({ label: c.label, mark: lineMark(c.color) })),
          { label: "N seguinte = N", mark: lineMark(REFERENCE, true) },
          ...POINTS.map(([key, label]) => ({ label, mark: SHAPES[key](11, 6, "#4d6155") }))
        ]}
      />
      <Plot
        label="Utilizadores no passo seguinte em função dos utilizadores atuais"
        x={short}
        y={short}
        xLabel="Utilizadores agora (N)"
        readout={(t) => `N = ${count(people(t))}: ${curves.map((c) => `${c.label.toLowerCase()} ${count(c.result.next(people(t)))}`).join(", ")}`}
      >
        <path d={path([[0, 0], [1, 1]])} fill="none" stroke={REFERENCE} strokeWidth="1.5" strokeDasharray="5 4" />
        {curves.map((c) => (
          <path key={c.label} d={path(sample((t) => c.result.next(t * npot) / npot))} fill="none" stroke={c.color} strokeWidth="2" />
        ))}
        {curves.map((c) =>
          POINTS.filter(([key]) => c.result[key] !== null).map(([key, label]) => (
            <g key={`${c.label}-${key}`}>
              <title>{`${label} (${c.label.toLowerCase()}): ${count(c.result[key])}`}</title>
              {SHAPES[key](px(c.result[key] / npot), py(c.result[key] / npot), c.color)}
            </g>
          ))
        )}
      </Plot>
      <p className="asv-note">
        Onde a curva passa acima da linha tracejada, a base cresce; abaixo, encolhe. A massa crítica é o
        ponto a partir do qual volta a crescer sozinha.
      </p>
    </figure>
  );
}

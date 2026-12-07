// Survey results: filters, summary, every response, the critical mass
// calculator and exports. Data and deletion come from AdminSurvey.js.
import React, { useMemo, useState } from "react";
import { QUESTIONS, COPY, SITE_LINK, SURVEY_URL } from "../survey/surveyData";
import {
  EMPTY_FILTERS, GROUPS, baseFor, byDay, bySource, countAnswer, eligible, filterRows,
  fitThresholds, labelOf, percent, rated, reached, share, simulate, thresholds, toCsv, toJson, toSheet
} from "../survey/surveyStats";
import { toXlsx } from "../survey/xlsx";
import { CumulativeChart, MassChart, ThresholdHistogram, count } from "./SurveyCharts";
import ConfirmDialog from "../components/ConfirmDialog";
import "./AdminSurvey.css";

const text = COPY.pt.questions;
const PAGE = 25;
const TABS = [["resumo", "Resumo"], ["respostas", "Respostas"], ["massa", "Massa crítica"], ["ligacoes", "Ligações"]];

function save(content, name, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

const stamp = () => new Date().toISOString().slice(0, 10);
const when = (iso) => (iso ? new Date(iso).toLocaleString("pt-PT", { dateStyle: "short", timeStyle: "short" }) : "");

function Select({ label, value, onChange, options }) {
  return (
    <label className="asv-field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
}

const Bar = ({ value }) => (
  <span className="asv-bar" aria-hidden="true"><span style={{ width: `${value * 100}%` }} /></span>
);

function Summary({ rows }) {
  const people = eligible(rows);
  const days = byDay(rows).slice(0, 30);
  const most = Math.max(1, ...days.map((d) => d[1]));
  return (
    <>
      <dl className="asv-stats">
        <div><dt>Respostas</dt><dd>{rows.length}</dd></div>
        <div><dt>Contam para N_pot</dt><dd>{people.length}</dd></div>
        <div><dt>Usariam estimativas para decidir</dt><dd>{percent(share(countAnswer(people, "p5", "decidir"), people.length))}</dd></div>
        <div><dt>Dispostos a fotografar</dt><dd>{percent(share(people.filter((r) => r.p7 !== "nao").length, people.length))}</dd></div>
      </dl>

      <section className="asv-card">
        <h2>Curva F(C): parte das pessoas com o limiar atingido</h2>
        <table>
          <thead>
            <tr><th>Cobertura</th>{GROUPS.map((g) => <th key={g.id}>{g.label} ({rated(rows).filter(g.test).length})</th>)}</tr>
          </thead>
          <tbody>
            {QUESTIONS.find((q) => q.id === "p6").options.map((c) => (
              <tr key={c}>
                <td>{c}%</td>
                {GROUPS.map((g) => {
                  const v = reached(people.filter(g.test), c / 100);
                  return <td key={g.id}>{percent(v)}<Bar value={v} /></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="asv-note">Quem só confia em confirmados compara-se com a cobertura verificada (C_v).</p>
      </section>

      {QUESTIONS.map((q, index) => {
        const base = baseFor(rows, q.id);
        return (
          <section className="asv-card" key={q.id}>
            <h2>P{index + 1}. {text[q.id].q}</h2>
            <table>
              <thead><tr><th>Resposta</th><th>N</th><th>%</th></tr></thead>
              <tbody>
                {q.options.map((o) => {
                  const n = countAnswer(base, q.id, o);
                  return (
                    <tr key={o}>
                      <td>{labelOf(q.id, o)}<Bar value={share(n, base.length)} /></td>
                      <td>{n}</td>
                      <td>{percent(share(n, base.length))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        );
      })}

      <section className="asv-card">
        <h2>Respostas por dia (últimos 30 com respostas)</h2>
        <table>
          <thead><tr><th>Dia</th><th>Respostas</th></tr></thead>
          <tbody>
            {days.map(([day, n]) => <tr key={day}><td>{day}<Bar value={n / most} /></td><td>{n}</td></tr>)}
          </tbody>
        </table>
      </section>
    </>
  );
}

function Responses({ rows, onDelete }) {
  const [page, setPage] = useState(0);
  const [oldest, setOldest] = useState(false);
  const [open, setOpen] = useState("");
  const [picked, setPicked] = useState([]);
  const [asking, setAsking] = useState(false);

  const sorted = oldest ? [...rows].reverse() : rows;
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE));
  const current = Math.min(page, pages - 1);
  const shown = sorted.slice(current * PAGE, (current + 1) * PAGE);
  // Rows hidden by a filter are never deleted by accident.
  const selected = picked.filter((id) => rows.some((r) => r.id === id));
  const allShown = shown.length > 0 && shown.every((r) => selected.includes(r.id));
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <section className="asv-card">
      <div className="asv-bar-row">
        <button className="admin-refresh" onClick={() => setOldest((v) => !v)}>
          {oldest ? "Mais antigas primeiro" : "Mais recentes primeiro"}
        </button>
        <button className="logout-btn" disabled={!selected.length} onClick={() => setAsking(true)}>
          Apagar selecionadas ({selected.length})
        </button>
      </div>
      <table>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                aria-label="Selecionar as desta página"
                checked={allShown}
                onChange={() => {
                  const ids = shown.map((r) => r.id);
                  setPicked((p) => (allShown ? p.filter((x) => !ids.includes(x)) : Array.from(new Set([...p, ...ids]))));
                }}
              />
            </th>
            <th>Data</th><th>Origem</th><th>Perfil</th><th>Zonas</th><th>Verdes em 10</th><th />
          </tr>
        </thead>
        <tbody>
          {shown.map((r) => (
            <React.Fragment key={r.id}>
              <tr>
                <td><input type="checkbox" aria-label={`Selecionar resposta de ${when(r.createdAt)}`} checked={selected.includes(r.id)} onChange={() => toggle(r.id)} /></td>
                <td>{when(r.createdAt)}</td>
                <td>{r.source}</td>
                <td>{labelOf("p1", r.p1)}</td>
                <td>{(r.p3 || []).map((z) => [].concat(text.p3.o[z])[0]).join(", ")}</td>
                <td>{r.p6 === undefined ? "" : [].concat(text.p6.o[r.p6] || `${r.p6}% (versão antiga)`)[0]}</td>
                <td>
                  <button className="asv-link" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? "" : r.id)}>
                    {open === r.id ? "Fechar" : "Ver"}
                  </button>
                </td>
              </tr>
              {open === r.id && (
                <tr>
                  <td colSpan={7}>
                    <dl className="asv-detail">
                      {QUESTIONS.filter((q) => r[q.id] !== undefined).map((q) => (
                        <div key={q.id}>
                          <dt>{text[q.id].q}</dt>
                          <dd>{[].concat(r[q.id]).map((c) => labelOf(q.id, c)).join("; ")}</dd>
                        </div>
                      ))}
                      <div><dt>Língua</dt><dd>{r.lang}</dd></div>
                    </dl>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
      <div className="asv-bar-row">
        <button className="admin-refresh" disabled={current === 0} onClick={() => setPage(current - 1)}>Anterior</button>
        <span>Página {current + 1} de {pages}</span>
        <button className="admin-refresh" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Seguinte</button>
      </div>
      <ConfirmDialog
        open={asking}
        title="Apagar respostas"
        message={`Vai apagar ${selected.length} resposta(s) para sempre. Não há forma de as recuperar.`}
        confirmLabel="Apagar"
        cancelLabel="Cancelar"
        onCancel={() => setAsking(false)}
        onConfirm={() => {
          setAsking(false);
          onDelete(selected);
          setPicked([]);
        }}
      />
    </section>
  );
}

const OUTCOMES = [
  ["start", "Utilizadores no arranque", ""],
  ["stable", "Base onde estabiliza", ""],
  ["critical", "Massa crítica seguinte", "não há"],
  ["upper", "Base depois de a passar", "não há"],
  ["seeds", "Menus a semear para subir", "não sobe"]
];

function Mass({ rows }) {
  const [group, setGroup] = useState("decidir");
  const [form, setForm] = useState({ m: "", npot: "", s: "", k: "" });
  const people = rated(rows).filter(GROUPS.find((g) => g.id === group).test);
  const complete = Object.values(form).every((v) => v !== "");
  const values = Object.fromEntries(Object.entries(form).map(([key, v]) => [key, Number(String(v).replace(",", "."))]));
  const fit = fitThresholds(people);
  const result = complete ? simulate(people, values) : null;
  const fitted = result && fit ? simulate(people, values, fit.f) : null;
  const field = (key, label) => (
    <label className="asv-field">
      <span>{label}</span>
      <input inputMode="decimal" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  return (
    <section className="asv-card">
      <p>
        Escolha uma zona nos filtros e um grupo. Os dois primeiros gráficos usam as {people.length} respostas
        do grupo; para os pontos de massa crítica, preencha os dados da zona. Para «só confia em
        confirmados», ponha em S os restaurantes verificados e k = 0.
      </p>
      <div className="asv-filters">
        <Select label="Grupo (P5)" value={group} onChange={setGroup} options={GROUPS.map((g) => [g.id, g.label])} />
      </div>

      {!people.length && <p role="status">Este grupo ainda não tem respostas com estes filtros.</p>}
      {people.length > 0 && (
        <>
          <div className="asv-charts">
            <ThresholdHistogram data={thresholds(people)} />
            <CumulativeChart observed={(c) => reached(people, c)} fit={fit} />
          </div>
          <p className="asv-note">
            {fit
              ? `Curva ajustada: regressão cumulativa log-logística. Metade do grupo tem o limiar atingido com ${percent(fit.median)} de cobertura.`
              : "A curva ajustada precisa de respostas em pelo menos 3 dos 5 limiares."}
            {people.length < 30 && " Com menos de 30 respostas, leia os dois gráficos com muita reserva."}
          </p>
        </>
      )}

      <h2>Pontos de massa crítica</h2>
      <div className="asv-filters">
        {field("m", "M, restaurantes na zona")}
        {field("npot", "N_pot, pessoas")}
        {field("s", "S, menus semeados")}
        {field("k", "k, menus por utilizador")}
      </div>
      {!complete && <p className="asv-note">Preencha os quatro valores.</p>}
      {complete && !result && <p role="status">Sem resultado: confirme que M e N_pot são maiores que zero e que há respostas.</p>}
      {result && (
        <>
          <MassChart npot={values.npot} observed={result} fitted={fitted} />
          <table>
            <thead><tr><th /><th>Observado</th>{fitted && <th>Curva ajustada</th>}</tr></thead>
            <tbody>
              {OUTCOMES.map(([key, label, none]) => (
                <tr key={key}>
                  <td>{label}</td>
                  <td>{result[key] === null ? none : count(result[key])}</td>
                  {fitted && <td>{fitted[key] === null ? none : count(fitted[key])}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          <h2>Passo a passo (observado)</h2>
          <table>
            <thead><tr><th>N</th><th>Cobertura</th><th>N seguinte</th><th>Leitura</th></tr></thead>
            <tbody>
              {result.steps.map((s) => (
                <tr key={s.n}>
                  <td>{s.n}</td><td>{percent(s.coverage)}</td><td>{s.next}</td>
                  <td>{s.next > s.n ? "cresce" : s.next < s.n ? "encolhe" : "estabiliza"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="asv-note">Modelo do estudo, sem restaurantes que ponham fotografias (R). Serve para ordens de grandeza.</p>
        </>
      )}
    </section>
  );
}

function Links({ rows }) {
  const [name, setName] = useState("");
  const [copied, setCopied] = useState("");
  const slug = name
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32);
  const url = slug ? `${SURVEY_URL}?c=${slug}` : "";
  const copy = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
    } catch (error) {
      setCopied("");
    }
  };

  return (
    <>
      <section className="asv-card">
        <h2>Criar uma ligação para uma comunidade</h2>
        <label className="asv-field">
          <span>Nome da comunidade</span>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        {url && (
          <p>
            <code>{url}</code>{" "}
            <button className="admin-refresh" onClick={() => copy(url)}>{copied === url ? "Copiada" : "Copiar"}</button>
          </p>
        )}
      </section>
      <section className="asv-card">
        <h2>Respostas por ligação</h2>
        <table>
          <thead><tr><th>Ligação</th><th>Respostas</th><th>Contam</th></tr></thead>
          <tbody>
            {bySource(rows).map((s) => <tr key={s.source}><td>{s.source}</td><td>{s.total}</td><td>{s.count}</td></tr>)}
          </tbody>
        </table>
        <p className="asv-note">
          «site» vem da própria landing page ({SITE_LINK}), «partilha» do botão no fim, «direto» sem parâmetro.
          As visitas à página estão em Analytics, só de quem aceitou a medição.
        </p>
      </section>
    </>
  );
}

export default function AdminSurveyView({ rows, status, onReload, onDelete, onBack, onAnalytics }) {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [tab, setTab] = useState("resumo");
  const set = (key) => (value) => setFilters((f) => ({ ...f, [key]: value }));
  const shown = useMemo(() => filterRows(rows, filters), [rows, filters]);
  const sources = Array.from(new Set(rows.map((r) => r.source))).sort();
  const options = (id) => QUESTIONS.find((q) => q.id === id).options.map((o) => [o, [].concat(text[id].o[o])[0]]);
  const filtered = Object.values(filters).some(Boolean);
  const name = `questionario-allercarte-${stamp()}`;
  const csv = (opts, suffix) => save("﻿" + toCsv(shown, opts), `${name}${suffix}.csv`, "text/csv;charset=utf-8");

  return (
    <main className="admin-dashboard asv">
      <div className="asv-head">
        <h1>Questionário</h1>
        <button className="admin-refresh" onClick={onBack}>Painel</button>
        <button className="admin-refresh" onClick={onAnalytics}>Analytics</button>
        <button className="admin-refresh" onClick={onReload}>Atualizar</button>
      </div>

      {status && <p role="status">{status}</p>}

      <div className="asv-filters">
        <label className="asv-field"><span>De</span><input type="date" value={filters.from} onChange={(e) => set("from")(e.target.value)} /></label>
        <label className="asv-field"><span>Até</span><input type="date" value={filters.to} onChange={(e) => set("to")(e.target.value)} /></label>
        <Select label="Origem" value={filters.source} onChange={set("source")} options={[["", "Todas"], ...sources.map((s) => [s, s])]} />
        <Select label="Perfil (P1)" value={filters.profile} onChange={set("profile")} options={[["", "Todos"], ...options("p1")]} />
        <Select label="Zona (P3)" value={filters.zone} onChange={set("zone")} options={[["", "Todas"], ...options("p3")]} />
        <Select label="Língua" value={filters.lang} onChange={set("lang")} options={[["", "Todas"], ["pt", "PT"], ["en", "EN"]]} />
      </div>

      <div className="asv-bar-row">
        <span>{shown.length} de {rows.length} respostas</span>
        {filtered && <button className="asv-link" onClick={() => setFilters(EMPTY_FILTERS)}>Limpar filtros</button>}
        <span className="asv-spacer" />
        <button className="admin-refresh" disabled={!shown.length} onClick={() => save(toXlsx(toSheet(shown), { widths: [22, 18, 30, 26, 12, 40, 12, 8, 20] }), `${name}.xlsx`, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")}>Excel</button>
        <button className="admin-refresh" disabled={!shown.length} onClick={() => csv({}, "")}>CSV com códigos</button>
        <button className="admin-refresh" disabled={!shown.length} onClick={() => save(toJson(shown, filters), `${name}.json`, "application/json")}>JSON</button>
      </div>

      <nav className="asv-tabs" aria-label="Vistas">
        {TABS.map(([id, label]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </nav>

      {!status && !shown.length && tab !== "ligacoes" && (
        <p>{rows.length ? "Nenhuma resposta com estes filtros." : "Ainda não há respostas."}</p>
      )}
      {tab === "resumo" && shown.length > 0 && <Summary rows={shown} />}
      {tab === "respostas" && shown.length > 0 && <Responses rows={shown} onDelete={onDelete} />}
      {tab === "massa" && shown.length > 0 && <Mass rows={shown} />}
      {tab === "ligacoes" && <Links rows={shown} />}
    </main>
  );
}

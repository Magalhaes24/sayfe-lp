// Survey results (npm start only): totals, where answers came from, each
// question, the coverage curve F(C) of the study and a CSV export.
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";
import { COPY, QUESTIONS, SURVEY_URL } from "../survey/surveyData";
import Seo from "../components/Seo";
import "./Admin.css";
import "./AdminSurvey.css";

const text = COPY.pt.questions;
const labelOf = (id, option) => [].concat(text[id].o[option]).join(", ");
const percent = (part, total) => (total ? `${Math.round((part / total) * 100)}%` : "0%");

function count(rows, id, option) {
  return rows.filter((row) => [].concat(row[id] ?? []).includes(option)).length;
}

function toCsv(rows) {
  const keys = ["createdAt", "source", "lang", ...QUESTIONS.map((q) => q.id)];
  const cell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const lines = rows.map((row) =>
    keys.map((key) => cell(Array.isArray(row[key]) ? row[key].join("|") : row[key])).join(",")
  );
  return [keys.join(","), ...lines].join("\n");
}

function Table({ title, rows, head }) {
  return (
    <section className="asv-card">
      <h2>{title}</h2>
      <table>
        <thead>
          <tr>{head.map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((cells) => (
            <tr key={cells[0]}>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default function AdminSurvey() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("A carregar.");
  const [zone, setZone] = useState("");

  const load = useCallback(async () => {
    setStatus("A carregar.");
    try {
      const snapshot = await getDocs(query(collection(db, "survey_responses"), orderBy("createdAt", "desc")));
      setRows(
        snapshot.docs.map((d) => {
          const data = d.data();
          return { ...data, createdAt: data.createdAt ? data.createdAt.toDate().toISOString() : "" };
        })
      );
      setStatus("");
    } catch (error) {
      setStatus(`Não foi possível ler as respostas (${error.code || error.message}). Confirme que as regras do Firestore foram publicadas.`);
    }
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        if (user) load();
        else navigate("/admin", { replace: true });
      }),
    [load, navigate]
  );

  const download = () => {
    const url = URL.createObjectURL(new Blob(["﻿" + toCsv(rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "questionario-allercarte.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const eligible = rows.filter((r) => r.p1 !== "nao");
  const inZone = zone ? eligible.filter((r) => (r.p3 || []).includes(zone)) : eligible;
  const confirmedOnly = inZone.filter((r) => r.p5 === "nao-usaria");
  const estimates = inZone.filter((r) => r.p5 === "decidir");
  const atOrBelow = (group, c) => percent(group.filter((r) => r.p6 <= c).length, group.length);
  const sources = Array.from(new Set(rows.map((r) => r.source))).sort();

  return (
    <main className="admin-dashboard asv">
      <Seo title="Questionário" canonicalPath="/admin/questionario" noindex />
      <div className="asv-head">
        <h1>Questionário</h1>
        <button className="admin-refresh" onClick={() => navigate("/admin/dashboard")}>Painel</button>
        <button className="admin-refresh" onClick={load}>Atualizar</button>
        <button className="admin-refresh" onClick={download} disabled={!rows.length}>Descarregar CSV</button>
      </div>

      <p>
        Ligação por comunidade: <code>{SURVEY_URL}?c=nome-da-comunidade</code>
      </p>
      {status && <p role="status">{status}</p>}
      {!status && !rows.length && <p>Ainda não há respostas.</p>}

      {rows.length > 0 && (
        <>
          <p>
            {rows.length} respostas, das quais {eligible.length} contam para N_pot (P1 diferente de «Não»).
          </p>

          <Table
            title="Origem"
            head={["Ligação", "Respostas", "Contam"]}
            rows={sources.map((s) => [
              s,
              rows.filter((r) => r.source === s).length,
              eligible.filter((r) => r.source === s).length
            ])}
          />

          <section className="asv-card">
            <label>
              Zona (P3){" "}
              <select value={zone} onChange={(e) => setZone(e.target.value)}>
                <option value="">Todas</option>
                {QUESTIONS[2].options.map((o) => (
                  <option key={o} value={o}>{labelOf("p3", o)}</option>
                ))}
              </select>
            </label>
          </section>

          <Table
            title={`Curva F(C): parte das pessoas com limiar atingido (${inZone.length} respostas)`}
            head={["Cobertura", "Todos", `Usa estimativas (${estimates.length})`, `Só confirmados (${confirmedOnly.length}, comparar com C_v)`]}
            rows={QUESTIONS[5].options.map((c) => [
              `${c}%`,
              atOrBelow(inZone, c),
              atOrBelow(estimates, c),
              atOrBelow(confirmedOnly, c)
            ])}
          />

          {QUESTIONS.map((q, index) => {
            const group = index === 0 ? (zone ? inZone : rows) : inZone;
            return (
              <Table
                key={q.id}
                title={`P${index + 1}. ${text[q.id].q}`}
                head={["Resposta", "N", "%"]}
                rows={q.options
                  .filter((o) => !(zone && q.id === "p1" && o === "nao"))
                  .map((o) => [labelOf(q.id, o), count(group, q.id, o), percent(count(group, q.id, o), group.length)])}
              />
            );
          })}
        </>
      )}
    </main>
  );
}

// Survey results (npm start only). Loads and deletes; the page itself is
// AdminSurveyView.js.
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, doc, getDocs, orderBy, query, writeBatch } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";
import Seo from "../components/Seo";
import AdminSurveyView from "./AdminSurveyView";
import "./Admin.css";

const COLLECTION = "survey_responses";

export default function AdminSurvey() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("A carregar.");

  const load = useCallback(async () => {
    setStatus("A carregar.");
    try {
      const snapshot = await getDocs(query(collection(db, COLLECTION), orderBy("createdAt", "desc")));
      setRows(
        snapshot.docs.map((d) => {
          const data = d.data();
          return { id: d.id, ...data, createdAt: data.createdAt ? data.createdAt.toDate().toISOString() : "" };
        })
      );
      setStatus("");
    } catch (error) {
      setStatus(`Não foi possível ler as respostas (${error.code || error.message}).`);
    }
  }, []);

  const remove = async (ids) => {
    setStatus("A apagar.");
    try {
      // A Firestore batch takes at most 500 writes.
      for (let i = 0; i < ids.length; i += 400) {
        const batch = writeBatch(db);
        ids.slice(i, i + 400).forEach((id) => batch.delete(doc(db, COLLECTION, id)));
        await batch.commit();
      }
      await load();
    } catch (error) {
      await load();
      setStatus(`Não foi possível apagar (${error.code || error.message}).`);
    }
  };

  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        if (user) load();
        else navigate("/admin", { replace: true });
      }),
    [load, navigate]
  );

  return (
    <>
      <Seo title="Questionário" canonicalPath="/admin/questionario" noindex />
      <AdminSurveyView
        rows={rows}
        status={status}
        onReload={load}
        onDelete={remove}
        onBack={() => navigate("/admin/dashboard")}
        onAnalytics={() => navigate("/admin/analytics")}
      />
    </>
  );
}

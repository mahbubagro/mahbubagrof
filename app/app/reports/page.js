"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest, getRole, getToken } from "../../../lib/api";
import { DEMO_TOKEN } from "../../../lib/demo";
import LoadingState from "../../../components/LoadingState";
import SearchableSelect from "../../../components/SearchableSelect";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
const dateValue = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export default function ReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [filtersReady, setFiltersReady] = useState(false);
  const [dataset, setDataset] = useState("visits");
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState("");
  const [error, setError] = useState("");
  const [role, setRole] = useState(null);
  const isDemo = role === "demo";

  useEffect(() => {
    const date = new Date();
    const start = new Date(date);
    start.setDate(date.getDate() - 30);
    const token = sessionStorage.getItem("mahbubagro-token") || "";
    setFrom(dateValue(start));
    setTo(dateValue(date));
    setRole(token === DEMO_TOKEN ? "demo" : getRole(token));
    setFiltersReady(true);
  }, []);

  useEffect(() => {
    if (role === null || !filtersReady) return;
    if (isDemo) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    apiRequest(`/reports/summary?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, getToken())
      .then((data) => { if (active) setSummary(data); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [from, to, filtersReady, isDemo, role]);

  async function download(path, key, filename) {
    setDownloading(key);
    setError("");
    try {
      const response = await fetch(`${API_URL}${path}`, { headers: { Authorization: `Bearer ${getToken()}` } });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.message || "ফাইল ডাউনলোড করা যায়নি");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDownloading("");
    }
  }

  const reportQuery = `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;

  return <main className="records-page">
    <header className="records-header"><Link href="/app/dashboard" className="back-link">← ড্যাশবোর্ড</Link><div className="records-title-row"><div><p className="eyebrow">ক্লিনিকের হিসাব</p><h1>রিপোর্ট ও ব্যাকআপ</h1><p className="muted">নির্বাচিত সময়ের কার্যক্রম দেখুন, Excel/CSV-তে নিন বা JSON ব্যাকআপ সংরক্ষণ করুন।</p></div></div></header>
    {isDemo && <div className="records-error" role="status">রিপোর্ট ও ডাউনলোড ডেমো মোডে উপলভ্য নয়। আসল ক্লিনিক অ্যাকাউন্টে লগইন করুন।</div>}
    {error && <div className="records-error" role="alert">{error}</div>}
    <section className="report-controls">
      <label className="field">শুরুর তারিখ<input type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} /></label>
      <label className="field">শেষ তারিখ<input type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} /></label>
    </section>
    {loading ? <LoadingState label="রিপোর্ট প্রস্তুত হচ্ছে..." compact /> : summary && <section className="report-stats">
      <article><span>ভিজিট</span><strong>{Number(summary.visits).toLocaleString("bn-BD")}</strong></article>
      <article><span>নতুন পশু</span><strong>{Number(summary.animals).toLocaleString("bn-BD")}</strong></article>
      <article><span>নতুন কেস</span><strong>{Number(summary.cases).toLocaleString("bn-BD")}</strong></article>
      <article><span>অ্যাপয়েন্টমেন্ট</span><strong>{Number(summary.appointments).toLocaleString("bn-BD")}</strong></article>
      <article><span>মোট ফি</span><strong>৳{Number(summary.fees).toLocaleString("bn-BD")}</strong></article>
      <article><span>পরিশোধ</span><strong>৳{Number(summary.paid).toLocaleString("bn-BD")}</strong></article>
    </section>}
    <section className="report-download-panel">
      <div><p className="eyebrow">রিপোর্ট ডাউনলোড</p><h2>আপনার দরকারি ফরম্যাট বেছে নিন</h2><p>Excel workbook-এ পশু, মালিক, কেস, ভিজিট ও অ্যাপয়েন্টমেন্টের আলাদা sheet থাকবে। CSV-তে একটি বেছে নেওয়া তালিকা থাকবে।</p></div>
      <label className="field report-dataset">CSV তালিকা<SearchableSelect value={dataset} onChange={(event) => setDataset(event.target.value)} ariaLabel="CSV তালিকা" options={[{ value: "visits", label: "ভিজিট" }, { value: "animals", label: "পশু" }, { value: "owners", label: "মালিক" }, { value: "cases", label: "কেস" }, { value: "appointments", label: "অ্যাপয়েন্টমেন্ট" }]} /></label>
      <div className="report-download-actions">
          <button className="primary-button" type="button" disabled={Boolean(downloading) || !role || isDemo} onClick={() => download(`/reports/export?format=xlsx&${reportQuery}`, "xlsx", "mahbubagro-report.xlsx")}>{downloading === "xlsx" ? "Excel তৈরি হচ্ছে..." : "↓ Excel (.xlsx)"}</button>
          <button className="secondary-button" type="button" disabled={Boolean(downloading) || !role || isDemo} onClick={() => download(`/reports/export?format=csv&dataset=${dataset}&${reportQuery}`, "csv", `${dataset}-report.csv`)}>{downloading === "csv" ? "CSV তৈরি হচ্ছে..." : "↓ CSV (.csv)"}</button>
      </div>
    </section>
    <section className="report-download-panel backup-panel">
      <div><p className="eyebrow">ডેટা সুরক্ষা</p><h2>Clinic JSON backup</h2><p>সম্পূর্ণ ক্লিনিক ডেটার authenticated backup নামান। পাসওয়ার্ড/credential hash এতে অন্তর্ভুক্ত নয়। এটি restore বা scheduled cloud backup নয়।</p></div>
      <button className="secondary-button" type="button" disabled={downloading === "backup" || role !== "admin"} onClick={() => download("/reports/backup", "backup", "mahbubagro-backup.json")}>{downloading === "backup" ? "ব্যাকআপ তৈরি হচ্ছে..." : "↓ JSON backup"}</button>
      {role !== "admin" && <small className="field-hint">JSON backup শুধু অ্যাডমিন নিতে পারবেন।</small>}
    </section>
  </main>;
}

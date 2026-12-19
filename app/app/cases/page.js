"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest, getToken } from "../../../lib/api";

export default function CasesPage() {
  const [cases, setCases] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.replace("/login?next=%2Fapp%2Fcases");
      return;
    }
    setError("");
    setLoading(true);
    apiRequest(`/cases${status ? `?status=${status}` : ""}`, token)
      .then((data) => setCases(data.cases || []))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [status]);

  async function updateCaseStatus(caseId, nextStatus) {
    setUpdatingId(caseId);
    setError("");
    try {
      await apiRequest(`/cases/${caseId}`, getToken(), { method: "PATCH", body: JSON.stringify({ status: nextStatus }) });
      setCases((current) => status && nextStatus !== status
        ? current.filter((item) => item._id !== caseId)
        : current.map((item) => item._id === caseId ? { ...item, status: nextStatus } : item));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingId("");
    }
  }

  return <main className="records-page">
    <header className="records-header"><Link href="/app/dashboard" className="back-link">← ড্যাশবোর্ড</Link><div className="records-title-row"><div><p className="eyebrow">চিকিৎসা-পর্ব</p><h1>কেস</h1><p className="muted">প্রতিটি কেস একটি রোগের চিকিৎসা-পর্ব; ফলো-আপ একই কেসে যোগ হয়।</p></div><Link href="/app/visits/new" className="primary-button">＋ নতুন ভিজিট</Link></div></header>
    <div className="filter-row"><label>কেসের অবস্থা <select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">সব কেস</option><option value="open">চলমান</option><option value="resolved">সুস্থ</option><option value="archived">আর্কাইভ</option></select></label></div>
    {error && <div className="records-error" role="alert">{error}</div>}
    {loading ? <div className="records-loading">কেস লোড হচ্ছে...</div> : error ? null : cases.length ? <section className="records-table-wrap"><table className="records-table"><thead><tr><th>কেস</th><th>পশু</th><th>শুরুর তারিখ</th><th>অবস্থা</th><th>ধরন</th><th>পরিবর্তন</th></tr></thead><tbody>{cases.map((animalCase) => <tr key={animalCase._id}><td><strong>{animalCase.title}</strong></td><td><Link className="table-link" href={`/app/animals/${animalCase.animalId?._id}`}>{animalCase.animalId?.animalCode || "পশু"}</Link></td><td>{new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium" }).format(new Date(animalCase.startedAt))}</td><td><span className={`case-status ${animalCase.status === "resolved" ? "resolved" : ""}`}>{animalCase.status === "open" ? "চলমান" : animalCase.status === "resolved" ? "সুস্থ" : "আর্কাইভ"}</span></td><td>{animalCase.isChronic ? "দীর্ঘমেয়াদি" : animalCase.isRecurrent ? "পুনরাবৃত্ত" : "সাধারণ"}</td><td><select className="case-status-select" value={animalCase.status} disabled={updatingId === animalCase._id} onChange={(event) => updateCaseStatus(animalCase._id, event.target.value)} aria-label={`${animalCase.title} এর অবস্থা`}><option value="open">চলমান</option><option value="resolved">সুস্থ</option><option value="archived">আর্কাইভ</option></select></td></tr>)}</tbody></table></section> : <section className="records-empty"><div className="empty-illustration">＋</div><strong>কোনো কেস পাওয়া যায়নি</strong><p>নতুন ভিজিটের সময় একটি নতুন কেস শুরু করুন, অথবা বিদ্যমান কেসে ফলো-আপ যোগ করুন।</p><Link href="/app/visits/new" className="primary-button">＋ নতুন ভিজিট</Link></section>}
  </main>;
}

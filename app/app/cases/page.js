"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest, getToken } from "../../../lib/api";
import LoadingState from "../../../components/LoadingState";
import ConfirmDialog from "../../../components/ConfirmDialog";
import SearchableSelect from "../../../components/SearchableSelect";

export default function CasesPage() {
  const [cases, setCases] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [editId, setEditId] = useState("");
  const [editForm, setEditForm] = useState({ title: "", status: "open", startedAt: "", isChronic: false, isRecurrent: false, summary: "" });
  const [confirmId, setConfirmId] = useState("");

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

  function startEdit(animalCase) {
    setEditId(animalCase._id);
    setEditForm({
      title: animalCase.title || "",
      status: animalCase.status || "open",
      startedAt: animalCase.startedAt ? new Date(animalCase.startedAt).toISOString().slice(0, 10) : "",
      isChronic: Boolean(animalCase.isChronic),
      isRecurrent: Boolean(animalCase.isRecurrent),
      summary: animalCase.summary || "",
    });
    setError("");
  }

  async function submitEdit(event) {
    event.preventDefault();
    setUpdatingId(editId);
    setError("");
    try {
      const result = await apiRequest(`/cases/${editId}`, getToken(), {
        method: "PATCH",
        body: JSON.stringify({
          ...editForm,
          startedAt: editForm.startedAt ? new Date(`${editForm.startedAt}T00:00:00`).toISOString() : undefined,
        }),
      });
      setCases((current) => current.map((item) => item._id === editId ? { ...item, ...result.case } : item));
      setEditId("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingId("");
    }
  }

  async function deleteCase() {
    if (!confirmId) return;
    setUpdatingId(confirmId);
    setError("");
    try {
      await apiRequest(`/cases/${confirmId}`, getToken(), { method: "DELETE" });
      setCases((current) => current.filter((item) => item._id !== confirmId));
      if (editId === confirmId) setEditId("");
      setConfirmId("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingId("");
    }
  }

  return <main className="records-page">
    <header className="records-header"><Link href="/app/dashboard" className="back-link">← ড্যাশবোর্ড</Link><div className="records-title-row"><div><p className="eyebrow">চিকিৎসা-পর্ব</p><h1>কেস</h1><p className="muted">প্রতিটি কেস একটি রোগের চিকিৎসা-পর্ব; ফলো-আপ একই কেসে যোগ হয়।</p></div><Link href="/app/visits/new" className="primary-button">＋ নতুন ভিজিট</Link></div></header>
    <div className="filter-row"><label>কেসের অবস্থা <SearchableSelect value={status} onChange={(event) => setStatus(event.target.value)} ariaLabel="কেস ফিল্টার" className="compact-select" options={[{ value: "", label: "সব কেস" }, { value: "open", label: "চলমান" }, { value: "resolved", label: "সুস্থ" }, { value: "archived", label: "আর্কাইভ" }]} /></label></div>
    {error && <div className="records-error" role="alert">{error}</div>}
    {loading ? <LoadingState label="কেস লোড হচ্ছে..." compact /> : error ? null : cases.length ? <section className="records-table-wrap"><table className="records-table"><thead><tr><th>কেস</th><th>পশু</th><th>শুরুর তারিখ</th><th>অবস্থা</th><th>ধরন</th><th>কাজ</th></tr></thead><tbody>{cases.map((animalCase) => <tr key={animalCase._id}><td><strong>{animalCase.title}</strong></td><td><Link className="table-link" href={`/app/animals/${animalCase.animalId?._id}`}>{animalCase.animalId?.animalCode || "পশু"}</Link></td><td>{new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium" }).format(new Date(animalCase.startedAt))}</td><td><span className={`case-status ${animalCase.status === "resolved" ? "resolved" : ""}`}>{animalCase.status === "open" ? "চলমান" : animalCase.status === "resolved" ? "সুস্থ" : "আর্কাইভ"}</span></td><td>{animalCase.isChronic ? "দীর্ঘমেয়াদি" : animalCase.isRecurrent ? "পুনরাবৃত্ত" : "সাধারণ"}</td><td><div className="table-actions"><SearchableSelect value={animalCase.status} disabled={updatingId === animalCase._id} onChange={(event) => updateCaseStatus(animalCase._id, event.target.value)} ariaLabel={`${animalCase.title} এর অবস্থা`} className="case-status-select-custom" options={[{ value: "open", label: "চলমান" }, { value: "resolved", label: "সুস্থ" }, { value: "archived", label: "আর্কাইভ" }]} /><button type="button" className="subtle-button" onClick={() => startEdit(animalCase)}>এডিট</button><button type="button" className="danger-button" disabled={updatingId === animalCase._id} onClick={() => setConfirmId(animalCase._id)}>ডিলিট</button></div></td></tr>)}</tbody></table></section> : <section className="records-empty"><div className="empty-illustration">＋</div><strong>কোনো কেস পাওয়া যায়নি</strong><p>নতুন ভিজিটের সময় একটি নতুন কেস শুরু করুন, অথবা বিদ্যমান কেসে ফলো-আপ যোগ করুন।</p><Link href="/app/visits/new" className="primary-button">＋ নতুন ভিজিট</Link></section>}
    {editId && <form className="edit-animal-panel" onSubmit={submitEdit}>
      <div className="panel-heading"><div><p className="eyebrow">কেস এডিট</p><h2>কেসের তথ্য পরিবর্তন</h2></div><button type="button" className="edit-close" onClick={() => setEditId("")} aria-label="এডিট বন্ধ করুন">×</button></div>
      <div className="form-grid">
        <label className="field span-two">কেসের শিরোনাম<input value={editForm.title} onChange={(event) => setEditForm((current) => ({ ...current, title: event.target.value }))} required /></label>
        <label className="field">শুরুর তারিখ<input type="date" value={editForm.startedAt} onChange={(event) => setEditForm((current) => ({ ...current, startedAt: event.target.value }))} /></label>
        <label className="field">অবস্থা<SearchableSelect value={editForm.status} onChange={(event) => setEditForm((current) => ({ ...current, status: event.target.value }))} ariaLabel="কেসের অবস্থা" options={[{ value: "open", label: "চলমান" }, { value: "resolved", label: "সুস্থ" }, { value: "archived", label: "আর্কাইভ" }]} /></label>
        <label className="field span-two">সারসংক্ষেপ<textarea rows="3" value={editForm.summary} onChange={(event) => setEditForm((current) => ({ ...current, summary: event.target.value }))} /></label>
      </div>
      <div className="check-row edit-check-row"><label><input type="checkbox" checked={editForm.isChronic} onChange={(event) => setEditForm((current) => ({ ...current, isChronic: event.target.checked }))} /> দীর্ঘমেয়াদি</label><label><input type="checkbox" checked={editForm.isRecurrent} onChange={(event) => setEditForm((current) => ({ ...current, isRecurrent: event.target.checked }))} /> পুনরাবৃত্ত</label></div>
      <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setEditId("")}>বাতিল</button><button className="primary-button" disabled={updatingId === editId}>{updatingId === editId ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}</button></div>
    </form>}
    <ConfirmDialog open={Boolean(confirmId)} title="কেস ডিলিট করবেন?" message="এই কেসের সংশ্লিষ্ট ভিজিটও মুছে যাবে।" busy={Boolean(updatingId && confirmId)} onCancel={() => setConfirmId("")} onConfirm={deleteCase} />
  </main>;
}

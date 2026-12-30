"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest, getToken } from "../../../lib/api";
import LoadingState from "../../../components/LoadingState";

const actionLabels = { তৈরি: "রেকর্ড তৈরি", পরিবর্তন: "রেকর্ড পরিবর্তন", "মুছে ফেলা": "রেকর্ড মুছে ফেলা", ডাউনলোড: "ফাইল ডাউনলোড" };
const resourceLabels = { owners: "মালিক", animals: "পশু", cases: "কেস", visits: "ভিজিট", appointments: "অ্যাপয়েন্টমেন্ট", report: "রিপোর্ট", backup: "ব্যাকআপ" };

export default function ActivityPage() {
  const [activities, setActivities] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 30, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/activity?page=${pagination.page}&limit=${pagination.limit}`, getToken())
      .then((data) => {
        if (!active) return;
        setActivities(data.activities || []);
        if (data.pagination) setPagination(data.pagination);
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [pagination.page, pagination.limit]);

  const totalPages = Math.max(1, Math.ceil(pagination.total / pagination.limit));

  return <main className="records-page">
    <header className="records-header"><Link href="/app/dashboard" className="back-link">← ড্যাশবোর্ড</Link><div className="records-title-row"><div><p className="eyebrow">নিরাপত্তা ও স্বচ্ছতা</p><h1>কার্যকলাপ লগ</h1><p className="muted">ক্লিনিকের সফল পরিবর্তন ও রিপোর্ট ডাউনলোডের ইতিহাস।</p></div></div></header>
    {error && <div className="records-error" role="alert">{error}</div>}
    {loading ? <LoadingState label="কার্যকলাপ লোড হচ্ছে..." compact /> : activities.length ? <>
      <section className="records-table-wrap"><table className="records-table activity-table"><thead><tr><th>সময়</th><th>ব্যবহারকারী</th><th>কাজ</th><th>রেকর্ড</th><th>ফলাফল</th></tr></thead><tbody>{activities.map((activity) => <tr key={activity._id}><td>{new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(activity.createdAt))}</td><td>{activity.userId?.name || "ব্যবহারকারী"}</td><td>{actionLabels[activity.action] || activity.action}</td><td>{resourceLabels[activity.resource] || activity.resource}{activity.resourceId && <small>{activity.resourceId}</small>}</td><td><span className="case-status">{activity.statusCode}</span></td></tr>)}</tbody></table></section>
      <div className="records-pagination"><button type="button" disabled={pagination.page <= 1} onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))}>পূর্ববর্তী</button><span>{pagination.page} / {totalPages}</span><button type="button" disabled={pagination.page >= totalPages} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))}>পরবর্তী</button></div>
    </> : !error && <section className="records-empty"><strong>এখনো কোনো কার্যকলাপ নেই</strong><p>ক্লিনিকের রেকর্ড তৈরি বা পরিবর্তন হলে এখানে দেখা যাবে।</p></section>}
  </main>;
}

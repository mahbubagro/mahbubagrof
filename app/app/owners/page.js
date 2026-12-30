"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiRequest, getToken } from "../../../lib/api";
import LoadingState from "../../../components/LoadingState";

export default function OwnersPage() {
  const searchParams = useSearchParams();
  const [owners, setOwners] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0 });
  const [saved, setSaved] = useState(searchParams.get("saved") === "1");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.replace("/login?next=%2Fapp%2Fowners");
      return;
    }
    setLoading(true);
    setError("");
    apiRequest(`/owners?page=${page}&limit=25`, token)
      .then((data) => {
        setOwners(data.owners || []);
        setPagination(data.pagination || { page, limit: 25, total: 0 });
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [page]);

  return <main className="records-page">
    <header className="records-header"><Link href="/app/dashboard" className="back-link">← ড্যাশবোর্ড</Link><div className="records-title-row"><div><p className="eyebrow">যোগাযোগের তালিকা</p><h1>মালিক</h1><p className="muted">মালিকদের যোগাযোগের তথ্য ও নিবন্ধিত পশু।</p></div><Link href="/app/owners/new" className="primary-button">＋ নতুন মালিক</Link></div></header>
    {saved && <div className="success-banner" role="status"><strong>সংরক্ষণ সফল হয়েছে</strong><button type="button" onClick={() => setSaved(false)} aria-label="বার্তা বন্ধ করুন">×</button></div>}
    {error && <div className="records-error" role="alert">{error}</div>}
    {loading ? <LoadingState label="মালিকের তথ্য লোড হচ্ছে..." compact /> : error ? null : owners.length ? <><section className="records-table-wrap"><table className="records-table"><thead><tr><th>পূর্ণ নাম</th><th>ফোন নম্বর</th><th>গ্রাম</th><th>ইমেইল</th><th>কাজ</th></tr></thead><tbody>{owners.map((owner) => <tr key={owner._id}><td><Link className="table-link" href={`/app/owners/${owner._id}`}><strong>{owner.fullName}</strong></Link></td><td>{owner.phones?.map((phone) => phone.number).join(", ") || "—"}</td><td>{owner.village || "—"}</td><td>{owner.email || "—"}</td><td><Link className="subtle-button" href={`/app/animals/new?ownerId=${owner._id}`}>＋ পশু</Link></td></tr>)}</tbody></table></section><div className="records-pagination"><button type="button" disabled={pagination.page <= 1} onClick={() => setPage((current) => current - 1)}>পূর্ববর্তী</button><span>{pagination.page} / {Math.max(1, Math.ceil(pagination.total / pagination.limit))}</span><button type="button" disabled={pagination.page * pagination.limit >= pagination.total} onClick={() => setPage((current) => current + 1)}>পরবর্তী</button></div></> : <section className="records-empty"><div className="empty-illustration">♧</div><strong>এখনো কোনো মালিক যুক্ত নেই</strong><p>পশু নিবন্ধনের আগে মালিকের তথ্য যোগ করুন।</p><Link href="/app/owners/new" className="primary-button">＋ মালিক যোগ করুন</Link></section>}
  </main>;
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest, getToken } from "../../../lib/api";

export default function OwnersPage() {
  const [owners, setOwners] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.replace("/login?next=%2Fapp%2Fowners");
      return;
    }
    apiRequest("/owners?limit=100", token)
      .then((data) => setOwners(data.owners || []))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  return <main className="records-page">
    <header className="records-header"><Link href="/app/dashboard" className="back-link">← ড্যাশবোর্ড</Link><div className="records-title-row"><div><p className="eyebrow">যোগাযোগের তালিকা</p><h1>মালিক</h1><p className="muted">মালিকদের যোগাযোগের তথ্য ও নিবন্ধিত পশু।</p></div><Link href="/app/owners/new" className="primary-button">＋ নতুন মালিক</Link></div></header>
    {error && <div className="records-error" role="alert">{error}</div>}
    {loading ? <div className="records-loading">মালিকের তথ্য লোড হচ্ছে...</div> : error ? null : owners.length ? <section className="records-table-wrap"><table className="records-table"><thead><tr><th>পূর্ণ নাম</th><th>ফোন নম্বর</th><th>গ্রাম</th><th>ইমেইল</th></tr></thead><tbody>{owners.map((owner) => <tr key={owner._id}><td><strong>{owner.fullName}</strong></td><td>{owner.phones?.map((phone) => phone.number).join(", ") || "—"}</td><td>{owner.village || "—"}</td><td>{owner.email || "—"}</td></tr>)}</tbody></table></section> : <section className="records-empty"><div className="empty-illustration">♧</div><strong>এখনো কোনো মালিক যুক্ত নেই</strong><p>পশু নিবন্ধনের আগে মালিকের তথ্য যোগ করুন।</p><Link href="/app/owners/new" className="primary-button">＋ মালিক যোগ করুন</Link></section>}
  </main>;
}

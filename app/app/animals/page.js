"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiRequest, getToken } from "../../../lib/api";
import LoadingState from "../../../components/LoadingState";

const speciesLabels = { cattle: "গরু", buffalo: "মহিষ", goat: "ছাগল", sheep: "ভেড়া", dog: "কুকুর", cat: "বিড়াল", poultry: "হাঁস-মুরগি", other: "অন্যান্য" };

export default function AnimalsPage() {
  const searchParams = useSearchParams();
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0 });
  const [saved, setSaved] = useState(searchParams.get("saved") === "1");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.replace("/login?next=%2Fapp%2Fanimals");
      return;
    }
    setLoading(true);
    setError("");
    apiRequest(`/animals?page=${page}&limit=25`, token)
      .then((data) => {
        setAnimals(data.animals || []);
        setPagination(data.pagination || { page, limit: 25, total: 0 });
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <main className="records-page">
      <header className="records-header">
        <Link href="/app/dashboard" className="back-link">← ড্যাশবোর্ড</Link>
        <div className="records-title-row"><div><p className="eyebrow">রোগীর তালিকা</p><h1>পশু</h1><p className="muted">নিবন্ধিত পশু এবং তাদের মালিকের তথ্য।</p></div><Link href="/app/animals/new" className="primary-button">＋ নতুন পশু</Link></div>
      </header>
      {saved && <div className="success-banner" role="status"><strong>পশুর তথ্য সংরক্ষণ সফল হয়েছে</strong><button type="button" onClick={() => setSaved(false)} aria-label="বার্তা বন্ধ করুন">×</button></div>}
      {error && <div className="records-error" role="alert">{error}</div>}
      {loading ? <LoadingState label="পশুর তথ্য লোড হচ্ছে..." compact /> : error ? null : animals.length ? (
        <section className="records-table-wrap"><table className="records-table"><thead><tr><th>পশুর পরিচয়</th><th>প্রজাতি / জাত</th><th>মালিক</th><th>ট্যাগ নম্বর</th><th>লিঙ্গ</th></tr></thead><tbody>
          {animals.map((animal) => <tr key={animal._id}><td><Link href={`/app/animals/${animal._id}`} className="table-link"><strong>{animal.animalCode}</strong></Link><small>{animal.name || "নাম দেওয়া হয়নি"}</small></td><td>{speciesLabels[animal.species] || animal.species}<small>{animal.breed || "জাত উল্লেখ নেই"}</small></td><td>{animal.ownerId?.fullName || "—"}<small>{animal.ownerId?.phones?.[0]?.number || ""}</small></td><td>{animal.tagNumber || "—"}</td><td>{animal.sex === "male" ? "পুরুষ" : animal.sex === "female" ? "স্ত্রী" : "উল্লেখ নেই"}</td></tr>)}
        </tbody></table></section>
      ) : <section className="records-empty"><div className="empty-illustration">🐄</div><strong>এখনো কোনো পশু নিবন্ধিত নেই</strong><p>প্রথম পশুটির প্রোফাইল তৈরি করে চিকিৎসার ইতিহাস সংরক্ষণ শুরু করুন।</p><Link href="/app/animals/new" className="primary-button">＋ পশু নিবন্ধন করুন</Link></section>}
      {!loading && !error && animals.length > 0 && <div className="records-pagination"><button type="button" disabled={pagination.page <= 1} onClick={() => setPage((current) => current - 1)}>পূর্ববর্তী</button><span>{pagination.page} / {Math.max(1, Math.ceil(pagination.total / pagination.limit))}</span><button type="button" disabled={pagination.page * pagination.limit >= pagination.total} onClick={() => setPage((current) => current + 1)}>পরবর্তী</button></div>}
    </main>
  );
}

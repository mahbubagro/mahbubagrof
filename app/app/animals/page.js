"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest, getToken } from "../../../lib/api";

const speciesLabels = { cattle: "গরু", buffalo: "মহিষ", goat: "ছাগল", sheep: "ভেড়া", dog: "কুকুর", cat: "বিড়াল", poultry: "হাঁস-মুরগি", other: "অন্যান্য" };

export default function AnimalsPage() {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.replace("/login?next=%2Fapp%2Fanimals");
      return;
    }
    apiRequest("/animals", token)
      .then((data) => setAnimals(data.animals || []))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="records-page">
      <header className="records-header">
        <Link href="/app/dashboard" className="back-link">← ড্যাশবোর্ড</Link>
        <div className="records-title-row"><div><p className="eyebrow">রোগীর তালিকা</p><h1>পশু</h1><p className="muted">নিবন্ধিত পশু এবং তাদের মালিকের তথ্য।</p></div><Link href="/app/animals/new" className="primary-button">＋ নতুন পশু</Link></div>
      </header>
      {error && <div className="records-error" role="alert">{error}</div>}
      {loading ? <div className="records-loading">পশুর তথ্য লোড হচ্ছে...</div> : error ? null : animals.length ? (
        <section className="records-table-wrap"><table className="records-table"><thead><tr><th>পশুর পরিচয়</th><th>প্রজাতি / জাত</th><th>মালিক</th><th>ট্যাগ নম্বর</th><th>লিঙ্গ</th></tr></thead><tbody>
          {animals.map((animal) => <tr key={animal._id}><td><Link href={`/app/animals/${animal._id}`} className="table-link"><strong>{animal.animalCode}</strong></Link><small>{animal.name || "নাম দেওয়া হয়নি"}</small></td><td>{speciesLabels[animal.species] || animal.species}<small>{animal.breed || "জাত উল্লেখ নেই"}</small></td><td>{animal.ownerId?.fullName || "—"}<small>{animal.ownerId?.phones?.[0]?.number || ""}</small></td><td>{animal.tagNumber || "—"}</td><td>{animal.sex === "male" ? "পুরুষ" : animal.sex === "female" ? "স্ত্রী" : "উল্লেখ নেই"}</td></tr>)}
        </tbody></table></section>
      ) : <section className="records-empty"><div className="empty-illustration">🐄</div><strong>এখনো কোনো পশু নিবন্ধিত নেই</strong><p>প্রথম পশুটির প্রোফাইল তৈরি করে চিকিৎসার ইতিহাস সংরক্ষণ শুরু করুন।</p><Link href="/app/animals/new" className="primary-button">＋ পশু নিবন্ধন করুন</Link></section>}
    </main>
  );
}

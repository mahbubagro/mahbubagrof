"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiRequest, getToken } from "../../../../lib/api";

const speciesLabels = { cattle: "গরু", buffalo: "মহিষ", goat: "ছাগল", sheep: "ভেড়া", dog: "কুকুর", cat: "বিড়াল", poultry: "হাঁস-মুরগি", other: "অন্যান্য" };

export default function OwnerProfilePage() {
  const { ownerId } = useParams();
  const [owner, setOwner] = useState(null);
  const [animals, setAnimals] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.replace(`/login?next=${encodeURIComponent(`/app/owners/${ownerId}`)}`);
      return;
    }
    apiRequest(`/owners/${ownerId}`, token)
      .then((data) => { setOwner(data.owner); setAnimals(data.animals || []); })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [ownerId]);

  if (loading) return <main className="records-page records-loading">মালিকের প্রোফাইল লোড হচ্ছে...</main>;
  if (error || !owner) return <main className="records-page"><Link href="/app/owners" className="back-link">← মালিকের তালিকায় ফিরুন</Link><div className="records-error">{error || "মালিককে পাওয়া যায়নি"}</div></main>;

  return <main className="records-page">
    <Link href="/app/owners" className="back-link">← মালিকের তালিকায় ফিরুন</Link>
    <section className="owner-profile-card">
      <div className="owner-avatar">মা</div>
      <div className="animal-profile-details"><p className="eyebrow">মালিকের প্রোফাইল</p><h1>{owner.fullName}</h1><p className="muted">{owner.village || owner.address || "ঠিকানা উল্লেখ নেই"}</p><div className="profile-meta"><span>ফোন: <strong>{owner.phones?.map((phone) => phone.number).join(", ") || "—"}</strong></span>{owner.email && <span>ইমেইল: <strong>{owner.email}</strong></span>}</div></div>
      <Link href={`/app/animals/new?ownerId=${owner._id}`} className="primary-button">＋ এই মালিকের পশু</Link>
    </section>
    {owner.address && <section className="owner-detail-card"><p className="eyebrow">ঠিকানা ও নোট</p><p>{owner.address}</p>{owner.notes && <p className="muted">{owner.notes}</p>}</section>}
    <section className="profile-section owner-animal-section"><div className="panel-heading"><div><p className="eyebrow">নিবন্ধিত পশু</p><h2>{animals.length.toLocaleString("bn-BD")}টি পশু</h2></div></div>
      {animals.length ? <div className="owner-animal-grid">{animals.map((animal) => <Link href={`/app/animals/${animal._id}`} className="owner-animal-card" key={animal._id}><span className="owner-animal-mark">🐄</span><span><strong>{animal.name || animal.animalCode}</strong><small>{animal.animalCode} · {speciesLabels[animal.species] || animal.species}</small></span><b>→</b></Link>)}</div> : <div className="records-empty compact-empty"><strong>এই মালিকের কোনো পশু নেই</strong><p>এই মালিকের নামে সরাসরি পশু নিবন্ধন করুন।</p><Link href={`/app/animals/new?ownerId=${owner._id}`} className="primary-button">＋ পশু যোগ করুন</Link></div>}
    </section>
  </main>;
}

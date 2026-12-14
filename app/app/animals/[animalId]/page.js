"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { apiRequest, getToken } from "../../../../lib/api";
import { uploadClinicImage } from "../../../../lib/imageUpload";

const speciesLabels = { cattle: "গরু", buffalo: "মহিষ", goat: "ছাগল", sheep: "ভেড়া", dog: "কুকুর", cat: "বিড়াল", poultry: "হাঁস-মুরগি", other: "অন্যান্য" };
const dateLabel = (value) => value ? new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "তারিখ নেই";

export default function AnimalProfilePage() {
  const { animalId } = useParams();
  const [animal, setAnimal] = useState(null);
  const [cases, setCases] = useState([]);
  const [visits, setVisits] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [photoError, setPhotoError] = useState("");
  const [photoSaving, setPhotoSaving] = useState(false);
  const photoInputRef = useRef(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.replace(`/login?next=${encodeURIComponent(`/app/animals/${animalId}`)}`);
      return;
    }
    Promise.all([
      apiRequest(`/animals/${animalId}`, token),
      apiRequest(`/cases?animalId=${encodeURIComponent(animalId)}`, token),
      apiRequest(`/visits?animalId=${encodeURIComponent(animalId)}`, token),
    ]).then(([animalData, caseData, visitData]) => {
      setAnimal(animalData.animal);
      setCases(caseData.cases || []);
      setVisits(visitData.visits || []);
    }).catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, [animalId]);

  async function updatePhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPhotoError("");
    setPhotoSaving(true);
    try {
      const uploaded = await uploadClinicImage(file, getToken(), "animals");
      const result = await apiRequest(`/animals/${animalId}/image`, getToken(), {
        method: "PATCH",
        body: JSON.stringify(uploaded),
      });
      setAnimal(result.animal);
    } catch (requestError) {
      setPhotoError(requestError.message);
    } finally {
      setPhotoSaving(false);
    }
  }

  if (loading) return <main className="records-page records-loading">প্রোফাইল লোড হচ্ছে...</main>;
  if (error || !animal) return <main className="records-page"><Link href="/app/animals" className="back-link">← পশুর তালিকায় ফিরুন</Link><div className="records-error">{error || "পশুটিকে পাওয়া যায়নি"}</div></main>;

  return <main className="records-page">
    <Link href="/app/animals" className="back-link">← পশুর তালিকায় ফিরুন</Link>
    <section className="animal-profile-card">
      <div className="profile-animal-photo">
        {animal.image?.url
          ? <Image src={animal.image.url} alt={`${animal.name || animal.animalCode} পশুর ছবি`} width={76} height={76} />
          : <div className="profile-animal-mark" aria-hidden="true">🐄</div>}
        <button type="button" onClick={() => photoInputRef.current?.click()} disabled={photoSaving}>{photoSaving ? "আপলোড হচ্ছে..." : animal.image?.url ? "ছবি বদলান" : "ছবি যোগ করুন"}</button>
        <input ref={photoInputRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={updatePhoto} />
        {photoError && <span className="profile-photo-error" role="alert">{photoError}</span>}
      </div>
      <div className="animal-profile-details"><p className="eyebrow">পশুর প্রোফাইল</p><h1>{animal.name || animal.animalCode}</h1><p className="muted">{animal.animalCode} · {speciesLabels[animal.species] || animal.species}{animal.breed ? ` · ${animal.breed}` : ""}</p><div className="profile-meta"><span>মালিক: <strong>{animal.ownerId?.fullName || "—"}</strong></span><span>ফোন: <strong>{animal.ownerId?.phones?.[0]?.number || "—"}</strong></span><span>ট্যাগ: <strong>{animal.tagNumber || "—"}</strong></span></div></div>
      <Link href={`/app/visits/new?animalId=${animal._id}`} className="primary-button">＋ নতুন ভিজিট</Link>
    </section>
    <section className="profile-stat-row"><div><span>কেস</span><strong>{cases.length.toLocaleString("bn-BD")}</strong></div><div><span>ভিজিট</span><strong>{visits.length.toLocaleString("bn-BD")}</strong></div><div><span>ওজন</span><strong>{animal.weightKg ? `${animal.weightKg} কেজি` : "—"}</strong></div><div><span>লিঙ্গ</span><strong>{animal.sex === "male" ? "পুরুষ" : animal.sex === "female" ? "স্ত্রী" : "উল্লেখ নেই"}</strong></div></section>
    <section className="profile-section"><div className="panel-heading"><div><p className="eyebrow">চিকিৎসার ইতিহাস</p><h2>কেস ও ভিজিটের টাইমলাইন</h2></div><Link href="/app/cases" className="subtle-link">সব কেস দেখুন →</Link></div>
      {visits.length ? <div className="medical-timeline">{visits.map((visit) => {
        const animalCase = cases.find((item) => item._id === visit.caseId?._id);
        const paid = (visit.payments || []).reduce((total, payment) => total + Number(payment.amount || 0), 0);
        return <article className="timeline-entry" key={visit._id}><div className="timeline-mark" /><div className="timeline-card"><div className="timeline-top"><span className="timeline-date">{dateLabel(visit.visitedAt)}</span><span className={`case-status ${animalCase?.status === "resolved" ? "resolved" : ""}`}>{animalCase?.status === "resolved" ? "সুস্থ" : animalCase?.status === "archived" ? "আর্কাইভ" : "চলমান কেস"}</span></div><h3>{animalCase?.title || visit.diagnosis || "চিকিৎসা ভিজিট"}</h3>{visit.complaint && <p><strong>অভিযোগ:</strong> {visit.complaint}</p>}{visit.diagnosis && <p><strong>রোগ নির্ণয়:</strong> {visit.diagnosis}</p>}{visit.treatment && <p><strong>চিকিৎসা:</strong> {visit.treatment}</p>}{visit.images?.length > 0 && <div className="visit-image-gallery" aria-label="চিকিৎসার ছবি">{visit.images.map((image, index) => <a href={image.url} target="_blank" rel="noreferrer" key={image.publicId}><Image src={image.url} alt={`চিকিৎসার ছবি ${index + 1}`} width={128} height={96} /></a>)}</div>}{visit.medications?.length > 0 && <div className="medication-chips">{visit.medications.map((medication) => <span key={medication._id}>{medication.name}{medication.dose ? ` · ${medication.dose}` : ""}</span>)}</div>}<div className="timeline-bottom"><span>ফি ৳{Number(visit.feeAmount || 0).toLocaleString("bn-BD")} · পরিশোধ ৳{paid.toLocaleString("bn-BD")}</span>{visit.followUpAt && <span>ফলো-আপ: {new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium" }).format(new Date(visit.followUpAt))}</span>}</div></div></article>;
      })}</div> : <div className="records-empty compact-empty"><strong>এখনো কোনো ভিজিট নেই</strong><p>নতুন ভিজিট যোগ করলে এই পশুর চিকিৎসার ইতিহাস এখানে দেখা যাবে।</p><Link href={`/app/visits/new?animalId=${animal._id}`} className="primary-button">＋ প্রথম ভিজিট যোগ করুন</Link></div>}
    </section>
  </main>;
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { apiRequest, getToken } from "../../../../lib/api";
import { uploadClinicImage } from "../../../../lib/imageUpload";
import LoadingState from "../../../../components/LoadingState";
import ConfirmDialog from "../../../../components/ConfirmDialog";
import SearchableSelect from "../../../../components/SearchableSelect";
import ImageUploadField from "../../../../components/ImageUploadField";

const speciesLabels = { cattle: "গরু", buffalo: "মহিষ", goat: "ছাগল", sheep: "ভেড়া", dog: "কুকুর", cat: "বিড়াল", poultry: "হাঁস-মুরগি", other: "অন্যান্য" };
const dateLabel = (value) => value ? new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "তারিখ নেই";

export default function AnimalProfilePage() {
  const { animalId } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [animal, setAnimal] = useState(null);
  const [owners, setOwners] = useState([]);
  const [cases, setCases] = useState([]);
  const [visits, setVisits] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [photoError, setPhotoError] = useState("");
  const [photoSaving, setPhotoSaving] = useState(false);
  const photoInputRef = useRef(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [saved, setSaved] = useState(searchParams.get("saved") === "1");
  const [editForm, setEditForm] = useState({});
  const [visitEditId, setVisitEditId] = useState("");
  const [visitEditForm, setVisitEditForm] = useState({});
  const [visitSaving, setVisitSaving] = useState(false);
  const [confirmAnimal, setConfirmAnimal] = useState(false);
  const [confirmVisitId, setConfirmVisitId] = useState("");
  const [visitImageFiles, setVisitImageFiles] = useState([]);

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
      apiRequest("/owners?limit=100", token),
    ]).then(([animalData, caseData, visitData, ownerData]) => {
      setAnimal(animalData.animal);
      setEditForm(animalData.animal);
      setCases(caseData.cases || []);
      setVisits(visitData.visits || []);
      setOwners(ownerData.owners || []);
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

  function openEdit() {
    setEditForm({
      ownerId: animal.ownerId?._id || "",
      species: animal.species || "cattle",
      name: animal.name || "",
      breed: animal.breed || "",
      tagNumber: animal.tagNumber || "",
      sex: animal.sex || "unknown",
      birthDate: animal.birthDate ? new Date(animal.birthDate).toISOString().slice(0, 10) : "",
      estimatedAgeMonths: animal.estimatedAgeMonths ?? "",
      weightKg: animal.weightKg ?? "",
      color: animal.color || "",
      identifyingMarks: animal.identifyingMarks || "",
      isPregnant: Boolean(animal.isPregnant),
      isLactating: Boolean(animal.isLactating),
    });
    setEditError("");
    setEditOpen(true);
  }

  function updateEdit(event) {
    const { name, value, checked, type } = event.target;
    setEditForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  async function submitEdit(event) {
    event.preventDefault();
    setEditSaving(true);
    setEditError("");
    try {
      const payload = Object.fromEntries(Object.entries(editForm).filter(([, value]) => value !== ""));
      const result = await apiRequest(`/animals/${animalId}`, getToken(), { method: "PATCH", body: JSON.stringify(payload) });
      setAnimal(result.animal);
      setSaved(true);
      setEditOpen(false);
    } catch (requestError) {
      setEditError(requestError.message);
    } finally {
      setEditSaving(false);
    }
  }

  async function deleteAnimal() {
    try {
      await apiRequest(`/animals/${animalId}`, getToken(), { method: "DELETE" });
      router.push("/app/animals?deleted=1");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function openVisitEdit(visit) {
    setVisitEditId(visit._id);
    setVisitImageFiles([]);
    setVisitEditForm({
      visitedAt: visit.visitedAt ? new Date(visit.visitedAt).toISOString().slice(0, 16) : "",
      complaint: visit.complaint || "",
      diagnosis: visit.diagnosis || "",
      treatment: visit.treatment || "",
      testResults: visit.testResults || "",
      followUpAt: visit.followUpAt ? new Date(visit.followUpAt).toISOString().slice(0, 10) : "",
      followUpNote: visit.followUpNote || "",
      doctorNotes: visit.doctorNotes || "",
      medications: (visit.medications || []).map((medication) => ({
        name: medication.name || "",
        dose: medication.dose || "",
        route: medication.route || "",
        frequency: medication.frequency || "",
        durationDays: medication.durationDays ?? "",
        lastDoseDate: medication.lastDoseDate ? new Date(medication.lastDoseDate).toISOString().slice(0, 10) : "",
        milkWithdrawalDays: medication.milkWithdrawalDays ?? "",
        meatWithdrawalDays: medication.meatWithdrawalDays ?? "",
      })),
      existingImages: (visit.images || []).map((image) => ({ publicId: image.publicId, url: image.url })),
    });
  }

  async function submitVisitEdit(event) {
    event.preventDefault();
    setVisitSaving(true);
    try {
      const uploadedImages = [];
      for (const file of visitImageFiles) {
        uploadedImages.push(await uploadClinicImage(file, getToken(), "visits"));
      }
      const images = [
        ...(visitEditForm.existingImages || []),
        ...uploadedImages,
      ];
      const result = await apiRequest(`/visits/${visitEditId}`, getToken(), {
        method: "PATCH",
        body: JSON.stringify({
          ...visitEditForm,
          visitedAt: visitEditForm.visitedAt ? new Date(visitEditForm.visitedAt).toISOString() : null,
          followUpAt: visitEditForm.followUpAt ? new Date(`${visitEditForm.followUpAt}T00:00:00`).toISOString() : null,
          followUpNote: visitEditForm.followUpNote,
          doctorNotes: visitEditForm.doctorNotes,
          medications: visitEditForm.medications || [],
          images,
        }),
      });
      setVisits((current) => current.map((visit) => visit._id === visitEditId ? result.visit : visit));
      setVisitEditId("");
    } catch (requestError) {
      setEditError(requestError.message);
    } finally {
      setVisitSaving(false);
    }
  }

  async function deleteVisit(visitId) {
    try {
      await apiRequest(`/visits/${visitId}`, getToken(), { method: "DELETE" });
      setVisits((current) => current.filter((visit) => visit._id !== visitId));
      setConfirmVisitId("");
    } catch (requestError) {
      setEditError(requestError.message);
    }
  }

  if (loading) return <LoadingState label="পশুর প্রোফাইল লোড হচ্ছে..." />;
  if (error || !animal) return <main className="records-page"><Link href="/app/animals" className="back-link">← পশুর তালিকায় ফিরুন</Link><div className="records-error">{error || "পশুটিকে পাওয়া যায়নি"}</div></main>;

  return <main className="records-page">
    <Link href="/app/animals" className="back-link">← পশুর তালিকায় ফিরুন</Link>
    {saved && <div className="success-banner" role="status"><strong>ভিজিট বা পশুর তথ্য সংরক্ষণ সফল হয়েছে</strong><button type="button" onClick={() => setSaved(false)} aria-label="বার্তা বন্ধ করুন">×</button></div>}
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
      <div className="profile-actions"><button type="button" className="secondary-button" onClick={openEdit}>এডিট</button><button type="button" className="secondary-button" onClick={() => setConfirmAnimal(true)}>ডিলিট</button><Link href={`/app/visits/new?animalId=${animal._id}`} className="primary-button">＋ নতুন ভিজিট</Link></div>
    </section>
    <ConfirmDialog open={confirmAnimal} title="পশু ডিলিট করবেন?" message="এই পশুর সংশ্লিষ্ট কেস ও ভিজিটও মুছে যাবে।" busy={false} onCancel={() => setConfirmAnimal(false)} onConfirm={deleteAnimal} />
    <ConfirmDialog open={Boolean(confirmVisitId)} title="ভিজিট ডিলিট করবেন?" message="এই ভিজিটের চিকিৎসা নথি স্থায়ীভাবে মুছে যাবে।" busy={false} onCancel={() => setConfirmVisitId("")} onConfirm={() => deleteVisit(confirmVisitId)} />
    {editOpen && <form className="edit-animal-panel" onSubmit={submitEdit}>
      <div className="panel-heading"><div><p className="eyebrow">পশুর প্রোফাইল</p><h2>তথ্য এডিট করুন</h2></div><button type="button" className="edit-close" onClick={() => setEditOpen(false)} aria-label="এডিট বন্ধ করুন">×</button></div>
      <div className="form-grid">
        <label className="field span-two">মালিক<SearchableSelect name="ownerId" value={editForm.ownerId || ""} onChange={updateEdit} required placeholder="মালিক নির্বাচন করুন" ariaLabel="পশুর মালিক" options={owners.map((owner) => ({ value: owner._id, label: `${owner.fullName} · ${owner.phones?.[0]?.number || "ফোন নেই"}` }))} /></label>
        <label className="field">নাম<input name="name" value={editForm.name || ""} onChange={updateEdit} /></label>
        <label className="field">প্রজাতি<SearchableSelect name="species" value={editForm.species || "cattle"} onChange={updateEdit} ariaLabel="পশুর প্রজাতি" options={[{ value: "cattle", label: "গরু" }, { value: "buffalo", label: "মহিষ" }, { value: "goat", label: "ছাগল" }, { value: "sheep", label: "ভেড়া" }, { value: "dog", label: "কুকুর" }, { value: "cat", label: "বিড়াল" }, { value: "poultry", label: "হাঁস-মুরগি" }, { value: "other", label: "অন্যান্য" }]} /></label>
        <label className="field">জাত<input name="breed" value={editForm.breed || ""} onChange={updateEdit} /></label>
        <label className="field">ট্যাগ নম্বর<input name="tagNumber" value={editForm.tagNumber || ""} onChange={updateEdit} /></label>
        <label className="field">লিঙ্গ<SearchableSelect name="sex" value={editForm.sex || "unknown"} onChange={updateEdit} ariaLabel="পশুর লিঙ্গ" options={[{ value: "unknown", label: "উল্লেখ নেই" }, { value: "male", label: "পুরুষ" }, { value: "female", label: "স্ত্রী" }]} /></label>
        <label className="field">জন্মতারিখ<input type="date" name="birthDate" value={editForm.birthDate || ""} onChange={updateEdit} /></label>
        <label className="field">আনুমানিক বয়স (মাস)<input type="number" min="0" name="estimatedAgeMonths" value={editForm.estimatedAgeMonths ?? ""} onChange={updateEdit} /></label>
        <label className="field">ওজন (কেজি)<input type="number" min="0" step="0.1" name="weightKg" value={editForm.weightKg ?? ""} onChange={updateEdit} /></label>
        <label className="field">রং<input name="color" value={editForm.color || ""} onChange={updateEdit} /></label>
        <label className="field span-two">বিশেষ চিহ্ন<textarea name="identifyingMarks" value={editForm.identifyingMarks || ""} onChange={updateEdit} rows="2" /></label>
      </div>
      {(animal.species !== "dog" && animal.species !== "cat") && <div className="check-row edit-check-row"><label><input type="checkbox" name="isPregnant" checked={Boolean(editForm.isPregnant)} onChange={updateEdit} /> গর্ভবতী</label><label><input type="checkbox" name="isLactating" checked={Boolean(editForm.isLactating)} onChange={updateEdit} /> দুধ দিচ্ছে</label></div>}
      {editError && <p className="form-error">{editError}</p>}
      <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setEditOpen(false)}>বাতিল</button><button className="primary-button" disabled={editSaving}>{editSaving ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}</button></div>
    </form>}
    <section className="profile-stat-row"><div><span>কেস</span><strong>{cases.length.toLocaleString("bn-BD")}</strong></div><div><span>ভিজিট</span><strong>{visits.length.toLocaleString("bn-BD")}</strong></div><div><span>ওজন</span><strong>{animal.weightKg ? `${animal.weightKg} কেজি` : "—"}</strong></div><div><span>লিঙ্গ</span><strong>{animal.sex === "male" ? "পুরুষ" : animal.sex === "female" ? "স্ত্রী" : "উল্লেখ নেই"}</strong></div></section>
    <section className="profile-section"><div className="panel-heading"><div><p className="eyebrow">চিকিৎসার ইতিহাস</p><h2>কেস ও ভিজিটের টাইমলাইন</h2></div><Link href="/app/cases" className="subtle-link">সব কেস দেখুন →</Link></div>
      {visits.length ? <div className="medical-timeline">{visits.map((visit) => {
        const animalCase = cases.find((item) => item._id === visit.caseId?._id);
        return <article className="timeline-entry" key={visit._id}>
          <div className="timeline-mark" />
          <div className="timeline-card">
            <div className="timeline-top"><span className="timeline-date">{dateLabel(visit.visitedAt)}</span><span className={`case-status ${animalCase?.status === "resolved" ? "resolved" : ""}`}>{animalCase?.status === "resolved" ? "সুস্থ" : animalCase?.status === "archived" ? "আর্কাইভ" : "চলমান কেস"}</span></div>
            <h3>{animalCase?.title || visit.diagnosis || "চিকিৎসা ভিজিট"}</h3>
            {visit.complaint && <p><strong>অভিযোগ:</strong> {visit.complaint}</p>}
            {visit.diagnosis && <p><strong>রোগ নির্ণয়:</strong> {visit.diagnosis}</p>}
            {visit.treatment && <p><strong>চিকিৎসা:</strong> {visit.treatment}</p>}
            {visit.images?.length > 0 && <div className="visit-image-gallery" aria-label="চিকিৎসার ছবি">{visit.images.map((image, index) => <a href={image.url} target="_blank" rel="noreferrer" key={image.publicId}><Image src={image.url} alt={`চিকিৎসার ছবি ${index + 1}`} width={128} height={96} /></a>)}</div>}
            {visit.medications?.length > 0 && <div className="medication-chips">{visit.medications.map((medication) => <span key={medication._id}>{medication.name}{medication.dose ? ` · ${medication.dose}` : ""}</span>)}</div>}
            <div className="profile-actions"><button type="button" className="secondary-button" onClick={() => openVisitEdit(visit)}>এডিট</button><button type="button" className="secondary-button" onClick={() => setConfirmVisitId(visit._id)}>ডিলিট</button></div>
            {visitEditId === visit._id && <form className="edit-animal-panel" onSubmit={submitVisitEdit}>
              <div className="form-grid">
                <label className="field">ভিজিটের তারিখ ও সময়<input type="datetime-local" value={visitEditForm.visitedAt || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, visitedAt: event.target.value }))} /></label>
                <label className="field">ফলো-আপের তারিখ<input type="date" value={visitEditForm.followUpAt || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, followUpAt: event.target.value }))} /></label>
                <label className="field span-two">অভিযোগ<textarea value={visitEditForm.complaint || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, complaint: event.target.value }))} rows="2" /></label>
                <label className="field span-two">রোগ নির্ণয়<textarea value={visitEditForm.diagnosis || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, diagnosis: event.target.value }))} rows="2" /></label>
                <label className="field span-two">চিকিৎসা<textarea value={visitEditForm.treatment || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, treatment: event.target.value }))} rows="2" /></label>
                <label className="field span-two">পরীক্ষার ফলাফল<textarea value={visitEditForm.testResults || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, testResults: event.target.value }))} rows="2" /></label>
                <label className="field span-two">ফলো-আপ নোট<textarea value={visitEditForm.followUpNote || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, followUpNote: event.target.value }))} rows="2" /></label>
                <label className="field span-two">ডাক্তারের নোট<textarea value={visitEditForm.doctorNotes || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, doctorNotes: event.target.value }))} rows="2" /></label>
              </div>
              <div className="visit-edit-medications">
                <div className="panel-heading"><div><p className="eyebrow">ওষুধ</p><h2>ওষুধের তালিকা</h2></div></div>
                {(visitEditForm.medications || []).map((medication, index) => <div className="form-grid medication-edit-row" key={`medication-${index}`}>
                  <label className="field">ওষুধের নাম<input value={medication.name || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, medications: current.medications.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item) }))} /></label>
                  <label className="field">ডোজ<input value={medication.dose || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, medications: current.medications.map((item, itemIndex) => itemIndex === index ? { ...item, dose: event.target.value } : item) }))} /></label>
                  <label className="field">প্রয়োগের পথ<input value={medication.route || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, medications: current.medications.map((item, itemIndex) => itemIndex === index ? { ...item, route: event.target.value } : item) }))} /></label>
                  <label className="field">কতবার<input value={medication.frequency || ""} onChange={(event) => setVisitEditForm((current) => ({ ...current, medications: current.medications.map((item, itemIndex) => itemIndex === index ? { ...item, frequency: event.target.value } : item) }))} /></label>
                  <button type="button" className="danger-button medication-remove" onClick={() => setVisitEditForm((current) => ({ ...current, medications: current.medications.filter((_, itemIndex) => itemIndex !== index) }))}>সরান</button>
                </div>)}
                <button type="button" className="subtle-button" onClick={() => setVisitEditForm((current) => ({ ...current, medications: [...(current.medications || []), { name: "", dose: "", route: "", frequency: "", durationDays: "", lastDoseDate: "", milkWithdrawalDays: "", meatWithdrawalDays: "" }] }))}>＋ ওষুধ যোগ করুন</button>
              </div>
              <div className="visit-edit-images">
                <h3>চিকিৎসার ছবি</h3>
                <ImageUploadField files={visitImageFiles} onChange={setVisitImageFiles} multiple maxFiles={5} label="নতুন ছবি যোগ করুন" />
              </div>
              {editError && <p className="form-error">{editError}</p>}
              <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setVisitEditId("")}>বাতিল</button><button className="primary-button" disabled={visitSaving}>{visitSaving ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}</button></div>
            </form>}
          </div>
        </article>;
      })}</div> : <div className="records-empty compact-empty"><strong>এখনো কোনো ভিজিট নেই</strong><p>নতুন ভিজিট যোগ করলে এই পশুর চিকিৎসার ইতিহাস এখানে দেখা যাবে।</p><Link href={`/app/visits/new?animalId=${animal._id}`} className="primary-button">＋ প্রথম ভিজিট যোগ করুন</Link></div>}
    </section>
  </main>;
}

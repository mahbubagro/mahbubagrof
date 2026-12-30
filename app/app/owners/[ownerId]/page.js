"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { apiRequest, getToken } from "../../../../lib/api";
import LoadingState from "../../../../components/LoadingState";
import ConfirmDialog from "../../../../components/ConfirmDialog";

const speciesLabels = { cattle: "গরু", buffalo: "মহিষ", goat: "ছাগল", sheep: "ভেড়া", dog: "কুকুর", cat: "বিড়াল", poultry: "হাঁস-মুরগি", other: "অন্যান্য" };

export default function OwnerProfilePage() {
  const { ownerId } = useParams();
  const router = useRouter();
  const [owner, setOwner] = useState(null);
  const [animals, setAnimals] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [editForm, setEditForm] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);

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

  function openEdit() {
    setEditForm({
      fullName: owner.fullName || "",
      phone: owner.phones?.[0]?.number || "",
      alternatePhone: owner.phones?.find((phone) => phone.label === "alternate")?.number || "",
      village: owner.village || "",
      address: owner.address || "",
      email: owner.email || "",
      notes: owner.notes || "",
    });
    setEditError("");
    setEditOpen(true);
  }

  async function submitEdit(event) {
    event.preventDefault();
    setEditSaving(true);
    setEditError("");
    try {
      const result = await apiRequest(`/owners/${ownerId}`, getToken(), {
        method: "PATCH",
        body: JSON.stringify({
          fullName: editForm.fullName,
          phones: [
            { number: editForm.phone, label: "primary" },
            ...(editForm.alternatePhone ? [{ number: editForm.alternatePhone, label: "alternate" }] : []),
          ],
          village: editForm.village,
          address: editForm.address,
          email: editForm.email,
          notes: editForm.notes,
        }),
      });
      setOwner(result.owner);
      setEditOpen(false);
    } catch (requestError) {
      setEditError(requestError.message);
    } finally {
      setEditSaving(false);
    }
  }

  async function deleteOwner() {
    try {
      await apiRequest(`/owners/${ownerId}`, getToken(), { method: "DELETE" });
      router.push("/app/owners?deleted=1");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (loading) return <LoadingState label="মালিকের প্রোফাইল লোড হচ্ছে..." />;
  if (error || !owner) return <main className="records-page"><Link href="/app/owners" className="back-link">← মালিকের তালিকায় ফিরুন</Link><div className="records-error">{error || "মালিককে পাওয়া যায়নি"}</div></main>;

  return <main className="records-page">
    <Link href="/app/owners" className="back-link">← মালিকের তালিকায় ফিরুন</Link>
    <section className="owner-profile-card">
      <div className="owner-avatar">মা</div>
      <div className="animal-profile-details"><p className="eyebrow">মালিকের প্রোফাইল</p><h1>{owner.fullName}</h1><p className="muted">{owner.village || owner.address || "ঠিকানা উল্লেখ নেই"}</p><div className="profile-meta"><span>ফোন: <strong>{owner.phones?.map((phone) => phone.number).join(", ") || "—"}</strong></span>{owner.email && <span>ইমেইল: <strong>{owner.email}</strong></span>}</div></div>
      <div className="profile-actions"><button type="button" className="secondary-button" onClick={openEdit}>এডিট</button><button type="button" className="secondary-button" onClick={() => setConfirmDelete(true)}>ডিলিট</button><Link href={`/app/animals/new?ownerId=${owner._id}`} className="primary-button">＋ এই মালিকের পশু</Link></div>
    </section>
    {editOpen && <form className="edit-animal-panel" onSubmit={submitEdit}>
      <div className="panel-heading"><div><p className="eyebrow">মালিকের প্রোফাইল</p><h2>তথ্য এডিট করুন</h2></div><button type="button" className="edit-close" onClick={() => setEditOpen(false)} aria-label="এডিট বন্ধ করুন">×</button></div>
      <div className="form-grid">
        <label className="field">পূর্ণ নাম<input name="fullName" value={editForm.fullName || ""} onChange={(event) => setEditForm((current) => ({ ...current, fullName: event.target.value }))} required /></label>
        <label className="field">ফোন<input name="phone" value={editForm.phone || ""} onChange={(event) => setEditForm((current) => ({ ...current, phone: event.target.value }))} required /></label>
        <label className="field">বিকল্প ফোন<input name="alternatePhone" value={editForm.alternatePhone || ""} onChange={(event) => setEditForm((current) => ({ ...current, alternatePhone: event.target.value }))} /></label>
        <label className="field">গ্রাম<input name="village" value={editForm.village || ""} onChange={(event) => setEditForm((current) => ({ ...current, village: event.target.value }))} /></label>
        <label className="field">ইমেইল<input type="email" name="email" value={editForm.email || ""} onChange={(event) => setEditForm((current) => ({ ...current, email: event.target.value }))} /></label>
        <label className="field span-two">ঠিকানা<textarea name="address" value={editForm.address || ""} onChange={(event) => setEditForm((current) => ({ ...current, address: event.target.value }))} rows="2" /></label>
        <label className="field span-two">নোট<textarea name="notes" value={editForm.notes || ""} onChange={(event) => setEditForm((current) => ({ ...current, notes: event.target.value }))} rows="2" /></label>
      </div>
      {editError && <p className="form-error">{editError}</p>}
      <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setEditOpen(false)}>বাতিল</button><button className="primary-button" disabled={editSaving}>{editSaving ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}</button></div>
    </form>}
    {owner.address && <section className="owner-detail-card"><p className="eyebrow">ঠিকানা ও নোট</p><p>{owner.address}</p>{owner.notes && <p className="muted">{owner.notes}</p>}</section>}
    <section className="profile-section owner-animal-section"><div className="panel-heading"><div><p className="eyebrow">নিবন্ধিত পশু</p><h2>{animals.length.toLocaleString("bn-BD")}টি পশু</h2></div></div>
      {animals.length ? <div className="owner-animal-grid">{animals.map((animal) => <Link href={`/app/animals/${animal._id}`} className="owner-animal-card" key={animal._id}><span className="owner-animal-mark">🐄</span><span><strong>{animal.name || animal.animalCode}</strong><small>{animal.animalCode} · {speciesLabels[animal.species] || animal.species}</small></span><b>→</b></Link>)}</div> : <div className="records-empty compact-empty"><strong>এই মালিকের কোনো পশু নেই</strong><p>এই মালিকের নামে সরাসরি পশু নিবন্ধন করুন।</p><Link href={`/app/animals/new?ownerId=${owner._id}`} className="primary-button">＋ পশু যোগ করুন</Link></div>}
    </section>
    <ConfirmDialog open={confirmDelete} title="মালিক ডিলিট করবেন?" message="নিবন্ধিত পশু থাকলে মালিক ডিলিট করা যাবে না।" busy={false} onCancel={() => setConfirmDelete(false)} onConfirm={deleteOwner} />
  </main>;
}

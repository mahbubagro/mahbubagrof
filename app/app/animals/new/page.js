"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest, getToken } from "../../../../lib/api";
import { uploadClinicImage } from "../../../../lib/imageUpload";
import ImageUploadField from "../../../../components/ImageUploadField";
import SearchableSelect from "../../../../components/SearchableSelect";

const species = [["cattle", "গরু"], ["buffalo", "মহিষ"], ["goat", "ছাগল"], ["sheep", "ভেড়া"], ["dog", "কুকুর"], ["cat", "বিড়াল"], ["poultry", "হাঁস-মুরগি"], ["other", "অন্যান্য"]];

export default function NewAnimalPage() {
  const router = useRouter();
  const [owners, setOwners] = useState([]);
  const [form, setForm] = useState({ ownerId: "", species: "cattle", tagNumber: "", name: "", breed: "", sex: "unknown", birthDate: "", estimatedAgeMonths: "", weightKg: "", color: "", identifyingMarks: "", isPregnant: false, isLactating: false });
  const [imageFiles, setImageFiles] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.replace("/login?next=%2Fapp%2Fanimals%2Fnew");
      return;
    }
    apiRequest("/owners?limit=100", token)
      .then((data) => {
        const ownerId = new URLSearchParams(window.location.search).get("ownerId");
        setOwners(data.owners || []);
        if (ownerId) setForm((current) => ({ ...current, ownerId }));
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  function update(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = Object.fromEntries(Object.entries(form).filter(([, value]) => value !== ""));
      if (imageFiles.length) {
        setUploadingImage(true);
        payload.image = await uploadClinicImage(imageFiles[0], getToken(), "animals");
      }
      const result = await apiRequest("/animals", getToken(), { method: "POST", body: JSON.stringify(payload) });
      router.push("/app/animals?saved=1");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
      setUploadingImage(false);
    }
  }

  return (
    <main className="records-page form-page">
      <Link href="/app/animals" className="back-link">← পশুর তালিকায় ফিরুন</Link>
      <div className="form-heading"><p className="eyebrow">নতুন রোগী</p><h1>পশু নিবন্ধন</h1><p className="muted">একটি পশু একবারই নিবন্ধন করুন; পরের চিকিৎসাগুলো এই প্রোফাইলে যোগ হবে।</p></div>
      <form className="record-form" onSubmit={submit}>
        <section className="form-section"><h2>মৌলিক তথ্য</h2><div className="form-grid">
          <label className="field span-two">মালিক <SearchableSelect name="ownerId" value={form.ownerId} onChange={update} required placeholder="মালিক নির্বাচন করুন" ariaLabel="মালিক নির্বাচন" options={owners.map((owner) => ({ value: owner._id, label: `${owner.fullName} · ${owner.phones?.[0]?.number || "ফোন নেই"}`, searchText: owner.village || "" }))} />{owners.length === 0 && <small className="field-hint">আগে <Link href="/app/owners/new">নতুন মালিক যোগ করুন</Link></small>}</label>
          <label className="field">প্রজাতি <SearchableSelect name="species" value={form.species} onChange={update} ariaLabel="প্রজাতি" options={species.map(([value, label]) => ({ value, label }))} /></label>
          <label className="field">জাত<input name="breed" value={form.breed} onChange={update} placeholder="যেমন: দেশি" /></label>
          <label className="field">ট্যাগ নম্বর <input name="tagNumber" value={form.tagNumber} onChange={update} placeholder="ঐচ্ছিক" /></label>
          <label className="field">নাম <input name="name" value={form.name} onChange={update} placeholder="ঐচ্ছিক" /></label>
          <label className="field">লিঙ্গ <SearchableSelect name="sex" value={form.sex} onChange={update} ariaLabel="লিঙ্গ" options={[{ value: "unknown", label: "উল্লেখ নেই" }, { value: "male", label: "পুরুষ" }, { value: "female", label: "স্ত্রী" }]} /></label>
          <label className="field">জন্মতারিখ<input type="date" name="birthDate" value={form.birthDate} onChange={update} /></label>
          <label className="field">আনুমানিক বয়স (মাস)<input type="number" min="0" name="estimatedAgeMonths" value={form.estimatedAgeMonths} onChange={update} /></label>
          <label className="field">ওজন (কেজি)<input type="number" min="0" step="0.1" name="weightKg" value={form.weightKg} onChange={update} /></label>
          <label className="field">রং<input name="color" value={form.color} onChange={update} /></label>
          <label className="field span-two">বিশেষ চিহ্ন<textarea name="identifyingMarks" value={form.identifyingMarks} onChange={update} rows="2" /></label>
        </div></section>
        <section className="form-section"><h2>পশুর ছবি (ঐচ্ছিক)</h2><p className="image-section-hint">পরিচয় নিশ্চিত করতে পশুর একটি পরিষ্কার ছবি যোগ করুন।</p><ImageUploadField files={imageFiles} onChange={setImageFiles} /></section>
        {form.species !== "dog" && form.species !== "cat" && <section className="form-section"><h2>প্রযোজ্য অবস্থা</h2><div className="check-row"><label><input type="checkbox" name="isPregnant" checked={form.isPregnant} onChange={update} /> গর্ভবতী</label><label><input type="checkbox" name="isLactating" checked={form.isLactating} onChange={update} /> দুধ দিচ্ছে</label></div></section>}
        {error && <p className="form-error">{error}</p>}
        <div className="form-actions"><Link href="/app/animals" className="secondary-button">বাতিল</Link><button className="primary-button" disabled={saving || owners.length === 0}>{saving ? uploadingImage ? "ছবি আপলোড হচ্ছে..." : "সংরক্ষণ হচ্ছে..." : "পশু সংরক্ষণ করুন"}</button></div>
      </form>
    </main>
  );
}

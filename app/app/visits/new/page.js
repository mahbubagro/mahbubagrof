"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest, getToken } from "../../../../lib/api";
import { uploadClinicImage } from "../../../../lib/imageUpload";
import ImageUploadField from "../../../../components/ImageUploadField";

const toIso = (value) => value ? new Date(value).toISOString() : null;
const localDateValue = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const dateOnly = (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("bn-BD", { dateStyle: "medium" }) : "";

export default function NewVisitPage() {
  const router = useRouter();
  const [animals, setAnimals] = useState([]);
  const [cases, setCases] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [form, setForm] = useState({ animalId: "", caseMode: "existing", caseId: "", caseTitle: "", isChronic: false, visitedAt: "", locationType: "clinic", locationAddress: "", complaint: "", temperatureC: "", weightKg: "", diagnosis: "", treatment: "", testResults: "", doctorNotes: "", followUpAt: "", followUpNote: "", feeAmount: "", paidAmount: "", medicationName: "", medicationDose: "", medicationRoute: "", medicationFrequency: "", medicationDurationDays: "", medicationLastDoseDate: "", milkWithdrawalDays: "", meatWithdrawalDays: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.replace("/login?next=%2Fapp%2Fvisits%2Fnew");
      return;
    }
    apiRequest("/animals?limit=100", token)
      .then((data) => {
        setAnimals(data.animals || []);
        const animalId = new URLSearchParams(window.location.search).get("animalId");
        if (animalId && data.animals.some((animal) => animal._id === animalId)) {
          setForm((current) => ({ ...current, animalId }));
        }
      })
      .catch((requestError) => setError(requestError.message));
    setForm((current) => ({ ...current, visitedAt: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) }));
  }, []);

  useEffect(() => {
    if (!form.animalId) {
      setCases([]);
      return;
    }
    let active = true;
    apiRequest(`/cases?animalId=${encodeURIComponent(form.animalId)}&status=open`, getToken())
      .then((data) => {
        if (!active) return;
        const available = data.cases || [];
        setCases(available);
        if (available.length) setForm((current) => ({ ...current, caseId: current.caseId || available[0]._id, caseMode: current.caseMode || "existing" }));
        else setForm((current) => ({ ...current, caseMode: "new", caseId: "" }));
      })
      .catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, [form.animalId]);

  function update(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  const milkEnd = useMemo(() => {
    if (!form.medicationLastDoseDate || form.milkWithdrawalDays === "") return "";
    const date = new Date(`${form.medicationLastDoseDate}T00:00:00`);
    date.setDate(date.getDate() + Number(form.milkWithdrawalDays));
    return dateOnly(localDateValue(date));
  }, [form.medicationLastDoseDate, form.milkWithdrawalDays]);
  const meatEnd = useMemo(() => {
    if (!form.medicationLastDoseDate || form.meatWithdrawalDays === "") return "";
    const date = new Date(`${form.medicationLastDoseDate}T00:00:00`);
    date.setDate(date.getDate() + Number(form.meatWithdrawalDays));
    return dateOnly(localDateValue(date));
  }, [form.medicationLastDoseDate, form.meatWithdrawalDays]);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const token = getToken();
      const medication = form.medicationName.trim() ? [{
        name: form.medicationName,
        dose: form.medicationDose,
        route: form.medicationRoute,
        frequency: form.medicationFrequency,
        durationDays: form.medicationDurationDays,
        lastDoseDate: form.medicationLastDoseDate || null,
        milkWithdrawalDays: form.milkWithdrawalDays,
        meatWithdrawalDays: form.meatWithdrawalDays,
      }] : [];
      const payments = Number(form.paidAmount) > 0 ? [{ amount: Number(form.paidAmount) }] : [];
      setUploadingImages(imageFiles.length > 0);
      const images = [];
      for (const file of imageFiles) {
        images.push(await uploadClinicImage(file, token, "visits"));
      }
      let caseId = form.caseId;
      if (form.caseMode === "new") {
        const caseResult = await apiRequest("/cases", token, { method: "POST", body: JSON.stringify({ animalId: form.animalId, title: form.caseTitle, isChronic: form.isChronic }) });
        caseId = caseResult.case._id;
      }
      await apiRequest("/visits", token, {
        method: "POST",
        body: JSON.stringify({
          animalId: form.animalId,
          caseId,
          visitedAt: toIso(form.visitedAt),
          locationType: form.locationType,
          locationAddress: form.locationAddress,
          complaint: form.complaint,
          temperatureC: form.temperatureC,
          weightKg: form.weightKg,
          diagnosis: form.diagnosis,
          treatment: form.treatment,
          testResults: form.testResults,
          doctorNotes: form.doctorNotes,
          followUpAt: toIso(form.followUpAt),
          followUpNote: form.followUpNote,
          feeAmount: Number(form.feeAmount || 0),
          payments,
          medications: medication,
          images,
        }),
      });
      router.push(`/app/animals/${form.animalId}?saved=1`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
      setUploadingImages(false);
    }
  }

  return <main className="records-page form-page">
    <Link href={form.animalId ? `/app/animals/${form.animalId}` : "/app/cases"} className="back-link">← ফিরে যান</Link>
    <div className="form-heading"><p className="eyebrow">চিকিৎসার নথি</p><h1>নতুন ভিজিট</h1><p className="muted">আগের কেসে ফলো-আপ যোগ করুন, অথবা নতুন সমস্যা হলে নতুন কেস খুলুন।</p></div>
    <form className="record-form" onSubmit={submit}>
      <section className="form-section"><h2>পশু ও কেস</h2><div className="form-grid">
        <label className="field span-two">পশু নির্বাচন <select name="animalId" value={form.animalId} onChange={(event) => setForm((current) => ({ ...current, animalId: event.target.value, caseId: "", caseMode: "existing" }))} required><option value="">পশু নির্বাচন করুন</option>{animals.map((animal) => <option value={animal._id} key={animal._id}>{animal.animalCode} · {animal.name || "নাম নেই"} · {animal.ownerId?.fullName}</option>)}</select>{animals.length === 0 && <small className="field-hint"><Link href="/app/animals/new">আগে একটি পশু নিবন্ধন করুন</Link></small>}</label>
      </div>
      {form.animalId && <div className="case-choice"><label><input type="radio" name="caseMode" value="existing" checked={form.caseMode === "existing"} disabled={!cases.length} onChange={update} /> চলমান কেসে যোগ করুন</label><label><input type="radio" name="caseMode" value="new" checked={form.caseMode === "new"} onChange={update} /> নতুন কেস খুলুন</label></div>}
      {form.caseMode === "existing" && cases.length > 0 && <label className="field case-select">চলমান কেস <select name="caseId" value={form.caseId} onChange={update} required>{cases.map((item) => <option value={item._id} key={item._id}>{item.title}</option>)}</select></label>}
      {form.caseMode === "new" && <div className="form-grid case-new-fields"><label className="field span-two">কেসের শিরোনাম / মূল সমস্যা<input name="caseTitle" value={form.caseTitle} onChange={update} required placeholder="যেমন: জ্বর ও ক্ষুধামন্দা" /></label><label className="check-label"><input type="checkbox" name="isChronic" checked={form.isChronic} onChange={update} /> দীর্ঘমেয়াদি সমস্যা</label></div>}
      </section>
      <section className="form-section"><h2>ভিজিটের তথ্য</h2><div className="form-grid">
        <label className="field">তারিখ ও সময়<input type="datetime-local" name="visitedAt" value={form.visitedAt} onChange={update} required /></label>
        <label className="field">স্থান<select name="locationType" value={form.locationType} onChange={update}><option value="clinic">ক্লিনিক</option><option value="farm">খামার</option><option value="other">অন্যান্য</option></select></label>
        <label className="field span-two">ঠিকানা<input name="locationAddress" value={form.locationAddress} onChange={update} /></label>
        <label className="field span-two">উপসর্গ / অভিযোগ<textarea name="complaint" value={form.complaint} onChange={update} rows="2" /></label>
        <label className="field">তাপমাত্রা (°C)<input type="number" step="0.1" name="temperatureC" value={form.temperatureC} onChange={update} /></label>
        <label className="field">ওজন (কেজি)<input type="number" min="0" step="0.1" name="weightKg" value={form.weightKg} onChange={update} /></label>
        <label className="field span-two">রোগ নির্ণয়<textarea name="diagnosis" value={form.diagnosis} onChange={update} rows="2" /></label>
        <label className="field span-two">চিকিৎসা<textarea name="treatment" value={form.treatment} onChange={update} rows="2" /></label>
        <label className="field span-two">পরীক্ষার ফলাফল<textarea name="testResults" value={form.testResults} onChange={update} rows="2" /></label>
        </div><div className="visit-image-attachments"><h3>চিকিৎসার ছবি (ঐচ্ছিক)</h3><p className="image-section-hint">ক্ষত বা চিকিৎসার অগ্রগতির ছবি দিন। Cloudinary-তে সংরক্ষিত হবে—সংবেদনশীল ব্যক্তিগত তথ্য বা মানুষের মুখ থাকা ছবি এড়িয়ে চলুন। সর্বোচ্চ ৫টি ছবি।</p><ImageUploadField files={imageFiles} onChange={setImageFiles} multiple maxFiles={5} label="চিকিৎসার ছবি" /></div></section>
      <section className="form-section"><h2>ওষুধ (ঐচ্ছিক)</h2><div className="form-grid">
        <label className="field span-two">ওষুধের নাম<input name="medicationName" value={form.medicationName} onChange={update} /></label>
        <label className="field">ডোজ<input name="medicationDose" value={form.medicationDose} onChange={update} placeholder="যেমন: ৫ মি.লি." /></label>
        <label className="field">প্রয়োগের পথ<input name="medicationRoute" value={form.medicationRoute} onChange={update} placeholder="মুখে / ইনজেকশন" /></label>
        <label className="field">কতবার<input name="medicationFrequency" value={form.medicationFrequency} onChange={update} placeholder="দিনে ২ বার" /></label>
        <label className="field">কতদিন<input type="number" min="0" name="medicationDurationDays" value={form.medicationDurationDays} onChange={update} /></label>
        {form.medicationName.trim() && <><label className="field">শেষ ডোজের তারিখ<input type="date" name="medicationLastDoseDate" value={form.medicationLastDoseDate} onChange={update} /></label>
        <label className="field">দুধের withdrawal (দিন)<input type="number" min="0" name="milkWithdrawalDays" value={form.milkWithdrawalDays} onChange={update} /></label>
        <label className="field">মাংসের withdrawal (দিন)<input type="number" min="0" name="meatWithdrawalDays" value={form.meatWithdrawalDays} onChange={update} /></label></>}
      </div>{(milkEnd || meatEnd) && <div className="withdrawal-preview">{milkEnd && <span>দুধ ব্যবহার নিরাপদ: <strong>{milkEnd}</strong></span>}{meatEnd && <span>মাংস ব্যবহার নিরাপদ: <strong>{meatEnd}</strong></span>}</div>}</section>
      <section className="form-section"><h2>ফলো-আপ ও ফি</h2><div className="form-grid">
        <label className="field">ফলো-আপের তারিখ<input type="datetime-local" name="followUpAt" value={form.followUpAt} onChange={update} /></label>
        <label className="field">মোট ফি (৳)<input type="number" min="0" step="0.01" name="feeAmount" value={form.feeAmount} onChange={update} /></label>
        <label className="field">এখন পরিশোধ (৳)<input type="number" min="0" step="0.01" name="paidAmount" value={form.paidAmount} onChange={update} /></label>
        <label className="field span-two">ফলো-আপ নোট<textarea name="followUpNote" value={form.followUpNote} onChange={update} rows="2" placeholder="পরের দেখা সম্পর্কে বা মালিককে প্রদেয় নির্দেশনা" /></label>
        <label className="field span-two">অভ্যন্তরীণ ডাক্তার নোট<textarea name="doctorNotes" value={form.doctorNotes} onChange={update} rows="2" placeholder="কর্মীদের জন্য ব্যক্তিগত ক্লিনিকাল নোট" /></label>
      </div></section>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions"><Link href={form.animalId ? `/app/animals/${form.animalId}` : "/app/cases"} className="secondary-button">বাতিল</Link><button className="primary-button" disabled={saving || !animals.length}>{saving ? uploadingImages ? "ছবি আপলোড হচ্ছে..." : "সংরক্ষণ হচ্ছে..." : "ভিজিট সংরক্ষণ করুন"}</button></div>
    </form>
  </main>;
}

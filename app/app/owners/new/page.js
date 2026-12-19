"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest, getToken } from "../../../../lib/api";

export default function NewOwnerPage() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: "", phone: "", alternatePhone: "", village: "", address: "", email: "", notes: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const phones = [
      { number: form.phone, label: "primary" },
      ...(form.alternatePhone.trim() ? [{ number: form.alternatePhone, label: "alternate" }] : []),
    ];
    try {
      const { phone, alternatePhone, ...ownerFields } = form;
      await apiRequest("/owners", getToken(), { method: "POST", body: JSON.stringify({ ...ownerFields, phones }) });
      router.push("/app/owners?saved=1");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return <main className="records-page form-page">
    <Link href="/app/owners" className="back-link">← মালিকের তালিকায় ফিরুন</Link>
    <div className="form-heading"><p className="eyebrow">নতুন যোগাযোগ</p><h1>মালিক যোগ করুন</h1><p className="muted">একজন মালিকের একাধিক পশু এই প্রোফাইলে যুক্ত করা যাবে।</p></div>
    <form className="record-form" onSubmit={submit}>
      <section className="form-section"><h2>মালিকের তথ্য</h2><div className="form-grid">
        <label className="field span-two">পূর্ণ নাম<input name="fullName" value={form.fullName} onChange={update} required maxLength="120" /></label>
        <label className="field">প্রধান ফোন নম্বর<input name="phone" type="tel" value={form.phone} onChange={update} required /></label>
        <label className="field">বিকল্প ফোন নম্বর<input name="alternatePhone" type="tel" value={form.alternatePhone} onChange={update} /></label>
        <label className="field">গ্রাম<input name="village" value={form.village} onChange={update} /></label>
        <label className="field">ইমেইল (ঐচ্ছিক)<input name="email" type="email" value={form.email} onChange={update} /></label>
        <label className="field span-two">সম্পূর্ণ ঠিকানা<textarea name="address" value={form.address} onChange={update} rows="2" /></label>
        <label className="field span-two">নোট<textarea name="notes" value={form.notes} onChange={update} rows="3" /></label>
      </div></section>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions"><Link href="/app/owners" className="secondary-button">বাতিল</Link><button className="primary-button" disabled={saving}>{saving ? "সংরক্ষণ হচ্ছে..." : "মালিক সংরক্ষণ করুন"}</button></div>
    </form>
  </main>;
}

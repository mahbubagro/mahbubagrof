"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest, getToken } from "../../../lib/api";
import LoadingState from "../../../components/LoadingState";
import ConfirmDialog from "../../../components/ConfirmDialog";
import SearchableSelect from "../../../components/SearchableSelect";

const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const formatDate = (date) => new Intl.DateTimeFormat("bn-BD", { dateStyle: "full" }).format(date);
const formatTime = (value) => new Intl.DateTimeFormat("bn-BD", { hour: "numeric", minute: "2-digit" }).format(new Date(value));

export default function AppointmentsPage() {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));
  const [appointments, setAppointments] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [animalsLoading, setAnimalsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ animalId: "", title: "", startsAt: "", durationMinutes: "30", notes: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [editId, setEditId] = useState("");
  const [editForm, setEditForm] = useState({ animalId: "", title: "", startsAt: "", durationMinutes: "30", notes: "", status: "scheduled" });
  const [confirmId, setConfirmId] = useState("");

  useEffect(() => {
    const token = getToken();
    let active = true;
    apiRequest("/animals?page=1&limit=100", token)
      .then(async (firstPage) => {
        const pageCount = Math.ceil((firstPage.pagination?.total || firstPage.animals?.length || 0) / (firstPage.pagination?.limit || 100));
        const remainingPages = await Promise.all(Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) => (
          apiRequest(`/animals?page=${index + 2}&limit=100`, token)
        )));
        if (active) setAnimals([...(firstPage.animals || []), ...remainingPages.flatMap((page) => page.animals || [])]);
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setAnimalsLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const token = getToken();
    const start = new Date(month.getFullYear(), month.getMonth(), 1);
    const end = new Date(month.getFullYear(), month.getMonth() + 1, 0, 23, 59, 59, 999);
    let active = true;
    setLoading(true);
    setError("");
    const query = `from=${encodeURIComponent(start.toISOString())}&to=${encodeURIComponent(end.toISOString())}&limit=500`;
    apiRequest(`/appointments?${query}&page=1`, token)
      .then(async (firstPage) => {
        const pageCount = Math.ceil((firstPage.pagination?.total || firstPage.appointments?.length || 0) / (firstPage.pagination?.limit || 500));
        const remainingPages = await Promise.all(Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) => (
          apiRequest(`/appointments?${query}&page=${index + 2}`, token)
        )));
        if (active) setAppointments([...(firstPage.appointments || []), ...remainingPages.flatMap((page) => page.appointments || [])]);
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [month]);

  const calendarDays = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const gridStart = new Date(first);
    gridStart.setDate(first.getDate() - first.getDay());
    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(gridStart);
      day.setDate(gridStart.getDate() + index);
      return day;
    });
  }, [month]);

  const appointmentsByDate = useMemo(() => appointments.reduce((grouped, appointment) => {
    const key = dateKey(new Date(appointment.startsAt));
    grouped[key] = [...(grouped[key] || []), appointment];
    return grouped;
  }, {}), [appointments]);
  const selectedAppointments = appointmentsByDate[selectedDate] || [];

  function changeMonth(offset) {
    const nextMonth = new Date(month.getFullYear(), month.getMonth() + offset, 1);
    setMonth(nextMonth);
    setSelectedDate(dateKey(nextMonth));
  }

  function selectDay(day) {
    setSelectedDate(dateKey(day));
    if (day.getMonth() !== month.getMonth()) setMonth(new Date(day.getFullYear(), day.getMonth(), 1));
  }

  function startCreate() {
    setForm((current) => ({ ...current, startsAt: `${selectedDate}T10:00` }));
    setShowForm(true);
  }

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const result = await apiRequest("/appointments", getToken(), {
        method: "POST",
        body: JSON.stringify({ ...form, startsAt: new Date(form.startsAt).toISOString(), durationMinutes: Number(form.durationMinutes) }),
      });
      setAppointments((current) => [...current, result.appointment].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)));
      setSelectedDate(dateKey(new Date(result.appointment.startsAt)));
      setMonth(new Date(new Date(result.appointment.startsAt).getFullYear(), new Date(result.appointment.startsAt).getMonth(), 1));
      setShowForm(false);
      setForm({ animalId: "", title: "", startsAt: "", durationMinutes: "30", notes: "" });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(appointmentId, status) {
    setUpdatingId(appointmentId);
    setError("");
    try {
      const result = await apiRequest(`/appointments/${appointmentId}`, getToken(), { method: "PATCH", body: JSON.stringify({ status }) });
      setAppointments((current) => current.map((item) => item._id === appointmentId ? { ...item, ...result.appointment } : item));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingId("");
    }
  }

  function startEdit(appointment) {
    setEditId(appointment._id);
    setEditForm({
      animalId: appointment.animalId?._id || "",
      title: appointment.title || "",
      startsAt: appointment.startsAt ? new Date(appointment.startsAt).toISOString().slice(0, 16) : "",
      durationMinutes: String(appointment.durationMinutes || 30),
      notes: appointment.notes || "",
      status: appointment.status || "scheduled",
    });
  }

  async function submitEdit(event) {
    event.preventDefault();
    setUpdatingId(editId);
    setError("");
    try {
      const result = await apiRequest(`/appointments/${editId}`, getToken(), {
        method: "PATCH",
        body: JSON.stringify({
          ...editForm,
          startsAt: new Date(editForm.startsAt).toISOString(),
          durationMinutes: Number(editForm.durationMinutes),
        }),
      });
      setAppointments((current) => current.map((item) => item._id === editId ? { ...item, ...result.appointment } : item).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)));
      setEditId("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingId("");
    }
  }

  async function deleteAppointment() {
    if (!confirmId) return;
    setUpdatingId(confirmId);
    setError("");
    try {
      await apiRequest(`/appointments/${confirmId}`, getToken(), { method: "DELETE" });
      setAppointments((current) => current.filter((item) => item._id !== confirmId));
      if (editId === confirmId) setEditId("");
      setConfirmId("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingId("");
    }
  }

  return <main className="records-page">
    <header className="records-header">
      <Link href="/app/dashboard" className="back-link">← ড্যাশবোর্ড</Link>
      <div className="records-title-row"><div><p className="eyebrow">সময়সূচি</p><h1>অ্যাপয়েন্টমেন্ট</h1><p className="muted">পশুর ভিজিট পরিকল্পনা করুন এবং দিনের রিমাইন্ডার দেখুন।</p></div><button type="button" className="primary-button" onClick={startCreate} disabled={!animals.length}>＋ অ্যাপয়েন্টমেন্ট</button></div>
    </header>
    {error && <div className="records-error" role="alert">{error}</div>}
    {showForm && <form className="appointment-form record-form" onSubmit={submit}>
      <div className="panel-heading"><div><p className="eyebrow">নতুন সময়সূচি</p><h2>অ্যাপয়েন্টমেন্ট যোগ করুন</h2></div><button className="edit-close" type="button" onClick={() => setShowForm(false)} aria-label="ফর্ম বন্ধ করুন">×</button></div>
      <div className="form-grid">
        <label className="field">পশু নির্বাচন<SearchableSelect name="animalId" value={form.animalId} onChange={updateForm} required placeholder="পশু নির্বাচন করুন" ariaLabel="পশু নির্বাচন" options={animals.map((animal) => ({ value: animal._id, label: `${animal.animalCode} · ${animal.name || "নাম নেই"}`, searchText: `${animal.tagNumber || ""} ${animal.breed || ""}` }))} /></label>
        <label className="field">কারণ<input name="title" value={form.title} onChange={updateForm} maxLength="200" required placeholder="যেমন: নিয়মিত পরীক্ষা" /></label>
        <label className="field">তারিখ ও সময়<input type="datetime-local" name="startsAt" value={form.startsAt} onChange={updateForm} required /></label>
        <label className="field">সময় (মিনিট)<input type="number" name="durationMinutes" min="5" max="480" value={form.durationMinutes} onChange={updateForm} required /></label>
        <label className="field span-two">নোট<textarea name="notes" value={form.notes} onChange={updateForm} rows="2" maxLength="2000" /></label>
      </div>
      <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>বাতিল</button><button className="primary-button" disabled={saving}>{saving ? "সংরক্ষণ হচ্ছে..." : "সময়সূচি সংরক্ষণ"}</button></div>
    </form>}
    <section className="calendar-layout">
      <div className="calendar-panel">
        <div className="calendar-heading"><button type="button" onClick={() => changeMonth(-1)} aria-label="আগের মাস">‹</button><h2>{new Intl.DateTimeFormat("bn-BD", { month: "long", year: "numeric" }).format(month)}</h2><button type="button" onClick={() => changeMonth(1)} aria-label="পরের মাস">›</button></div>
        <div className="calendar-grid calendar-weekdays">{["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"].map((day) => <span key={day}>{day}</span>)}</div>
        {loading ? <LoadingState label="সময়সূচি লোড হচ্ছে..." compact /> : <div className="calendar-grid">{calendarDays.map((day) => {
          const key = dateKey(day);
          const isCurrentMonth = day.getMonth() === month.getMonth();
          return <button type="button" key={key} className={`calendar-day${isCurrentMonth ? "" : " outside-month"}${selectedDate === key ? " selected" : ""}${appointmentsByDate[key]?.length ? " has-appointments" : ""}`} onClick={() => selectDay(day)} aria-label={`${formatDate(day)}${appointmentsByDate[key]?.length ? `, ${appointmentsByDate[key].length}টি অ্যাপয়েন্টমেন্ট` : ""}`} aria-pressed={selectedDate === key}><span>{new Intl.NumberFormat("bn-BD").format(day.getDate())}</span>{appointmentsByDate[key]?.length > 0 && <i />}</button>;
        })}</div>}
      </div>
      <aside className="calendar-agenda">
        <div className="panel-heading"><div><p className="eyebrow">নির্বাচিত দিন</p><h2>{formatDate(new Date(`${selectedDate}T12:00:00`))}</h2></div></div>
        {selectedAppointments.length ? <div className="appointment-list">{selectedAppointments.map((appointment) => <article className="appointment-card" key={appointment._id}>
          <div className="appointment-card-time">{formatTime(appointment.startsAt)}</div>
          <div className="appointment-card-details"><strong>{appointment.title}</strong><span>{appointment.animalId?.animalCode} · {appointment.animalId?.name || "নাম নেই"}</span>{appointment.notes && <small>{appointment.notes}</small>}</div>
          <SearchableSelect ariaLabel={`${appointment.title} এর অবস্থা`} value={appointment.status} disabled={updatingId === appointment._id} onChange={(event) => updateStatus(appointment._id, event.target.value)} className="appointment-status-select" options={[{ value: "scheduled", label: "নির্ধারিত" }, { value: "completed", label: "সম্পন্ন" }, { value: "cancelled", label: "বাতিল" }]} />
          <div className="appointment-card-actions"><button type="button" className="subtle-button" onClick={() => startEdit(appointment)}>এডিট</button><button type="button" className="danger-button" disabled={updatingId === appointment._id} onClick={() => setConfirmId(appointment._id)}>ডিলিট</button></div>
        </article>)}</div> : <div className="appointment-empty"><strong>এই দিনে কোনো অ্যাপয়েন্টমেন্ট নেই</strong><p>সময়সূচি যোগ করে রিমাইন্ডার তৈরি করুন।</p><button className="subtle-button" type="button" onClick={startCreate} disabled={!animals.length}>＋ যোগ করুন</button></div>}
      </aside>
    </section>
    {editId && <div className="appointment-edit-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) setEditId("");
    }}>
      <form className="appointment-form appointment-edit-form record-form" onSubmit={submitEdit}>
      <div className="panel-heading"><div><p className="eyebrow">অ্যাপয়েন্টমেন্ট এডিট</p><h2>সময়সূচি পরিবর্তন</h2></div><button className="edit-close" type="button" onClick={() => setEditId("")} aria-label="এডিট বন্ধ করুন">×</button></div>
      <div className="form-grid">
        <label className="field">পশু<SearchableSelect name="animalId" value={editForm.animalId} onChange={(event) => setEditForm((current) => ({ ...current, animalId: event.target.value }))} required placeholder="পশু নির্বাচন করুন" ariaLabel="এডিটের জন্য পশু নির্বাচন" options={animals.map((animal) => ({ value: animal._id, label: `${animal.animalCode} · ${animal.name || "নাম নেই"}` }))} /></label>
        <label className="field">কারণ<input value={editForm.title} onChange={(event) => setEditForm((current) => ({ ...current, title: event.target.value }))} maxLength="200" required /></label>
        <label className="field">তারিখ ও সময়<input type="datetime-local" value={editForm.startsAt} onChange={(event) => setEditForm((current) => ({ ...current, startsAt: event.target.value }))} required /></label>
        <label className="field">সময় (মিনিট)<input type="number" min="5" max="480" value={editForm.durationMinutes} onChange={(event) => setEditForm((current) => ({ ...current, durationMinutes: event.target.value }))} required /></label>
        <label className="field">অবস্থা<SearchableSelect value={editForm.status} onChange={(event) => setEditForm((current) => ({ ...current, status: event.target.value }))} ariaLabel="অ্যাপয়েন্টমেন্টের অবস্থা" options={[{ value: "scheduled", label: "নির্ধারিত" }, { value: "completed", label: "সম্পন্ন" }, { value: "cancelled", label: "বাতিল" }]} /></label>
        <label className="field span-two">নোট<textarea rows="2" value={editForm.notes} onChange={(event) => setEditForm((current) => ({ ...current, notes: event.target.value }))} /></label>
      </div>
      <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setEditId("")}>বাতিল</button><button className="primary-button" disabled={updatingId === editId}>{updatingId === editId ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}</button></div>
      </form>
    </div>}
    {!animals.length && !animalsLoading && <div className="records-empty compact-empty"><strong>অ্যাপয়েন্টমেন্টের আগে পশু নিবন্ধন করুন</strong><p>সময়সূচি একটি নিবন্ধিত পশুর সঙ্গে যুক্ত থাকবে।</p><Link className="primary-button" href="/app/animals/new">＋ পশু নিবন্ধন</Link></div>}
    <ConfirmDialog open={Boolean(confirmId)} title="অ্যাপয়েন্টমেন্ট ডিলিট করবেন?" message="এই অ্যাপয়েন্টমেন্টটি স্থায়ীভাবে মুছে যাবে।" busy={Boolean(updatingId && confirmId)} onCancel={() => setConfirmId("")} onConfirm={deleteAppointment} />
  </main>;
}

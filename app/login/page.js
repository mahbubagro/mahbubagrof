"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DEMO_CREDENTIALS, DEMO_TOKEN, demoModeEnabled } from "../../lib/demo";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function LoginPage() {
  const router = useRouter();
  const [destination, setDestination] = useState("/app/dashboard");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const requestedPath = new URLSearchParams(window.location.search).get("next");
    const nextPath = requestedPath?.startsWith("/app/") ? requestedPath : "/app/dashboard";
    setDestination(nextPath);
    const token = sessionStorage.getItem("mahbubagro-token");
    if (token && (token !== DEMO_TOKEN || demoModeEnabled)) router.replace(nextPath);
  }, [router]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (demoModeEnabled
        && email.trim().toLowerCase() === DEMO_CREDENTIALS.email
        && password === DEMO_CREDENTIALS.password) {
        sessionStorage.setItem("mahbubagro-token", DEMO_TOKEN);
        router.replace(destination);
        return;
      }
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || "লগইন করা যায়নি");
      sessionStorage.setItem("mahbubagro-token", payload.token);
      router.replace(destination);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  }

  return <main className="login-page">
    <Link href="/" className="login-home-link">← মাহবুব এগ্রো ওয়েবসাইট</Link>
    <section className="login-card">
      <div className="brand-mark">ম</div>
      <p className="eyebrow">MAHBUB AGRO · CLINIC</p>
      <h1>আপনার ক্লিনিকে স্বাগতম</h1>
      <p className="muted">চালিয়ে যেতে আপনার অ্যাকাউন্টে প্রবেশ করুন।</p>
      <form onSubmit={submit} className="login-form">
        <label>ইমেইল<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>পাসওয়ার্ড<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        {error && <p className="form-error">{error}</p>}
        <button className="primary-button full-width" type="submit" disabled={loading}>{loading ? "প্রবেশ করা হচ্ছে..." : "লগইন করুন"} <span aria-hidden="true">→</span></button>
      </form>
      {demoModeEnabled && <aside className="demo-credentials">
        <div><strong>লোকাল ডেমো লগইন</strong><p><span>ইমেইল</span><code>{DEMO_CREDENTIALS.email}</code><span>পাসওয়ার্ড</span><code>{DEMO_CREDENTIALS.password}</code></p></div>
        <button type="button" onClick={() => { setEmail(DEMO_CREDENTIALS.email); setPassword(DEMO_CREDENTIALS.password); }}>তথ্য পূরণ</button>
      </aside>}
      <p className="login-help">প্রথম অ্যাডমিন অ্যাকাউন্টটি backend-এর setup script দিয়ে তৈরি করুন।</p>
    </section>
  </main>;
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DEMO_CREDENTIALS, DEMO_TOKEN, demoModeEnabled } from "../../lib/demo";
import { getToken } from "../../lib/api";
import LoadingState from "../../components/LoadingState";

const API_URL = process.env.NEXT_PUBLIC_API_URL
  || (process.env.NODE_ENV === "development" ? "http://localhost:5000/api/v1" : "");

export default function LoginPage() {
  const router = useRouter();
  const [destination, setDestination] = useState("/app/dashboard");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const requestedPath = new URLSearchParams(window.location.search).get("next");
    const nextPath = requestedPath?.startsWith("/app/") ? requestedPath : "/app/dashboard";
    setDestination(nextPath);
    const token = getToken();
    if (token && (token !== DEMO_TOKEN || demoModeEnabled)) {
      setRedirecting(true);
      router.replace(nextPath);
    }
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
      if (!API_URL) {
        throw new Error("Backend API URL সেট করা নেই। Vercel-এর NEXT_PUBLIC_API_URL-এ Render API address দিয়ে নতুন করে deploy করুন।");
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
      return;
    } catch (loginError) {
      setError(loginError instanceof TypeError
        ? "Backend-এর সাথে সংযোগ করা যাচ্ছে না। Render service চালু আছে কি না, NEXT_PUBLIC_API_URL সঠিক কি না এবং backend-এর CORS-এ এই website-এর origin অনুমোদিত কি না যাচাই করুন।"
        : loginError.message);
    } finally {
      if (!sessionStorage.getItem("mahbubagro-token")) setLoading(false);
    }
  }

  return <main className="login-page">
    {(loading || redirecting) && <LoadingState label={redirecting ? "আপনার ক্লিনিক খোলা হচ্ছে..." : "নিরাপদে লগইন করা হচ্ছে..."} overlay />}
    <Link href="/" className="login-home-link">← মাহবুব এগ্রো ওয়েবসাইট</Link>
    <section className="login-card">
      <div className="brand-mark">ম</div>
      <p className="eyebrow">MAHBUB AGRO · CLINIC</p>
      <h1>আপনার ক্লিনিকে স্বাগতম</h1>
      <p className="muted">চালিয়ে যেতে আপনার অ্যাকাউন্টে প্রবেশ করুন।</p>
      <form onSubmit={submit} className="login-form">
        <label>ইমেইল<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>পাসওয়ার্ড
          <span className="password-input-wrap">
            <input type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            <button
              className="password-toggle"
              type="button"
              aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {showPassword
                  ? <><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.2 0 8.5 4.5 9.5 7-.4 1-1.3 2.2-2.5 3.3" /><path d="M6.2 6.2C3.9 7.6 2.7 9.8 2.5 12c.5 1.3 1.5 2.8 3.4 4.1A10.5 10.5 0 0 0 12 18" /></>
                  : <><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" /><circle cx="12" cy="12" r="2.5" /></>}
              </svg>
            </button>
          </span>
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="primary-button full-width" type="submit" disabled={loading}>{loading ? <><span className="button-spinner" aria-hidden="true" />প্রবেশ করা হচ্ছে...</> : <>লগইন করুন <span aria-hidden="true">→</span></>}</button>
      </form>
      {demoModeEnabled && <aside className="demo-credentials">
        <div><strong>লোকাল ডেমো লগইন</strong><p><span>ইমেইল</span><code>{DEMO_CREDENTIALS.email}</code><span>পাসওয়ার্ড</span><code>{DEMO_CREDENTIALS.password}</code></p></div>
        <button type="button" onClick={() => { setEmail(DEMO_CREDENTIALS.email); setPassword(DEMO_CREDENTIALS.password); }}>তথ্য পূরণ</button>
      </aside>}
      <p className="login-help">প্রথম অ্যাডমিন অ্যাকাউন্টটি backend-এর setup script দিয়ে তৈরি করুন।</p>
    </section>
  </main>;
}

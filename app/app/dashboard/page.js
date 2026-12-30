"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DEMO_SEARCH_RESULTS, DEMO_SUMMARY, DEMO_TOKEN, demoModeEnabled } from "../../../lib/demo";
import LoadingState from "../../../components/LoadingState";
import SearchableSelect from "../../../components/SearchableSelect";
import { getToken } from "../../../lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

async function request(path, token, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "অনুরোধটি সম্পন্ন করা যায়নি");
  return payload;
}

function Icon({ name }) {
  const common = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  const paths = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></>,
    animals: <><path d="M12 12c-2.8-3.5-7.5-2.6-7.5 1.1 0 2.4 2.4 4.1 4.3 6.1 1 1 2.3 1 3.2-.1 1.8-2 4.3-3.7 4.3-6 0-3.8-4.3-4.6-7.1-1.1Z" /><path d="M5 8 3.5 5M9 7 8.5 3M15 7l.5-4M19 8l1.5-3" /></>,
    owners: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.2a3 3 0 0 1 0 5.6M18 14a5 5 0 0 1 3 4.6V20" /></>,
    cases: <><path d="M4 5h16v15H4zM8 3v4M16 3v4M8 11h8M8 15h5" /></>,
    reminders: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    cow: <><path d="M4 11 2.5 7l4 2M20 11l1.5-4-4 2M5 10h14v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" /><path d="M9 14h.01M15 14h.01M9 18h6" /></>,
  };
  return <svg {...common}>{paths[name] || paths.home}</svg>;
}

function Dashboard({ token, onLogout }) {
  const isDemo = demoModeEnabled && token === DEMO_TOKEN;
  const [summary, setSummary] = useState(null);
  const [query, setQuery] = useState("");
  const [searchFilters, setSearchFilters] = useState({ entity: "", species: "", status: "", from: "", to: "" });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [clockLabel, setClockLabel] = useState("");
  const searchRef = useRef(null);
  const hasFilters = Object.values(searchFilters).some(Boolean);
  const dateRangeInvalid = Boolean(searchFilters.from && searchFilters.to && searchFilters.from > searchFilters.to);

  useEffect(() => {
    function focusSearch(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  useEffect(() => {
    const timeFormatter = new Intl.DateTimeFormat("bn-BD", {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    });
    const updateClock = () => setClockLabel(timeFormatter.format(new Date()));
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isDemo) {
      setSummary(DEMO_SUMMARY);
      setLoading(false);
      return undefined;
    }
    let active = true;
    request("/dashboard/summary", token)
      .then((data) => { if (active) setSummary(data); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isDemo, token]);

  useEffect(() => {
    if (!query.trim() && !hasFilters) {
      setResults([]);
      return undefined;
    }
    if (dateRangeInvalid) {
      setResults([]);
      setSearching(false);
      return undefined;
    }
    if (isDemo) {
      const normalizedQuery = query.trim().toLocaleLowerCase("bn-BD");
      const speciesLabels = { cattle: "গরু", buffalo: "মহিষ", goat: "ছাগল", sheep: "ভেড়া", dog: "কুকুর", cat: "বিড়াল", poultry: "হাঁস-মুরগি", other: "অন্যান্য" };
      setResults(DEMO_SEARCH_RESULTS.filter((item) => (
        (!normalizedQuery || `${item.title} ${item.subtitle}`.toLocaleLowerCase("bn-BD").includes(normalizedQuery))
        && (!searchFilters.entity || item.type === searchFilters.entity)
        && (!searchFilters.species || item.type !== "animal" || `${item.title} ${item.subtitle}`.includes(speciesLabels[searchFilters.species]))
        && (!searchFilters.status || item.status === searchFilters.status)
        && (!searchFilters.from || (item.createdAt && item.createdAt >= searchFilters.from))
        && (!searchFilters.to || (item.createdAt && item.createdAt <= searchFilters.to))
      )));
      setSearching(false);
      return undefined;
    }
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    for (const [key, value] of Object.entries(searchFilters)) {
      if (value) params.set(key, value);
    }
    let active = true;
    const timer = setTimeout(() => {
      setSearching(true);
      request(`/search?${params.toString()}`, token)
        .then((data) => { if (active) setResults(data.results || []); })
        .catch((requestError) => { if (active) setError(requestError.message); })
        .finally(() => { if (active) setSearching(false); });
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [dateRangeInvalid, hasFilters, isDemo, query, searchFilters, token]);

  const [dateLabel, setDateLabel] = useState("");
  const [greeting, setGreeting] = useState("শুভ সকাল");

  useEffect(() => {
    const dateFormatter = new Intl.DateTimeFormat("bn-BD", { dateStyle: "full" });
    const updateDateAndGreeting = () => {
      const now = new Date();
      setDateLabel(dateFormatter.format(now));
      const hour = now.getHours();
      setGreeting(hour < 12 ? "শুভ সকাল" : hour < 17 ? "শুভ দুপুর" : hour < 20 ? "শুভ বিকাল" : "শুভ সন্ধ্যা");
    };
    updateDateAndGreeting();
    const timer = window.setInterval(updateDateAndGreeting, 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (loading) return <LoadingState label="ড্যাশবোর্ড প্রস্তুত হচ্ছে..." />;
  if (error && !summary) return <main className="loading-screen"><div className="error-card"><strong>সার্ভারের সাথে সংযোগ করা যাচ্ছে না</strong><p>{error}</p><button className="text-button" onClick={onLogout}>আবার লগইন করুন</button></div></main>;

  const stats = [
    { label: "মোট পশু", value: summary?.animals ?? 0, hint: "নিবন্ধিত রোগী", icon: "animals", tone: "mint", href: "/app/animals" },
    { label: "চলমান কেস", value: summary?.openCases ?? 0, hint: "চিকিৎসাধীন", icon: "cases", tone: "blue", href: "/app/cases" },
    { label: "আজকের ফলো-আপ", value: summary?.followUpsToday ?? 0, hint: "আজ দেখা দরকার", icon: "reminders", tone: "peach", href: "/app/dashboard#reminders" },
    { label: "আজকের অ্যাপয়েন্টমেন্ট", value: summary?.todayAppointments?.length ?? 0, hint: "আজ নির্ধারিত", icon: "clock", tone: "lavender", href: "/app/appointments" },
  ];

  return (
    <div className="dashboard-view">
        <header className="topbar">
          <div className="breadcrumb">ওয়ার্কস্পেস <span>/</span> <strong>ড্যাশবোর্ড</strong></div>
          <div className="topbar-actions"><span className="date-chip"><span className="topbar-time">{clockLabel}</span><Icon name="clock" />{dateLabel}</span><button className="icon-button" aria-label="রিমাইন্ডার" onClick={() => document.getElementById("reminders")?.scrollIntoView({ behavior: "smooth", block: "start" })}><Icon name="reminders" /><i /></button><div className="avatar">ডা</div></div>
        </header>

        <div className="content-wrap">
          {isDemo && <div className="demo-mode-banner"><strong>ডেমো মোড</strong><span>এখানে নমুনা তথ্য দেখানো হচ্ছে; এটি backend-এ সংরক্ষিত নয়।</span></div>}
          <section className="welcome-row">
            <div><p className="eyebrow">আপনার ক্লিনিকের সারাংশ</p><h1>{greeting} 👋</h1><p className="muted">আজকের কাজ এবং রোগীদের আপডেট এক নজরে দেখুন।</p></div>
            <Link className="primary-button" href="/app/visits/new"><Icon name="plus" /> নতুন ভিজিট</Link>
          </section>

          <section className="search-panel">
            <div className="search-input-wrap"><Icon name="search" /><input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="মালিক, ফোন, পশুর ID, রোগ বা ওষুধ দিয়ে খুঁজুন..." /><kbd>Ctrl/⌘ K</kbd></div>
            <div className="search-filter-row" aria-label="সার্চ ফিল্টার">
              <SearchableSelect ariaLabel="রেকর্ডের ধরন" value={searchFilters.entity} onChange={(event) => setSearchFilters((current) => ({ ...current, entity: event.target.value }))} className="dashboard-search-select" options={[{ value: "", label: "সব রেকর্ড" }, { value: "owner", label: "মালিক" }, { value: "animal", label: "পশু" }, { value: "case", label: "কেস" }, { value: "visit", label: "ভিজিট" }]} />
              <SearchableSelect ariaLabel="প্রজাতি" value={searchFilters.species} onChange={(event) => setSearchFilters((current) => ({ ...current, species: event.target.value }))} className="dashboard-search-select" options={[{ value: "", label: "সব প্রজাতি" }, { value: "cattle", label: "গরু" }, { value: "buffalo", label: "মহিষ" }, { value: "goat", label: "ছাগল" }, { value: "sheep", label: "ভেড়া" }, { value: "dog", label: "কুকুর" }, { value: "cat", label: "বিড়াল" }, { value: "poultry", label: "হাঁস-মুরগি" }, { value: "other", label: "অন্যান্য" }]} />
              <SearchableSelect ariaLabel="কেসের অবস্থা" value={searchFilters.status} onChange={(event) => setSearchFilters((current) => ({ ...current, status: event.target.value }))} className="dashboard-search-select" options={[{ value: "", label: "সব অবস্থা" }, { value: "open", label: "চলমান" }, { value: "resolved", label: "সুস্থ" }, { value: "archived", label: "আর্কাইভ" }]} />
              <label className="search-date-field"><span>শুরু</span><input aria-label="শুরুর তারিখ" type="date" max={searchFilters.to || undefined} value={searchFilters.from} onChange={(event) => setSearchFilters((current) => ({ ...current, from: event.target.value }))} /></label>
              <label className="search-date-field"><span>শেষ</span><input aria-label="শেষের তারিখ" type="date" min={searchFilters.from || undefined} value={searchFilters.to} onChange={(event) => setSearchFilters((current) => ({ ...current, to: event.target.value }))} /></label>
              {hasFilters && <button className="search-filter-reset" type="button" onClick={() => setSearchFilters({ entity: "", species: "", status: "", from: "", to: "" })}>ফিল্টার মুছুন</button>}
            </div>
            {dateRangeInvalid && <p className="search-range-error" role="alert">শুরুর তারিখ শেষের তারিখের আগে হতে হবে।</p>}
            {(query.trim() || hasFilters) && <div className="search-results">
              <div className="search-results-heading">{searching ? "খোঁজা হচ্ছে..." : `${results.length}টি ফলাফল`}</div>
              {results.map((item) => <Link className="search-result" href={`/app${item.href}`} key={`${item.type}-${item.id}`}><span className="result-icon"><Icon name={item.type === "owner" ? "owners" : "animals"} /></span><span><strong>{item.title}</strong><small>{item.subtitle}</small></span><span className="result-type">{item.label}</span></Link>)}
              {!searching && results.length === 0 && <p className="empty-search">কোনো ফলাফল পাওয়া যায়নি।</p>}
            </div>}
            <div className="search-hints"><span>দ্রুত খুঁজুন:</span><button onClick={() => setQuery("আজকের ফলো-আপ")}>আজকের ফলো-আপ</button><button onClick={() => setQuery("জ্বর")}>জ্বর</button><button onClick={() => setQuery("গরু")}>গরু</button></div>
          </section>

          <section className="stats-grid">
            {stats.map((stat) => <Link className="stat-card" href={stat.href} key={stat.label}><div className={`stat-icon ${stat.tone}`}><Icon name={stat.icon} /></div><div className="stat-label">{stat.label}</div><div className="stat-value">{stat.value}</div><div className="stat-hint">{stat.hint}</div></Link>)}
          </section>

          <section className="dashboard-grid">
            <article className="panel followup-panel" id="reminders">
              <div className="panel-heading"><div><p className="eyebrow">আজকের সময়সূচি</p><h2>ফলো-আপ ও রিমাইন্ডার</h2></div><Link className="subtle-link" href="/app/appointments">সব দেখুন <Icon name="arrow" /></Link></div>
              {summary?.todayFollowUps?.length || summary?.todayAppointments?.length ? <>
                {summary.todayFollowUps?.length > 0 && <div className="followup-list">{summary.todayFollowUps.map((item) => <div className="followup-item" key={item.id}><div className="time-badge">{item.time || "আজ"}</div><div className="pet-avatar"><Icon name="cow" /></div><div className="followup-info"><strong>{item.animalName || item.animalCode}</strong><span>{item.ownerName} · {item.reason || "ফলো-আপ"}</span></div><span className="status-pill">ফলো-আপ</span></div>)}</div>}
                {summary.todayAppointments?.length > 0 && <><h3 className="schedule-subheading">আজকের অ্যাপয়েন্টমেন্ট</h3><div className="followup-list">{summary.todayAppointments.map((item) => <div className="followup-item" key={item.id}><div className="time-badge">{item.time || "আজ"}</div><div className="pet-avatar"><Icon name="clock" /></div><div className="followup-info"><strong>{item.animalName || item.animalCode}</strong><span>{item.title}</span></div><span className="status-pill">অ্যাপয়েন্টমেন্ট</span></div>)}</div></>}
              </> : <div className="empty-state"><div className="empty-illustration"><Icon name="clock" /></div><strong>আজ কোনো ফলো-আপ বা অ্যাপয়েন্টমেন্ট নেই</strong><p>ভিজিটে ফলো-আপ যোগ করুন অথবা নতুন অ্যাপয়েন্টমেন্ট তৈরি করুন।</p></div>}
            </article>
            <article className="panel activity-panel">
              <div className="panel-heading"><div><p className="eyebrow">দ্রুত শুরু</p><h2>কী করতে চান?</h2></div></div>
              <div className="quick-actions">
                <Link className="quick-action" href="/app/animals/new"><span className="quick-icon green"><Icon name="plus" /></span><span><strong>পশু নিবন্ধন</strong><small>নতুন রোগীর প্রোফাইল তৈরি</small></span><Icon name="arrow" /></Link>
                <Link className="quick-action" href="/app/owners/new"><span className="quick-icon blue"><Icon name="owners" /></span><span><strong>মালিক যোগ করুন</strong><small>মালিকের যোগাযোগের তথ্য</small></span><Icon name="arrow" /></Link>
                <Link className="quick-action" href="/app/cases"><span className="quick-icon orange"><Icon name="cases" /></span><span><strong>চিকিৎসার রেকর্ড</strong><small>কেস ও ভিজিট পরিচালনা</small></span><Icon name="arrow" /></Link>
              </div>
            </article>
          </section>
          {error && <p className="inline-error">{error}</p>}
          <footer className="footer-note">© ২০২৬ মাহবুব এগ্রো <span>·</span> পশুদের সুস্থতায় আপনার পাশে</footer>
        </div>
    </div>
  );
}

export default function Home() {
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const storedToken = getToken();
    setToken(storedToken);
    setReady(true);
  }, []);

  if (!ready) return <LoadingState label="লগইন অবস্থা যাচাই হচ্ছে..." />;
  if (!token) return <LoadingState label="লগইন পেজে যাচ্ছি..." />;
  return <Dashboard token={token} onLogout={() => { sessionStorage.removeItem("mahbubagro-token"); window.location.replace("/login"); }} />;
}

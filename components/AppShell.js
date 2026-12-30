"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DEMO_TOKEN, demoModeEnabled } from "../lib/demo";
import { getRole, getToken } from "../lib/api";
import LoadingState from "./LoadingState";

const primaryRoutes = [
  { href: "/app/dashboard", label: "ড্যাশবোর্ড", icon: "home" },
  { href: "/app/animals", label: "পশু", icon: "animals" },
  { href: "/app/owners", label: "মালিক", icon: "owners" },
  { href: "/app/cases", label: "কেস", icon: "cases" },
];

const additionalRoutes = [
  { href: "/app/appointments", label: "অ্যাপয়েন্টমেন্ট", icon: "calendar" },
  { href: "/app/visits/new", label: "নতুন ভিজিট", icon: "plus" },
  { href: "/app/animals/new", label: "পশু নিবন্ধন", icon: "animals" },
  { href: "/app/owners/new", label: "মালিক যোগ করুন", icon: "owners" },
  { href: "/app/dashboard#reminders", label: "রিমাইন্ডার", icon: "reminders" },
  { href: "/app/reports", label: "রিপোর্ট ও ব্যাকআপ", icon: "reports", roles: ["admin", "veterinarian"] },
  { href: "/app/activity", label: "কার্যকলাপ লগ", icon: "activity", roles: ["admin"] },
];

function NavigationIcon({ name }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></>,
    animals: <><path d="M12 12c-2.8-3.5-7.5-2.6-7.5 1.1 0 2.4 2.4 4.1 4.3 6.1 1 1 2.3 1 3.2-.1 1.8-2 4.3-3.7 4.3-6 0-3.8-4.3-4.6-7.1-1.1Z" /><path d="M5 8 3.5 5M9 7 8.5 3M15 7l.5-4M19 8l1.5-3" /></>,
    owners: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.2a3 3 0 0 1 0 5.6M18 14a5 5 0 0 1 3 4.6V20" /></>,
    cases: <><path d="M4 5h16v15H4zM8 3v4M16 3v4M8 11h8M8 15h5" /></>,
    reminders: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    reports: <><path d="M4 19V5M4 19h17M8 15l4-4 3 2 5-6" /></>,
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
  };
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function isActiveRoute(pathname, href) {
  if (href === "/app/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [role, setRole] = useState("");
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const token = getToken();
    if (!token || (token === DEMO_TOKEN && !demoModeEnabled)) {
      if (token) sessionStorage.removeItem("mahbubagro-token");
      router.replace(`/login?next=${encodeURIComponent(pathname || "/app/dashboard")}`);
      return;
    }
    setRole(getRole(token));
    setReady(true);
  }, [pathname, router]);

  useEffect(() => {
    setMoreOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!profileOpen) return undefined;
    function closeProfile(event) {
      if (event.key === "Escape") setProfileOpen(false);
    }
    function closeProfileOnOutside(event) {
      if (!profileMenuRef.current?.contains(event.target)) setProfileOpen(false);
    }
    window.addEventListener("keydown", closeProfile);
    document.addEventListener("mousedown", closeProfileOnOutside);
    return () => {
      window.removeEventListener("keydown", closeProfile);
      document.removeEventListener("mousedown", closeProfileOnOutside);
    };
  }, [profileOpen]);

  function logout() {
    sessionStorage.removeItem("mahbubagro-token");
    router.replace("/login");
  }

  const visibleAdditionalRoutes = additionalRoutes.filter((route) => !route.roles || route.roles.includes(role));

  if (!ready) return <LoadingState label="অ্যাপ লোড হচ্ছে..." />;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/"><span className="brand-mark small">ম</span><span><strong>মাহবুব এগ্রো</strong><small>ভেটেরিনারি কেয়ার</small></span></Link>
        <div className="nav-caption">ওয়ার্কস্পেস</div>
        <nav className="main-nav" aria-label="প্রধান নেভিগেশন">
          {primaryRoutes.map((route) => <Link className={`nav-link${isActiveRoute(pathname, route.href) ? " active" : ""}`} href={route.href} key={route.href}><NavigationIcon name={route.icon} />{route.label}</Link>)}
        </nav>
        <div className="nav-caption nav-caption-spaced">দ্রুত কাজ</div>
        <nav className="main-nav" aria-label="দ্রুত কাজ">
          {visibleAdditionalRoutes.map((route) => <Link className={`nav-link${isActiveRoute(pathname, route.href) ? " active" : ""}`} href={route.href} key={route.href}><NavigationIcon name={route.icon} />{route.label}</Link>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="support-card"><span className="support-icon">✳</span><strong>সহায়তা দরকার?</strong><p>আপনার ক্লিনিকের তথ্য গুছিয়ে রাখুন, এক জায়গায়।</p></div>
          <div className="profile-menu-wrap" ref={profileMenuRef}>
            {profileOpen && <div className="profile-menu" role="menu" aria-label="অ্যাকাউন্ট মেনু">
              <div className="profile-menu-heading"><span className="avatar">ডা</span><span><strong>ক্লিনিক অ্যাকাউন্ট</strong><small>{role === "admin" ? "অ্যাডমিন" : role === "veterinarian" ? "ভেটেরিনারিয়ান" : role === "assistant" ? "সহকারী" : "ডেমো অ্যাকাউন্ট"}</small></span></div>
              {role === "admin" && <Link role="menuitem" href="/app/activity" className="profile-menu-item">কার্যকলাপ লগ</Link>}
              <Link role="menuitem" href="/" className="profile-menu-item">ওয়েবসাইট দেখুন</Link>
              <button role="menuitem" type="button" className="profile-menu-item profile-logout" onClick={logout}>লগআউট</button>
            </div>}
            <button className={`profile-button${profileOpen ? " open" : ""}`} type="button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-haspopup="menu" aria-label="অ্যাকাউন্ট মেনু"><span className="avatar">ডা</span><span><strong>ক্লিনিক অ্যাকাউন্ট</strong><small>অ্যাকাউন্ট অপশন দেখুন</small></span><span className="dots">⋯</span></button>
          </div>
        </div>
      </aside>

      <div className="main-content">{children}</div>

      {moreOpen && <>
        <button className="mobile-menu-scrim" aria-label="মেনু বন্ধ করুন" onClick={() => setMoreOpen(false)} />
        <section className="mobile-more-menu" aria-label="সব অ্যাপ রুট">
          <div className="mobile-more-heading"><strong>সব রুট</strong><button onClick={() => setMoreOpen(false)} aria-label="বন্ধ করুন">×</button></div>
          {[...primaryRoutes, ...visibleAdditionalRoutes].map((route) => <Link href={route.href} key={route.href}><NavigationIcon name={route.icon} />{route.label}</Link>)}
          <Link href="/"><NavigationIcon name="home" />প্রতিষ্ঠানের ওয়েবসাইট</Link>
          <button className="mobile-logout" onClick={logout}>লগআউট</button>
        </section>
      </>}

      <nav className="mobile-bottom-nav" aria-label="মোবাইল নেভিগেশন">
        {primaryRoutes.map((route) => <Link className={`mobile-tab${isActiveRoute(pathname, route.href) ? " active" : ""}`} href={route.href} key={route.href}><NavigationIcon name={route.icon} /><span>{route.label}</span></Link>)}
        <button className={`mobile-tab more-tab${moreOpen ? " active" : ""}`} onClick={() => setMoreOpen((open) => !open)} aria-expanded={moreOpen} aria-label="আরও রুট দেখুন"><span className="hamburger-icon"><i /><i /><i /></span><span>আরও</span></button>
      </nav>
      <style jsx>{`
        .profile-menu-wrap{position:relative}
        .profile-button.open{background:#f6faf7;border-radius:9px;border-top-color:transparent}
        .profile-button.open .dots{color:#246b50;transform:rotate(90deg)}
        .dots{transition:transform .15s,color .15s}
        .profile-menu{position:absolute;z-index:30;left:0;right:0;bottom:calc(100% + 8px);overflow:hidden;padding:6px;border:1px solid #dde7df;border-radius:11px;background:#fff;box-shadow:0 16px 42px #17352626;animation:profileMenuIn .16s ease-out}
        .profile-menu-heading{display:flex;align-items:center;gap:9px;padding:8px 8px 10px;border-bottom:1px solid #edf1ed;margin-bottom:5px}
        .profile-menu-heading strong,.profile-menu-heading small{display:block}
        .profile-menu-heading strong{font-size:10px}
        .profile-menu-heading small{margin-top:3px;color:#8b978f;font-size:8px}
        .profile-menu-item{width:100%;min-height:38px;display:flex;align-items:center;border:0;border-radius:7px;background:#fff;padding:0 9px;color:#5b6b60;font-size:10px;text-align:left;text-decoration:none}
        .profile-menu-item:hover{background:#f3f7f3;color:#246b50}
        .profile-logout{color:#a44f43;border-top:1px solid #edf1ed;border-radius:0 0 7px 7px;margin-top:3px}
        .profile-logout:hover{background:#fff7f5;color:#93483d}
        @keyframes profileMenuIn{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}
      `}</style>
    </div>
  );
}

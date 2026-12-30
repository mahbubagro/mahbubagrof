"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function PublicNavbar({ currentPage = "home" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const sectionPath = currentPage === "blog" ? "/" : "";
  const navigationLinks = [
    { href: `${sectionPath}#advice`, label: "পরামর্শ" },
    { href: `${sectionPath}#guide`, label: "জরুরি লক্ষণ" },
    { href: `${sectionPath}#prepare`, label: "প্রস্তুতি" },
  ];
  const contactHref = `${sectionPath}#contact`;

  useEffect(() => {
    if (!menuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }

  return (
    <header className="public-header">
      <div>
        <Link className="public-brand" href="/" aria-label="মাহবুব এগ্রো হোম">
          <span className="brand-mark small">ম</span>
          <span><strong>মাহবুব এগ্রো</strong><small>ভেটেরিনারি কেয়ার</small></span>
        </Link>
        <nav className="public-nav" aria-label="প্রধান নেভিগেশন">
          {navigationLinks.map((item) => (
            <Link className={item.selected ? "selected" : undefined} href={item.href} key={item.href}>{item.label}</Link>
          ))}
          <Link href="/blog">ব্লগ</Link>
        </nav>
        <Link className="public-contact-link" href={contactHref}>যোগাযোগ <span>↗</span></Link>
        <button
          className="public-menu-button"
          type="button"
          ref={menuButtonRef}
          aria-label={menuOpen ? "মেনু বন্ধ করুন" : "নেভিগেশন মেনু খুলুন"}
          aria-expanded={menuOpen}
          aria-controls="public-mobile-drawer"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true"><i /><i /><i /></span>
        </button>
      </div>

      {menuOpen && (
        <>
          <button className="public-menu-scrim" type="button" aria-label="মেনু বন্ধ করুন" onClick={closeMenu} />
          <nav className="public-mobile-drawer" id="public-mobile-drawer" aria-label="মোবাইল নেভিগেশন">
            <div className="public-drawer-header">
              <strong>মেনু</strong>
              <button type="button" ref={closeButtonRef} onClick={closeMenu} aria-label="মেনু বন্ধ করুন">×</button>
            </div>
            {navigationLinks.map((item) => (
              <Link href={item.href} key={item.href} onClick={closeMenu}>{item.label}</Link>
            ))}
            <Link href="/blog" onClick={closeMenu}>ব্লগ</Link>
            <Link className="public-drawer-contact" href={contactHref} onClick={closeMenu}>যোগাযোগ <span>↗</span></Link>
          </nav>
        </>
      )}
    </header>
  );
}

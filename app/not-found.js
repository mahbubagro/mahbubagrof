import Link from "next/link";

export default function NotFound() {
  return (
    <main className="public-site not-found-page">
      <header className="public-header">
        <Link className="public-brand" href="/" aria-label="মাহবুব এগ্রো হোম">
          <span className="brand-mark small">ম</span>
          <span><strong>মাহবুব এগ্রো</strong><small>ভেটেরিনারি কেয়ার</small></span>
        </Link>
        <Link className="public-contact-link" href="/login">ক্লিনিক লগইন <span>↗</span></Link>
      </header>
      <section className="not-found-content" aria-labelledby="not-found-title">
        <div className="not-found-art" aria-hidden="true">
          <span className="not-found-number">৪০৪</span>
          <span className="not-found-mark">ম</span>
        </div>
        <p className="public-section-kicker">পাতাটি খুঁজে পাওয়া যায়নি</p>
        <h1 id="not-found-title">এই পথটি <em>চেনা যাচ্ছে না।</em></h1>
        <p className="not-found-description">লিংকটি ভুল হতে পারে, অথবা পাতাটি সরিয়ে নেওয়া হয়েছে। হোমপেজে ফিরে গিয়ে প্রয়োজনীয় তথ্য খুঁজে নিন।</p>
        <div className="not-found-actions">
          <Link className="public-primary-button" href="/">হোমপেজে ফিরুন <span>→</span></Link>
          <Link className="public-secondary-button" href="/login">ক্লিনিক লগইন</Link>
        </div>
      </section>
      <footer className="not-found-footer">© {new Date().getFullYear()} মাহবুব এগ্রো · পশুদের সুস্থতায় আপনার পাশে</footer>
    </main>
  );
}

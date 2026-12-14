import Link from "next/link";

const services = [
  {
    number: "01",
    title: "প্রতিটি পশুর আলাদা প্রোফাইল",
    description: "মালিক, পরিচিতি ও আগের চিকিৎসার তথ্য এক জায়গায় গুছিয়ে রাখুন।",
    icon: "◉",
  },
  {
    number: "02",
    title: "চিকিৎসার ধারাবাহিক ইতিহাস",
    description: "কেস ও প্রতিটি ভিজিটের নথি দেখে পরবর্তী চিকিৎসার সিদ্ধান্ত নিন।",
    icon: "＋",
  },
  {
    number: "03",
    title: "ফলো-আপের সহজ ব্যবস্থাপনা",
    description: "ফলো-আপ, টিকা ও চিকিৎসার গুরুত্বপূর্ণ তারিখ মনে রাখুন।",
    icon: "⌁",
  },
];

export default function LandingPage() {
  const phone = process.env.NEXT_PUBLIC_CLINIC_PHONE;
  const address = process.env.NEXT_PUBLIC_CLINIC_ADDRESS;

  return (
    <main className="public-site">
      <header className="public-header">
        <Link className="public-brand" href="/" aria-label="মাহবুব এগ্রো হোম">
          <span className="brand-mark small">ম</span>
          <span><strong>মাহবুব এগ্রো</strong><small>ভেটেরিনারি কেয়ার</small></span>
        </Link>
        <nav className="public-nav" aria-label="প্রধান নেভিগেশন">
          <a href="#services">আমাদের সেবা</a>
          <Link href="/blog">ব্লগ</Link>
          <a href="#about">আমাদের সম্পর্কে</a>
        </nav>
        <Link className="public-login-link" href="/login">ক্লিনিক লগইন <span>↗</span></Link>
      </header>

      <section className="public-hero">
        <div className="hero-copy">
          <span className="public-kicker"><span /> যত্নে সুস্থ, সুস্থতায় সমৃদ্ধ</span>
          <h1>পশুর যত্নে,<br /><em>আপনার পাশে।</em></h1>
          <p>মাহবুব এগ্রোতে পশুর পরিচর্যা ও চিকিৎসার তথ্য যত্নসহকারে সংরক্ষণে আমরা বিশ্বাস করি। প্রতিটি পশুর সুস্থতার যাত্রায় থাকুক সঠিক যত্ন ও ধারাবাহিকতা।</p>
          <div className="hero-actions">
            <a className="public-primary-button" href="#services">আমাদের সেবা জানুন <span>↗</span></a>
            <Link className="public-secondary-button" href="/blog">যত্নের পরামর্শ পড়ুন</Link>
          </div>
          <div className="hero-note"><span className="hero-note-mark">✳</span><span>প্রতিটি প্রাণীই যত্নের যোগ্য</span><span className="note-line" /></div>
        </div>
        <div className="hero-art" aria-label="পশুর যত্নের চিত্র" role="img">
          <div className="art-sun" />
          <div className="art-circle art-circle-one" />
          <div className="art-circle art-circle-two" />
          <div className="art-label label-one"><span className="label-dot" /> যত্নের নথি, এক জায়গায়</div>
          <div className="art-label label-two"><span className="label-leaf">✳</span> সুস্থতার প্রতিটি ধাপে</div>
          <div className="art-plant plant-left"><i /><i /><i /><b /></div>
          <div className="art-plant plant-right"><i /><i /><i /><b /></div>
          <div className="art-animal"><span className="animal-ear ear-left" /><span className="animal-ear ear-right" /><span className="animal-head"><i className="animal-eye eye-left" /><i className="animal-eye eye-right" /><i className="animal-nose" /></span><span className="animal-body" /><span className="animal-leg leg-one" /><span className="animal-leg leg-two" /><span className="animal-leg leg-three" /><span className="animal-leg leg-four" /><span className="animal-tail" /></div>
          <div className="art-ground" />
          <div className="art-stamp">MA<br /><small>CARE</small></div>
        </div>
      </section>

      <div className="public-trust-strip">
        <span>বিশ্বাসের সঙ্গে পশুর যত্ন</span><i /><span>প্রতিটি রোগীর জন্য আলাদা নথি</span><i /><span>চিকিৎসায় ধারাবাহিকতা</span>
      </div>

      <section className="public-services" id="services">
        <div className="section-intro">
          <div><p className="public-section-kicker">আমাদের সেবা</p><h2>যত্ন হোক সহজ,<br /><em>তথ্য থাকুক গুছানো।</em></h2></div>
          <p>পশুর পরিচিতি থেকে চিকিৎসার ইতিহাস—প্রয়োজনীয় তথ্য গুছিয়ে রাখলে যত্নের ধারাবাহিকতা বজায় রাখা সহজ হয়।</p>
        </div>
        <div className="service-grid">{services.map((service) => <article className="service-card" key={service.number}><div className="service-card-top"><span className="service-icon">{service.icon}</span><span className="service-number">{service.number}</span></div><h3>{service.title}</h3><p>{service.description}</p></article>)}</div>
      </section>

      <section className="public-about" id="about">
        <div className="about-ornament"><span>ম</span><i /><i /><i /></div>
        <div className="about-copy"><p className="public-section-kicker">আমাদের সম্পর্কে</p><h2>যত্নের শুরু হয়<br /><em>মনোযোগ দিয়ে।</em></h2><p>মাহবুব এগ্রো পশুর সুস্থতা ও দায়িত্বশীল পরিচর্যাকে গুরুত্ব দেয়। চিকিৎসার তথ্য এবং ফলো-আপের রেকর্ড গুছিয়ে রাখার মাধ্যমে আমরা যত্নের প্রতিটি ধাপকে সহজ ও ধারাবাহিক করতে চাই।</p><Link className="about-link" href="/blog">পশুর যত্ন নিয়ে পড়ুন <span>→</span></Link></div>
      </section>

      <section className="public-blog-preview">
        <div className="section-intro blog-intro"><div><p className="public-section-kicker">জ্ঞান ও যত্ন</p><h2>পশুর যত্নের কথা,<br /><em>সহজ ভাষায়।</em></h2></div><Link className="about-link" href="/blog">সব লেখা দেখুন <span>→</span></Link></div>
        <div className="blog-teaser"><div className="blog-teaser-art"><span>ম</span><i>✳</i></div><div><span className="blog-coming-soon">শীঘ্রই আসছে</span><h3>পশুর যত্ন ও পরিচর্যা নিয়ে তথ্যবহুল লেখা</h3><p>সহজ ভাষায় ব্যবহারিক বিষয় ও পরিচর্যার ধারণা নিয়ে ব্লগ প্রকাশের প্রস্তুতি চলছে।</p><Link href="/blog">ব্লগ সম্পর্কে জানুন <span>→</span></Link></div></div>
      </section>

      <section className="public-contact" id="contact"><div><p className="public-section-kicker">যোগাযোগ</p><h2>আপনার পাশে থাকতে<br /><em>মাহবুব এগ্রো।</em></h2><p>ক্লিনিকের ফোন ও ঠিকানার তথ্য এখানে যোগ করা হবে।</p></div><div className="contact-details">{phone && <a href={`tel:${phone}`}><small>ফোন</small><strong>{phone}</strong></a>}{address && <div><small>ঠিকানা</small><strong>{address}</strong></div>}{!phone && !address && <span className="contact-pending">যোগাযোগের তথ্য শীঘ্রই যুক্ত হবে</span>}</div></section>

      <footer className="public-footer"><Link className="public-brand" href="/"><span className="brand-mark small">ম</span><span><strong>মাহবুব এগ্রো</strong><small>ভেটেরিনারি কেয়ার</small></span></Link><span>© {new Date().getFullYear()} মাহবুব এগ্রো · পশুদের সুস্থতায় আপনার পাশে</span><div><Link href="/blog">ব্লগ</Link><Link href="/login">ক্লিনিক লগইন</Link></div></footer>
    </main>
  );
}

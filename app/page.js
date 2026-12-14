import Link from "next/link";
import PublicNavbar from "../components/PublicNavbar";

const adviceTopics = [
  {
    number: "01",
    title: "খাবার ও পরিষ্কার পানি",
    description: "পশুর প্রজাতি, বয়স ও অবস্থার উপযোগী খাবার দিন। পরিষ্কার পানি রাখুন এবং খাদ্য হঠাৎ বদলাবেন না।",
    icon: "◉",
  },
  {
    number: "02",
    title: "আচরণ ও স্বাস্থ্যের পরিবর্তন",
    description: "খাওয়া, চলাফেরা, শ্বাস বা স্বাভাবিক আচরণে পরিবর্তন হলে কখন শুরু হয়েছে তা লিখে রাখুন।",
    icon: "＋",
  },
  {
    number: "03",
    title: "পরিচ্ছন্নতা ও প্রতিরোধ",
    description: "বাসস্থান পরিষ্কার ও শুকনো রাখুন। টিকা ও কৃমিনাশকের সময়সূচি পশুচিকিৎসকের সঙ্গে ঠিক করুন।",
    icon: "⌁",
  },
];

export default function LandingPage() {
  const phone = process.env.NEXT_PUBLIC_CLINIC_PHONE;
  const address = process.env.NEXT_PUBLIC_CLINIC_ADDRESS;

  return (
    <main className="public-site">
      <PublicNavbar />

      <section className="public-hero">
        <div className="hero-copy">
          <span className="public-kicker"><span /> পশুর স্বাস্থ্য ও পরিচর্যা বিষয়ক পরামর্শ</span>
          <h1>পশুর যত্নে,<br /><em>সঠিক পরামর্শ।</em></h1>
          <p>খাবার, পরিচ্ছন্নতা, সুস্থতার লক্ষণ ও প্রতিরোধ—পশুর যত্নের দরকারি বিষয়গুলো জানুন সহজ ভাষায়।</p>
          <div className="hero-actions">
            <a className="public-primary-button" href="#advice">পরামর্শ পড়ুন <span>↗</span></a>
            <a className="public-secondary-button" href="#topics">পশুর যত্নের বিষয়</a>
          </div>
          <div className="hero-note"><span className="hero-note-mark">✳</span><span>সচেতন পরিচর্যায় সুস্থ পশু</span><span className="note-line" /></div>
        </div>
        <div className="hero-art" aria-label="পশুর যত্নের চিত্র" role="img">
          <div className="art-sun" />
          <div className="art-circle art-circle-one" />
          <div className="art-circle art-circle-two" />
          <div className="art-label label-one"><span className="label-dot" /> সুস্থতার যত্নে সচেতনতা</div>
          <div className="art-label label-two"><span className="label-leaf">✳</span> খাবার · পরিচর্যা · প্রতিরোধ</div>
          <div className="art-plant plant-left"><i /><i /><i /><b /></div>
          <div className="art-plant plant-right"><i /><i /><i /><b /></div>
          <div className="art-animal"><span className="animal-ear ear-left" /><span className="animal-ear ear-right" /><span className="animal-head"><i className="animal-eye eye-left" /><i className="animal-eye eye-right" /><i className="animal-nose" /></span><span className="animal-body" /><span className="animal-leg leg-one" /><span className="animal-leg leg-two" /><span className="animal-leg leg-three" /><span className="animal-leg leg-four" /><span className="animal-tail" /></div>
          <div className="art-ground" />
          <div className="art-stamp">MA<br /><small>CARE</small></div>
        </div>
      </section>

      <div className="public-trust-strip">
        <span>দৈনন্দিন পরিচর্যা</span><i /><span>সুস্থতার লক্ষণ চিনুন</span><i /><span>প্রয়োজনে পশুচিকিৎসকের পরামর্শ</span>
      </div>

      <section className="public-services" id="advice">
        <div className="section-intro">
          <div><p className="public-section-kicker">পশুর যত্নে পরামর্শ</p><h2>প্রতিদিনের যত্নে,<br /><em>ছোট কিছু অভ্যাস।</em></h2></div>
          <p>প্রজাতি, বয়স ও পরিবেশ অনুযায়ী যত্নের চাহিদা আলাদা হতে পারে। এগুলো সাধারণ পরিচর্যার পরামর্শ—রোগ নির্ণয় বা চিকিৎসার বিকল্প নয়।</p>
        </div>
        <div className="service-grid">{adviceTopics.map((topic) => <article className="service-card" key={topic.number}><div className="service-card-top"><span className="service-icon">{topic.icon}</span><span className="service-number">{topic.number}</span></div><h3>{topic.title}</h3><p>{topic.description}</p></article>)}</div>
        <aside className="advice-caution" id="guide">
          <span aria-hidden="true">!</span>
          <div><h3>কখন পশুচিকিৎসকের সঙ্গে যোগাযোগ করবেন?</h3><p>খাওয়া বন্ধ হওয়া, শ্বাসকষ্ট, দাঁড়াতে না পারা বা দ্রুত অবনতি হলে অনলাইন পরামর্শের অপেক্ষা না করে দ্রুত পশুচিকিৎসকের সাহায্য নিন।</p></div>
        </aside>
      </section>

      <section className="public-about" id="about">
        <div className="about-ornament"><span>ম</span><i /><i /><i /></div>
        <div className="about-copy"><p className="public-section-kicker">আমাদের লক্ষ্য</p><h2>যত্নের শুরু হয়<br /><em>সঠিক তথ্য থেকে।</em></h2><p>মাহবুব এগ্রোতে পশুর পরিচর্যা নিয়ে সহজ, দায়িত্বশীল ও ব্যবহারিক তথ্য দেওয়ার চেষ্টা করি। প্রতিটি পশুর অবস্থা আলাদা—তাই গুরুতর সমস্যা বা চিকিৎসার সিদ্ধান্তে নিবন্ধিত পশুচিকিৎসকের পরামর্শ নিন।</p><a className="about-link" href="#guide">জরুরি লক্ষণগুলো দেখুন <span>→</span></a></div>
      </section>

      <section className="public-blog-preview" id="topics">
        <div className="section-intro blog-intro"><div><p className="public-section-kicker">পরামর্শের প্রস্তুতি</p><h2>সমস্যার কথা বলার আগে,<br /><em>তথ্যগুলো গুছিয়ে নিন।</em></h2></div></div>
        <div className="blog-teaser"><div className="blog-teaser-art"><span>ম</span><i>✳</i></div><div><span className="blog-coming-soon">পশুচিকিৎসকের সঙ্গে কথা বলার সময়</span><h3>পশুর অবস্থা সম্পর্কে যা জানাবেন</h3><ul className="advice-checklist"><li>পশুর প্রজাতি ও আনুমানিক বয়স</li><li>কী পরিবর্তন দেখেছেন এবং কখন থেকে</li><li>খাওয়া-পানি ও আগের টিকা/চিকিৎসার তথ্য</li></ul></div></div>
      </section>

      <section className="public-contact" id="contact"><div><p className="public-section-kicker">দায়িত্বশীল পরামর্শ</p><h2>পশুর সুস্থতায়,<br /><em>বিশেষজ্ঞের পরামর্শ নিন।</em></h2><p>এই তথ্য সাধারণ পরিচর্যার জন্য। অসুস্থ পশুর পরীক্ষা ও চিকিৎসার জন্য পশুচিকিৎসকের সঙ্গে যোগাযোগ করুন।</p></div><div className="contact-details">{phone && <a href={`tel:${phone}`}><small>ফোন</small><strong>{phone}</strong></a>}{address && <div><small>ঠিকানা</small><strong>{address}</strong></div>}{!phone && !address && <span className="contact-pending">নিকটস্থ পশুচিকিৎসকের সঙ্গে যোগাযোগ করুন</span>}</div></section>

      <footer className="public-footer"><Link className="public-brand" href="/"><span className="brand-mark small">ম</span><span><strong>মাহবুব এগ্রো</strong><small>ভেটেরিনারি কেয়ার</small></span></Link><span>© {new Date().getFullYear()} মাহবুব এগ্রো · পশুদের সুস্থতায় আপনার পাশে</span><div><Link href="/blog">ব্লগ</Link><Link href="/login">ক্লিনিক লগইন</Link></div></footer>
    </main>
  );
}

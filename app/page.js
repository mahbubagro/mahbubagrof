import Link from "next/link";
import PublicNavbar from "../components/PublicNavbar";

export const metadata = {
  title: "মাহবুব এগ্রো | পশুর স্বাস্থ্য ও পরিচর্যা",
  description:
    "পশুর খাবার, পরিচ্ছন্নতা, সুস্থতার লক্ষণ ও প্রতিরোধ নিয়ে দায়িত্বশীল পরামর্শ।",
  keywords: ["পশু পরিচর্যা", "পশুর স্বাস্থ্য", "ভেটেরিনারি", "মাহবুব এগ্রো"],
};

const dailyCare = [
  {
    number: "০১",
    title: "খাবার ও পরিষ্কার পানি",
    description:
      "প্রজাতি, বয়স ও অবস্থার উপযোগী খাবার দিন। পরিষ্কার পানি রাখুন এবং হঠাৎ খাদ্য পরিবর্তন করবেন না।",
  },
  {
    number: "০২",
    title: "আচরণ ও স্বাস্থ্যের পরিবর্তন",
    description:
      "খাওয়া, চলাফেরা, শ্বাস বা আচরণে পরিবর্তন হলে কখন শুরু হয়েছে তা লিখে রাখুন।",
  },
  {
    number: "০৩",
    title: "পরিচ্ছন্নতা ও প্রতিরোধ",
    description:
      "বাসস্থান পরিষ্কার ও শুকনো রাখুন। টিকা ও কৃমিনাশকের সময়সূচি পশুচিকিৎসকের সঙ্গে ঠিক করুন।",
  },
];

const seasonalCare = [
  ["গরমকালের যত্ন", "ছায়া ও বাতাস চলাচলের ব্যবস্থা রাখুন। দুপুরের রোদে পশুকে বেঁধে রাখবেন না।"],
  ["বর্ষা ও বন্যায় সতর্কতা", "পশুকে উঁচু, শুকনো জায়গায় রাখুন। ভেজা বা ছত্রাক ধরা খাবার দেবেন না।"],
  ["শীতের যত্ন", "ঠান্ডা বাতাস থেকে রক্ষা করুন। শোয়ার জায়গা শুকনো রাখুন, তবে বাতাস চলাচল বন্ধ করবেন না।"],
  ["নবজাতক বাছুর", "জন্মের পর যত দ্রুত সম্ভব শালদুধ খাওয়ান এবং নাভি পরিষ্কার ও শুকনো রাখুন।"],
  ["নতুন পশু আনলে", "কয়েক সপ্তাহ আলাদা রেখে স্বাস্থ্য লক্ষ্য করুন, তারপর অন্য পশুর সঙ্গে মেশান।"],
  ["নিজে থেকে ওষুধ নয়", "পশুচিকিৎসকের পরামর্শ ছাড়া অ্যান্টিবায়োটিক বা অন্য ওষুধ দেবেন না।"],
];

const warningSigns = ["খাওয়া বন্ধ হওয়া", "শ্বাসকষ্ট", "দাঁড়াতে না পারা", "দ্রুত অবনতি"];

export default function LandingPage() {
  const phone = process.env.NEXT_PUBLIC_CLINIC_PHONE;
  const address = process.env.NEXT_PUBLIC_CLINIC_ADDRESS;

  return (
    <main className="landing-design">
      <PublicNavbar currentPage="home" />

      <section className="landing-hero" aria-labelledby="landing-heading">
        <div className="landing-container landing-hero-inner">
          <p className="landing-kicker">পশুর স্বাস্থ্য ও পরিচর্যা বিষয়ক পরামর্শ</p>
          <h1 id="landing-heading">
            পশুর যত্নে,
            <br />
            সঠিক পরামর্শ।
          </h1>
          <p className="landing-hero-description">
            খাবার, পরিচ্ছন্নতা, সুস্থতার লক্ষণ ও প্রতিরোধ — পশুর যত্নের দরকারি বিষয়গুলো জানুন সহজ ভাষায়।
          </p>
          <div className="landing-hero-actions">
            <a className="landing-button landing-button-primary" href="#advice">পরামর্শ পড়ুন</a>
            <a className="landing-button landing-button-secondary" href="#guide">জরুরি লক্ষণ দেখুন</a>
          </div>
        </div>
      </section>

      <section className="landing-section" id="advice" aria-labelledby="daily-heading">
        <div className="landing-container">
          <h2 id="daily-heading">প্রতিদিনের যত্নে, ছোট কিছু অভ্যাস</h2>
          <div className="landing-card-grid">
            {dailyCare.map((item) => (
              <article className="landing-card" key={item.number}>
                <span className="landing-card-number">{item.number}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section landing-seasonal" id="topics" aria-labelledby="seasonal-heading">
        <div className="landing-container">
          <h2 id="seasonal-heading">ঋতু ও বিশেষ যত্ন</h2>
          <div className="landing-season-grid">
            {seasonalCare.map(([title, description]) => (
              <article className="landing-season-card" key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
          <p className="landing-blog-link"><Link href="/blog">আমাদের ব্লগ পড়ুন</Link></p>
        </div>
      </section>

      <section className="landing-warning" id="guide" aria-labelledby="warning-heading">
        <div className="landing-container landing-warning-inner">
          <h2 id="warning-heading">দেরি না করে পশুচিকিৎসকের সাহায্য নিন</h2>
          <div className="landing-warning-grid">
            {warningSigns.map((sign) => (
              <div className="landing-warning-item" key={sign}>{sign}</div>
            ))}
          </div>
          <p>এসব লক্ষণ দেখলে অনলাইন পরামর্শের অপেক্ষা করবেন না।</p>
        </div>
      </section>

      <section className="landing-section landing-preparation" id="prepare" aria-labelledby="prepare-heading">
        <div className="landing-container landing-preparation-grid">
          <div>
            <h2 id="prepare-heading">যত্নের শুরু হয় সঠিক তথ্য থেকে</h2>
            <p>
              মাহবুব এগ্রোতে পশুর পরিচর্যা নিয়ে সহজ, দায়িত্বশীল ও ব্যবহারিক তথ্য দেওয়ার চেষ্টা করি।
              প্রতিটি পশুর অবস্থা আলাদা, তাই গুরুতর সমস্যায় নিবন্ধিত পশুচিকিৎসকের পরামর্শ নিন।
            </p>
          </div>
          <article className="landing-preparation-card">
            <h3>চিকিৎসককে যা জানাবেন</h3>
            <ol>
              <li>পশুর প্রজাতি ও আনুমানিক বয়স</li>
              <li>কী পরিবর্তন দেখেছেন এবং কখন থেকে</li>
              <li>খাওয়া-পানি ও আগের টিকা বা চিকিৎসার তথ্য</li>
            </ol>
          </article>
        </div>
      </section>

      <section className="landing-contact" id="contact" aria-labelledby="contact-heading">
        <div className="landing-container landing-contact-inner">
          <h2 id="contact-heading">পশুর সুস্থতায় বিশেষজ্ঞের পরামর্শ নিন</h2>
          <p>
            {phone ? `ফোন: ${phone}` : "ফোন: আপনার ক্লিনিক ফোন নম্বর"}
            {" · "}
            {address ? `ঠিকানা: ${address}` : "ঠিকানা: আপনার ক্লিনিকের ঠিকানা"}
          </p>
          <a className="landing-button landing-button-dark" href="#prepare">কথা বলার আগে প্রস্তুতি নিন</a>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <span>© {new Date().getFullYear()} মাহবুব এগ্রো · ভেটেরিনারি কেয়ার</span>
          <Link href="/login">ক্লিনিক লগইন</Link>
        </div>
      </footer>
    </main>
  );
}

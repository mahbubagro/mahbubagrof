import Link from "next/link";
import PublicNavbar from "../../components/PublicNavbar";

export const metadata = {
  title: "পশুর যত্নের ব্লগ",
  description: "পশুর যত্ন ও পরিচর্যা নিয়ে মাহবুব এগ্রোর তথ্যবহুল লেখা।",
};

export default function BlogPage() {
  return <main className="public-site public-blog-page">
    <PublicNavbar currentPage="blog" />
    <section className="blog-page-hero"><p className="public-section-kicker">জ্ঞান ও যত্ন</p><h1>পশুর যত্নের কথা,<br /><em>সহজ ভাষায়।</em></h1><p>পশুর পরিচর্যা ও সুস্থতা নিয়ে তথ্যবহুল লেখা এখানে প্রকাশিত হবে।</p></section>
    <section className="blog-resource-grid" aria-label="পশু পরিচর্যা তথ্য">
      <article><span className="blog-resource-icon">১</span><h2>রোগের প্রাথমিক লক্ষণ</h2><p>অস্বাভাবিক আচরণ, খাওয়া কমা বা তাপমাত্রা বদল হলে দ্রুত ভেটেরিনারির পরামর্শ নিন।</p></article>
      <article><span className="blog-resource-icon">২</span><h2>খাদ্য ও পানি</h2><p>পরিষ্কার পানি, মানসম্মত খাবার এবং প্রজাতিভেদে যথাযথ পরিমাণ খাদ্য সবার আগে নিশ্চিত করুন।</p></article>
      <article><span className="blog-resource-icon">৩</span><h2>নিয়মিত ফলো-আপ</h2><p>চিকিৎসার পর নির্ধারিত দিনে পশুর অগ্রগতি ও ওষুধের ব্যবহার যাচাই করুন।</p></article>
    </section>
    <footer className="public-footer"><Link className="public-brand" href="/"><span className="brand-mark small">ম</span><span><strong>মাহবুব এগ্রো</strong><small>ভেটেরিনারি কেয়ার</small></span></Link><span>© {new Date().getFullYear()} মাহবুব এগ্রো</span><Link href="/login">ক্লিনিক লগইন</Link></footer>
  </main>;
}

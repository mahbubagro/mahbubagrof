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
    <section className="blog-empty"><div className="blog-teaser-art"><span>ম</span><i>✳</i></div><span className="blog-coming-soon">প্রস্তুতি চলছে</span><h2>আমাদের ব্লগ শীঘ্রই আসছে</h2><p>দায়িত্বশীল পশু পরিচর্যা নিয়ে সহজ ও ব্যবহারিক লেখা তৈরি হচ্ছে। নতুন লেখা প্রকাশিত হলে এখানে দেখতে পাবেন।</p><Link className="public-secondary-button" href="/">হোমপেজে ফিরে যান</Link></section>
    <footer className="public-footer"><Link className="public-brand" href="/"><span className="brand-mark small">ম</span><span><strong>মাহবুব এগ্রো</strong><small>ভেটেরিনারি কেয়ার</small></span></Link><span>© {new Date().getFullYear()} মাহবুব এগ্রো</span><Link href="/login">ক্লিনিক লগইন</Link></footer>
  </main>;
}

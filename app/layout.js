import "./globals.css";

export const metadata = {
  title: {
    default: "মাহবুব এগ্রো | পশু চিকিৎসা ও পরিচর্যা সেবা",
    template: "%s | মাহবুব এগ্রো",
  },
  description:
    "মাহবুব এগ্রো ভেটেরিনারি কেয়ার — গরু, ছাগল, মহিষ ও হাঁস-মুরগির রোগ নির্ণয়, চিকিৎসা ও পরিচর্যার বিশেষজ্ঞ সেবা। সঠিক সময়ে সঠিক সেবা।",
  keywords: [
    "পশু চিকিৎসা",
    "ভেটেরিনারি",
    "গরুর চিকিৎসা",
    "ছাগলের চিকিৎসা",
    "পশু পরিচর্যা",
    "মাহবুব এগ্রো",
    "animal doctor bangladesh",
    "veterinary care",
    "livestock health",
  ],
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  openGraph: {
    title: "মাহবুব এগ্রো | পশু চিকিৎসা ও পরিচর্যা সেবা",
    description:
      "গরু, ছাগল, মহিষ ও হাঁস-মুরগির রোগ নির্ণয়, চিকিৎসা ও পরিচর্যার বিশেষজ্ঞ সেবা।",
    type: "website",
    locale: "bn_BD",
    siteName: "মাহবুব এগ্রো",
  },
  twitter: {
    card: "summary_large_image",
    title: "মাহবুব এগ্রো | পশু চিকিৎসা ও পরিচর্যা সেবা",
    description:
      "গরু, ছাগল, মহিষ ও হাঁস-মুরগির রোগ নির্ণয়, চিকিৎসা ও পরিচর্যার বিশেষজ্ঞ সেবা।",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  manifest: "/manifest.webmanifest",
  applicationName: "মাহবুব এগ্রো",
  appleWebApp: {
    capable: true,
    title: "মাহবুব এগ্রো",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport = {
  themeColor: "#1d5a43",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}

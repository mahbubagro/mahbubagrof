import "./globals.css";

export const metadata = {
  title: {
    default: "মাহবুব এগ্রো | পশু চিকিৎসা ও পরিচর্যা",
    template: "%s | মাহবুব এগ্রো",
  },
  description: "পশুর যত্ন, চিকিৎসা ও পরিচর্যার তথ্য — মাহবুব এগ্রো।",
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
  themeColor: "#246b50",
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}

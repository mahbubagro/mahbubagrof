export default function manifest() {
  return {
    id: "/app/dashboard",
    name: "মাহবুব এগ্রো ক্লিনিক",
    short_name: "মাহবুব এগ্রো",
    description: "পশু চিকিৎসা ও ক্লিনিক ব্যবস্থাপনা",
    start_url: "/app/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#f7f9f7",
    theme_color: "#246b50",
    lang: "bn",
    dir: "ltr",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}

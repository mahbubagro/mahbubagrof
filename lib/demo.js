export const DEMO_CREDENTIALS = {
  email: process.env.NEXT_PUBLIC_DEMO_EMAIL || "",
  password: process.env.NEXT_PUBLIC_DEMO_PASSWORD || "",
};

export const DEMO_TOKEN = process.env.NEXT_PUBLIC_DEMO_TOKEN || "";
export const demoModeEnabled = process.env.NODE_ENV === "development"
  && Boolean(DEMO_CREDENTIALS.email && DEMO_CREDENTIALS.password && DEMO_TOKEN);

export const DEMO_SUMMARY = {
  animals: 26,
  openCases: 8,
  followUpsToday: 2,
  todayFollowUps: [
    {
      id: "demo-follow-up-1",
      time: "সকাল ১০:৩০",
      animalCode: "COW-0001",
      animalName: "মেঘলা",
      ownerName: "ডেমো মালিক",
      reason: "ফলো-আপ",
    },
    {
      id: "demo-follow-up-2",
      time: "দুপুর ১২:০০",
      animalCode: "GOAT-0002",
      animalName: "ছাগল",
      ownerName: "নমুনা রেকর্ড",
      reason: "চিকিৎসার অগ্রগতি",
    },
  ],
  todayAppointments: [],
};

export const DEMO_SEARCH_RESULTS = [
  {
    id: "demo-animal-1",
    type: "animal",
    label: "পশু",
    title: "COW-0001 · মেঘলা",
    subtitle: "ডেমো মালিক · গরু · ট্যাগ M-204",
    href: "/animals/demo-animal-1",
    species: "cattle",
    status: "open",
    createdAt: "2026-12-30",
  },
  {
    id: "demo-owner-1",
    type: "owner",
    label: "মালিক",
    title: "ডেমো মালিক",
    subtitle: "01700-000000 · নমুনা গ্রাম",
    href: "/owners/demo-owner-1",
    species: "",
    status: "",
    createdAt: "2026-12-29",
  },
];

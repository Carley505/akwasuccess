/**
 * Site-wide settings. The owner can edit these values (or override them from
 * /admin/settings once Phase 5 is live). Values marked TODO are placeholders.
 */
export const site = {
  name: "Akwasuccess",
  alternateNames: [
    "Akwa Success",
    "Akwasuccess.com",
    "Akwa",
    "Akwa Success Academy",
    "Akwa Success Education",
  ],
  tagline: "Learn, Build, Understand & Grow",
  supportingLine: "Practical knowledge on finance, the digital economy, and technology.",
  description:
    "Akwasuccess (Akwa Success — akwasuccess.com): eBooks, courses, tutorials and consulting on cryptocurrency, financial education, electrical & automation skills, and personal wellbeing. Learn from anywhere in the world, pay securely by card in US dollars.",
  keywords: [
    "Akwasuccess",
    "Akwa Success",
    "Akwa",
    "akwasuccess.com",
    "Akwa eBooks",
    "Akwa courses",
    "Akwa consulting",
    "cryptocurrency for beginners",
    "financial literacy eBooks",
    "electrical and automation tutorials",
    "industrial automation PLC training",
    "personal development guides",
  ],
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NODE_ENV === "production" ? "https://akwasuccess.com" : "http://localhost:3000"),
  locale: "en",
  /** All prices are stored and charged in US dollars (integer cents). */
  currency: "USD",
  location: "Online, serving learners worldwide",
  email: (
    process.env.NEXT_PUBLIC_CONTACT_EMAIL &&
    process.env.NEXT_PUBLIC_CONTACT_EMAIL.trim().toLowerCase() !== "akwasuccess2026@gmail.com"
      ? process.env.NEXT_PUBLIC_CONTACT_EMAIL
      : "info@akwasuccess.com"
  ).trim(),
  /** International format, digits only (no "+"). Empty hides the WhatsApp button. */
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2347035714013").replace(/[^0-9]/g, ""),
  workingHours: "Monday to Friday, 08:00 to 17:00 UTC",
  responseTime: "We usually reply within one working day, wherever you are.",
  socials: [
    // TODO: owner to supply real profile links. Empty hrefs are hidden.
    { name: "Facebook", href: "" },
    { name: "X (Twitter)", href: "" },
    { name: "YouTube", href: "" },
    { name: "LinkedIn", href: "" },
    { name: "TikTok", href: "" },
  ],
  /** Shown in a slim bar above the header when non-empty. */
  announcement: "",
  /** Bold left-to-right scrolling advertisement banner displayed below the header. */
  promoBanner: {
    enabled: true,
    text: "WHO WANTS TO BE A MILLIONAIRE? DO YOU WANT TO BE A MILLIONAIRE?",
    ctaLabel: "CONTACT US FOR THE SECRET!",
    href: "/contact",
  },
  /** Gentle falling US $100 banknote drift behind the home page hero. */
  dollarRain: {
    enabled: true,
  },
  /** YouTube video ID for the inline click-to-play founder video facade. */
  founderVideoId: "xmsDsNXYN4w",
  /** YouTube video ID for the "What is Blockchain Cryptocurrency?" Short. */
  cryptoExplainerVideoId: "cjbab3v4_4g",
  /** Featured click-to-play videos shown on the home page. */
  featuredVideos: [
    {
      id: "xmsDsNXYN4w",
      title: "Founder, Akwasuccess",
      subtitle: "Technical & Financial Educator • Global Online Platform",
    },
    {
      id: "cjbab3v4_4g",
      title: "What is Blockchain Cryptocurrency?",
      subtitle: "Quick Crypto & Blockchain Explainer • Godwin Jones",
    },
  ],
} as const;

export const disclaimers = {
  crypto:
    "Educational notice: Cryptocurrency and digital assets involve significant risks. Information provided by Akwasuccess is educational and is not a guarantee of profit or personalised, regulated investment advice.",
  health:
    "This content is for education and awareness only. It is not a substitute for professional medical diagnosis or treatment.",
  copyright:
    "Copyright & Attribution Notice: Akwasuccess does not claim or hold copyright ownership over third-party or public-domain books in our Free Books Library. All authorship, rights, and credit belong to the respective original authors and publishers. These works are shared free of charge strictly for educational, reference, and personal study purposes.",
  shortCrypto: "Not financial advice. Educational content only.",
} as const;

export function whatsappLink(message?: string) {
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${site.whatsapp}${text}`;
}

export const isSampleDataVisible = process.env.SHOW_SAMPLE_DATA !== "false";

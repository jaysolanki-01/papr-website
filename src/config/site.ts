export const siteConfig = {
  name: "Papr",
  tagline: "From conversation to invoice.",
  description:
    "Create invoices, manage proposals and organise your business documents with Papr. Bring the power of Claude into your everyday business workflow.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  builder: { name: "Sarvopaya", url: "https://sarvopaya.com" },
  trial: { days: 7, noCardRequired: true },
} as const;

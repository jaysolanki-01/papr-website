import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LegalPage } from "@/components/website/legal-page";

export const revalidate = 300;
export const metadata: Metadata = pageMeta({ title: "Privacy Policy", description: "What personal information Papr collects, why, who it is shared with, how long it is kept and how to contact us.", path: "/privacy" });

export default function Page() {
  return <LegalPage contentKey="legal.privacy" />;
}

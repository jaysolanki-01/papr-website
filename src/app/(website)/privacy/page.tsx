import type { Metadata } from "next";
import { LegalPage } from "@/components/website/legal-page";

export const revalidate = 300;
export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function Page() {
  return <LegalPage contentKey="legal.privacy" />;
}

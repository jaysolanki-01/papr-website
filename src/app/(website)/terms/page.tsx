import type { Metadata } from "next";
import { LegalPage } from "@/components/website/legal-page";

export const revalidate = 300;
export const metadata: Metadata = { title: "Terms and Conditions", alternates: { canonical: "/terms" } };

export default function Page() {
  return <LegalPage contentKey="legal.terms" />;
}

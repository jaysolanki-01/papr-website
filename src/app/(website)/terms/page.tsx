import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LegalPage } from "@/components/website/legal-page";

export const revalidate = 300;
export const metadata: Metadata = pageMeta({ title: "Terms and Conditions", description: "The terms that apply when you use Papr, including the free trial, billing and cancellation.", path: "/terms" });

export default function Page() {
  return <LegalPage contentKey="legal.terms" />;
}

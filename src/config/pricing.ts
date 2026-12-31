import type { PricingData } from "@/types/content";
import { APP_URL } from "./app-url";

/**
 * Default pricing. This is the single source of truth until Phase 3 moves it into
 * the CMS (plans / pricing_settings tables). UI components never hardcode prices.
 * All numbers here are initial, editable proposals.
 */
export const defaultPricing: PricingData = {
  currency: "INR",
  gstPercent: 18, // Listed prices exclude GST; confirm the rate with your CA.
  annualDiscountPercent: null, // Annual prices are set per plan (10 months' price), so no percentage is needed.
  plans: [
    {
      id: "solo",
      name: "Solo",
      description: "For individuals and freelancers.",
      monthlyPrice: 399,
      annualPrice: 3990, // 10 months' price: 2 months free
      popular: false,
      cta: { label: "Start free trial", href: `${APP_URL}/signup` },
      highlights: [
        "1 user",
        "50 invoices/month",
        "20 proposals/month",
        "Client management",
        "PDF generation",
        "Basic reports",
        "Claude integration",
      ],
    },
    {
      id: "pro",
      name: "Pro",
      description: "For growing businesses that need full tracking.",
      monthlyPrice: 799,
      annualPrice: 7990, // 10 months' price: 2 months free
      popular: true,
      cta: { label: "Start free trial", href: `${APP_URL}/signup` },
      highlights: [
        "3 users",
        "200 invoices/month",
        "100 proposals/month",
        "GST and non-GST invoicing",
        "Payment tracking",
        "Expense management",
        "Advanced reports",
        "Claude integration",
      ],
    },
    {
      id: "business",
      name: "Business",
      description: "For teams that need approvals and permissions.",
      monthlyPrice: 1499,
      annualPrice: 14990, // 10 months' price: 2 months free
      popular: false,
      cta: { label: "Start free trial", href: `${APP_URL}/signup` },
      highlights: [
        "10 users",
        "500 invoices/month",
        "Unlimited proposals",
        "Approval workflows",
        "Advanced permissions",
        "Financial reports",
        "Team management",
        "Claude integration",
      ],
    },
    {
      id: "enterprise",
      name: "Enterprise",
      description: "Tailored to your organisation.",
      monthlyPrice: null,
      popular: false,
      cta: { label: "Talk to us", href: "https://sarvopaya.com" },
      highlights: [
        "Custom user limits",
        "Custom document limits",
        "Advanced access controls",
        "Custom integrations",
        "Priority support",
      ],
    },
  ],
  comparison: [
    { group: "Limits", label: "Users", values: { solo: "1", pro: "3", business: "10", enterprise: "Custom" } },
    { group: "Limits", label: "Invoices per month", values: { solo: "50", pro: "200", business: "500", enterprise: "Custom" } },
    { group: "Limits", label: "Proposals per month", values: { solo: "20", pro: "100", business: "Unlimited", enterprise: "Custom" } },
    { group: "Documents", label: "Client management", values: { solo: true, pro: true, business: true, enterprise: true } },
    { group: "Documents", label: "PDF generation", values: { solo: true, pro: true, business: true, enterprise: true } },
    { group: "Documents", label: "GST and non-GST invoicing", values: { solo: false, pro: true, business: true, enterprise: true } },
    { group: "Finance", label: "Payment tracking", values: { solo: false, pro: true, business: true, enterprise: true } },
    { group: "Finance", label: "Expense management", values: { solo: false, pro: true, business: true, enterprise: true } },
    { group: "Finance", label: "Reports", values: { solo: "Basic", pro: "Advanced", business: "Financial", enterprise: "Financial" } },
    { group: "Teams", label: "Approval workflows", values: { solo: false, pro: false, business: true, enterprise: true } },
    { group: "Teams", label: "Advanced permissions", values: { solo: false, pro: false, business: true, enterprise: true } },
    { group: "Teams", label: "Team management", values: { solo: false, pro: false, business: true, enterprise: true } },
    { group: "Teams", label: "Advanced access controls", values: { solo: false, pro: false, business: false, enterprise: true } },
    { group: "Platform", label: "Claude integration", values: { solo: true, pro: true, business: true, enterprise: true } },
    { group: "Platform", label: "Custom integrations", values: { solo: false, pro: false, business: false, enterprise: true } },
    { group: "Platform", label: "Priority support", values: { solo: false, pro: false, business: false, enterprise: true } },
  ],
};

import { siteConfig } from "@/config/site";

/**
 * Content access layer. In Phase 1 this returns typed defaults.
 * From Phase 3 these getters read from Supabase, so components never
 * need to change when content moves into the CMS.
 */
export type NavLink = { label: string; href: string };

export async function getNavigation(): Promise<NavLink[]> {
  // Pricing and Resources are added in Phase 2, when those sections exist.
  return [
    { label: "Product", href: "/#product" },
    { label: "Features", href: "/#features" },
    { label: "Claude Integration", href: "/#claude" },
  ];
}

export async function getFooter() {
  return {
    columns: [
      {
        title: "Product",
        links: [
          { label: "Product preview", href: "/#product" },
          { label: "Features", href: "/#features" },
          { label: "Claude integration", href: "/#claude" },
          { label: "How it works", href: "/#how-it-works" },
        ],
      },
      {
        title: "Get started",
        links: [{ label: "Start free trial", href: "/signup" }],
      },
    ],
    copyright: `© ${new Date().getFullYear()} ${siteConfig.name}. All rights reserved.`,
  };
}

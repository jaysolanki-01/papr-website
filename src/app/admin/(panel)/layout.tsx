import Link from "next/link";
import { logout } from "@/lib/admin/actions-auth";
import { requireAdmin } from "@/lib/admin/auth";
import { Logo } from "@/components/ui/logo";
import { SubmitButton } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/content", label: "Site content" },
  { href: "/admin/media", label: "Media library" },
  { href: "/admin/taxonomy", label: "Authors & categories" },
  { href: "/admin/enquiries", label: "Registration enquiries" },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-border p-4 lg:sticky lg:top-0 lg:h-dvh lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between lg:block">
          <Logo />
          <span className="ml-3 text-xs text-muted lg:ml-0 lg:mt-1 lg:block">Admin</span>
        </div>
        <nav aria-label="Admin" className="mt-4 flex gap-1 overflow-x-auto lg:flex-col">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-muted hover:bg-white/5 hover:text-white">
              {n.label}
            </Link>
          ))}
          <Link href="/" target="_blank" className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-muted hover:bg-white/5 hover:text-white">
            View website ↗
          </Link>
        </nav>
        <form action={logout} className="mt-4">
          <p className="mb-2 truncate text-xs text-muted">{user.email}</p>
          <SubmitButton variant="plain" pendingText="Signing out…">Sign out</SubmitButton>
        </form>
      </aside>
      <div className="min-w-0 p-5 sm:p-8">{children}</div>
    </div>
  );
}

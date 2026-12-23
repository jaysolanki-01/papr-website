"use client";

import Link from "next/link";
import { useTransition } from "react";
import { Menu } from "@ark-ui/react/menu";
import { Portal } from "@ark-ui/react/portal";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { logout } from "@/lib/auth/actions";

/** User menu on Ark UI Menu (keyboard navigation, typeahead, focus return) with transitions.dev dropdown motion. */
export function AccountMenu({ email }: { email: string }) {
  const [pending, start] = useTransition();
  return (
    <Menu.Root positioning={{ placement: "bottom-end", gutter: 8 }} onSelect={(d) => { if (d.value === "signout") start(() => logout()); }}>
      <Menu.Trigger className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm hover:bg-white/5">
        <UserRound size={16} aria-hidden />
        <span className="hidden max-w-[16ch] truncate sm:block">{email}</span>
        <span className="sm:hidden">Account</span>
        <ChevronDown size={14} aria-hidden className="text-muted" />
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content className="t-dropdown glass z-50 min-w-52 rounded-2xl p-1.5 outline-none" style={{ background: "rgb(21 21 21 / 0.96)" }}>
            <p className="truncate px-3 pb-2 pt-1.5 text-xs text-muted">{email}</p>
            <Menu.Item value="account" asChild>
              <Link href="/account" className="flex min-h-10 items-center rounded-xl px-3 text-sm data-[highlighted]:bg-white/10">Account</Link>
            </Menu.Item>
            <Menu.Item value="signout" disabled={pending} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm data-[highlighted]:bg-white/10">
              <LogOut size={15} aria-hidden /> {pending ? "Signing out…" : "Sign out"}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

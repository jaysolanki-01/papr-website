"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Dialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { NavLink } from "@/lib/content";
import { APP_URL } from "@/config/app-url";

export function Navigation({ links }: { links: NavLink[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Primary"
        className={cn(
          "mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full px-4 pl-5 transition-all duration-500 sm:px-5",
          scrolled ? "glass" : "border border-transparent",
        )}
      >
        <Logo />
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="rounded-full px-3.5 py-2 text-sm text-muted transition-colors hover:text-white"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="hidden items-center gap-2 md:flex">
          <Link href="https://app.paprnow.in/login" className="rounded-full px-3.5 py-2 text-sm text-muted transition-colors hover:text-white">Login</Link>
          <Button href={`${APP_URL}/signup`} className="min-h-10 px-5 text-sm">
            Start free trial
          </Button>
        </div>
        <Dialog.Root open={open} onOpenChange={(d) => setOpen(d.open)} lazyMount unmountOnExit>
          <Dialog.Trigger
            className="grid size-11 place-items-center rounded-full text-white md:hidden"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </Dialog.Trigger>
          <Portal>
            <Dialog.Backdrop className="t-backdrop fixed inset-0 z-[55] bg-black/60 md:hidden" />
            <Dialog.Positioner className="fixed inset-x-3 top-3 z-[60] md:hidden">
              <Dialog.Content
                aria-label="Menu"
                className="t-panel glass mx-auto max-w-6xl rounded-3xl p-3 outline-none"
                style={{ background: "rgb(21 21 21 / 0.94)" }}
              >
                <div className="flex items-center justify-between pl-2">
                  <Logo />
                  <Dialog.CloseTrigger className="grid size-11 place-items-center rounded-full text-white" aria-label="Close menu">
                    <X size={22} />
                  </Dialog.CloseTrigger>
                </div>
                <ul className="mt-1 flex flex-col">
                  {links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-2xl px-4 text-lg font-medium text-white hover:bg-white/5">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="https://app.paprnow.in/login" onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-2xl px-4 text-lg font-medium text-white hover:bg-white/5">Login</Link>
                  </li>
                </ul>
                <Button href={`${APP_URL}/signup`} onClick={() => setOpen(false)} className="mt-2 w-full">
                  Start free trial
                </Button>
                <p className="px-2 pb-1 pt-3 text-center text-xs text-muted">7 days free. No credit card required.</p>
              </Dialog.Content>
            </Dialog.Positioner>
          </Portal>
        </Dialog.Root>
      </nav>

    </header>
  );
}

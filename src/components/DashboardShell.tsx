"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut, Globe, type LucideIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import Logo from "./Logo";
import NotificationBell from "./NotificationBell";

export type NavItem = { href: string; label: string; icon: LucideIcon; soon?: boolean };

export default function DashboardShell({
  roleLabel,
  items,
  children,
}: {
  roleLabel: string;
  items: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const user = session?.user;

  // The most specific matching link is the active one
  const activeHref = items
    .filter((i) => !i.soon && (pathname === i.href || pathname.startsWith(i.href + "/")))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  async function logout() {
    await authClient.signOut();
    router.push("/");
  }

  return (
    <div className="flex min-h-screen bg-cream">
      {open && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-charcoal/60 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-navy text-cream transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Logo />
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={22} />
          </button>
        </div>

        <p className="px-5 pb-2 pt-4 text-xs font-bold uppercase tracking-wider text-teal">{roleLabel} panel</p>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {items.map((item) => {
            const Icon = item.icon;
            if (item.soon) {
              return (
                <span key={item.href} className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-sm opacity-50">
                  <Icon size={18} /> {item.label}
                  <span className="ml-auto rounded bg-cream/20 px-2 py-0.5 text-[10px] font-bold uppercase">Soon</span>
                </span>
              );
            }
            const active = item.href === activeHref;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active ? "bg-cream text-navy" : "hover:bg-cream/10"
                }`}
              >
                <Icon size={18} /> {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-cream/20 p-3">
          <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-cream/10">
            <Globe size={18} /> Visit website
          </Link>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-cream/10">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-teal bg-cream px-4 md:px-8">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={24} className="text-navy" />
          </button>
          <h2 className="font-bold text-navy">{roleLabel} Dashboard</h2>

          <div className="ml-auto flex items-center gap-3">
            <NotificationBell />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-navy">{user?.name}</p>
              <p className="text-xs capitalize text-charcoal">{user?.role}</p>
            </div>
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt="" className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-bold text-cream">
                {user?.name?.[0]?.toUpperCase() ?? "U"}
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
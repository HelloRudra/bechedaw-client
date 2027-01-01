"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Search, ChevronDown } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import Logo from "./Logo";
import NotificationBell from "./NotificationBell";

const links = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [query, setQuery] = useState("");

  const user = session?.user;
  const role = user?.role ?? "user";

  // Account menu items depend on the role
  const menu = [
    { href: `/dashboard/${role}`, label: "Dashboard" },
    ...(role === "seller" ? [{ href: "/dashboard/seller/listings", label: "My Listings" }] : []),
    { href: role === "seller" ? "/dashboard/seller/purchases" : `/dashboard/${role}/orders`, label: "My Orders" },
    ...(role !== "admin" ? [{ href: `/dashboard/${role}/profile`, label: "Profile Settings" }] : []),
  ];

  function closeAll() {
    setMenuOpen(false);
    setDropOpen(false);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/listings?search=${encodeURIComponent(q)}` : "/listings");
    closeAll();
  }

  async function handleLogout() {
    await authClient.signOut();
    closeAll();
    router.push("/");
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const linkClass = (href: string) =>
    `text-sm font-medium transition hover:text-teal ${isActive(href) ? "text-teal" : "text-cream"}`;

  const searchBox = (
    <form onSubmit={handleSearch} className="relative w-full">
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search products..."
        className="w-full rounded-lg bg-cream py-2 pl-9 pr-3 text-sm text-charcoal outline-none focus:ring-2 focus:ring-teal"
      />
    </form>
  );

  const avatar = user?.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.image} alt="" className="h-9 w-9 rounded-full object-cover" />
  ) : (
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal font-bold text-navy">
      {user?.name?.[0]?.toUpperCase() ?? "U"}
    </span>
  );

  return (
    <header className="sticky top-0 z-50 bg-navy text-cream shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
        <Logo />

        <nav className="hidden items-center gap-5 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden w-64 lg:block">{searchBox}</div>

        <div className="hidden items-center gap-3 lg:flex">
          {user && <NotificationBell />}
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-cream/20" />
          ) : user ? (
            <div className="relative">
              <button onClick={() => setDropOpen(!dropOpen)} className="flex items-center gap-1" aria-label="Account menu">
                {avatar}
                <ChevronDown size={16} />
              </button>
              {dropOpen && (
                <>
                  <button aria-label="Close menu" className="fixed inset-0 cursor-default" onClick={() => setDropOpen(false)} />
                  <div className="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-teal bg-cream p-2 text-charcoal shadow-lg">
                    <p className="px-3 py-2 text-sm">
                      <strong className="block text-navy">{user.name}</strong>
                      {user.email}
                    </p>
                    <hr className="border-teal/40" />
                    {menu.map((m) => (
                      <Link key={m.label} href={m.href} onClick={closeAll} className="block rounded-lg px-3 py-2 text-sm hover:bg-navy hover:text-cream">
                        {m.label}
                      </Link>
                    ))}
                    <button onClick={handleLogout} className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-pink hover:bg-pink hover:text-cream">
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-light">Login</Link>
              <Link href="/register" className="rounded-lg border border-cream px-5 py-2 font-semibold transition hover:bg-cream hover:text-navy">
                Register
              </Link>
            </>
          )}
        </div>

        <button className="ml-auto lg:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {menuOpen && (
        <div className="space-y-4 border-t border-cream/20 px-4 pb-5 pt-4 lg:hidden">
          {searchBox}
          <nav className="flex flex-col gap-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={closeAll} className={linkClass(l.href)}>
                {l.label}
              </Link>
            ))}
          </nav>
          <hr className="border-cream/20" />
          {user ? (
            <div className="flex flex-col gap-3">
              {menu.map((m) => (
                <Link key={m.label} href={m.href} onClick={closeAll} className="text-sm font-medium hover:text-teal">
                  {m.label}
                </Link>
              ))}
              <button onClick={handleLogout} className="btn-light w-full">Logout</button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Link href="/login" onClick={closeAll} className="btn-light flex-1">Login</Link>
              <Link href="/register" onClick={closeAll} className="flex-1 rounded-lg border border-cream px-5 py-2 text-center font-semibold">
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import Logo from "./Logo";


const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/register", label: "Become a Seller" },
];
const importantLinks = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms & Conditions" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
    const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  // UI only for now: no data is sent anywhere
  function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMessage("Please enter a valid email");
    setMessage("Thanks for subscribing!");
    setEmail("");
  }

  const heading = "mb-4 text-lg font-semibold text-teal";
  const link = "text-sm transition hover:text-teal";

  return (
    <footer className="bg-charcoal text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="text-sm">
            A trusted community marketplace to buy and sell pre-owned goods with verified sellers and secure payments.
          </p>
          <div className="flex gap-3">
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-charcoal transition hover:bg-teal">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-charcoal transition hover:bg-teal">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
              </svg>
            </a>
          </div>
        </div>

        <div>
          <h3 className={heading}>Quick Links</h3>
          <ul className="space-y-2">
            {quickLinks.map((l) => (
              <li key={l.label}><Link href={l.href} className={link}>{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={heading}>Important</h3>
          <ul className="space-y-2">
            {importantLinks.map((l) => (
              <li key={l.label}><Link href={l.href} className={link}>{l.label}</Link></li>
            ))}
          </ul>
          <ul className="mt-5 space-y-2 text-sm">
            <li className="flex items-center gap-2"><Mail size={16} /> support@bechedaw.com</li>
            <li className="flex items-center gap-2"><Phone size={16} /> +880 1700-000000</li>
            <li className="flex items-center gap-2"><MapPin size={16} /> Dhaka, Bangladesh</li>
          </ul>
        </div>

        <div>
          <h3 className={heading}>Newsletter</h3>
          <p className="mb-3 text-sm">Get the latest listings and marketplace tips.</p>
          <form onSubmit={subscribe} className="flex gap-2">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="min-w-0 flex-1 rounded-lg bg-cream px-3 py-2 text-sm text-charcoal outline-none focus:ring-2 focus:ring-teal"
            />
            <button type="submit" className="btn-light">Join</button>
          </form>
          {message && <p className="mt-2 text-sm text-teal">{message}</p>}
        </div>
      </div>

      <div className="border-t border-cream/20 py-4 text-center text-sm">
                © {year} Bechedaw.com. All rights reserved.
      </div>
    </footer>
  );
}
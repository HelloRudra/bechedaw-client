import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, ClipboardCheck, Lock, MessageSquareHeart, Recycle, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | Bechedaw.com",
  description: "Why we built a trusted marketplace for pre-owned goods.",
};

const pillars = [
  { icon: BadgeCheck, title: "Verified sellers", text: "Every seller is reviewed by an admin before listing anything." },
  { icon: ClipboardCheck, title: "Moderated listings", text: "New and edited listings are checked before the community sees them." },
  { icon: Lock, title: "Secure payments", text: "Payments run through Stripe and are verified by our server." },
  { icon: MessageSquareHeart, title: "Honest reviews", text: "Buyers rate sellers after delivery, once per order." },
];

export default function AboutPage() {
  return (
    <main>
      <section className="bg-navy py-16 text-cream">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h1 className="text-4xl font-extrabold md:text-5xl">Second-hand, first-class trust</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-cream/90">
            Bechedaw.com brings the community&apos;s buy-and-sell activity into one safe, searchable place.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-16 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold text-navy">Why we exist</h2>
          <p className="mt-3 text-charcoal">
            Buying and selling pre-owned goods in social media groups is messy. You cannot verify sellers, find a product at
            your price, or pay safely, and nobody is accountable when something goes wrong.
          </p>
          <p className="mt-3 text-charcoal">
            We built Bechedaw.com to fix that: approved sellers, checked listings, powerful search, secure online payment and
            public reviews, all with admin oversight.
          </p>
        </div>
        <div className="grid auto-rows-fr gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2 rounded-2xl border border-teal bg-cream p-5">
            <Recycle className="text-plum" size={28} />
            <h3 className="font-bold text-navy">Give things a second life</h3>
            <p className="text-sm text-charcoal">Reusing is good for your wallet and for the planet.</p>
          </div>
          <div className="flex flex-col gap-2 rounded-2xl border border-teal bg-cream p-5">
            <Users className="text-plum" size={28} />
            <h3 className="font-bold text-navy">Built for communities</h3>
            <p className="text-sm text-charcoal">Find what you need close to home, from people you can trust.</p>
          </div>
        </div>
      </section>

      <section className="bg-teal/20 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold text-navy">How we keep it trustworthy</h2>
          <div className="mt-8 grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p) => (
              <div key={p.title} className="flex flex-col gap-3 rounded-2xl border border-teal bg-cream p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-cream"><p.icon size={24} /></span>
                <h3 className="text-lg font-bold text-navy">{p.title}</h3>
                <p className="text-sm text-charcoal">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="text-3xl font-bold text-navy">Ready to join?</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/register" className="btn-primary">Create an account</Link>
          <Link href="/listings" className="btn-outline">Browse listings</Link>
        </div>
      </section>
    </main>
  );
}

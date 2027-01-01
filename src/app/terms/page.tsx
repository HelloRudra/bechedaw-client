import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions | Bechedaw.com",
  description: "The rules for using Bechedaw.com.",
};

const sections = [
  { title: "1. Using Bechedaw.com", text: "You must provide accurate information when you register and keep your login details private. You are responsible for everything that happens under your account." },
  { title: "2. Buyers", text: "Buyers pay through our secure checkout. Orders move from confirmed to shipped to delivered. Please mark an order as delivered only when you have received the item." },
  { title: "3. Sellers", text: "Sellers must be approved by an admin before listing. Listings must be honest about the item, its condition and its price. Every new or edited listing is reviewed before it appears." },
  { title: "4. Prohibited items", text: "You may not list illegal, stolen, counterfeit or dangerous items, or anything that breaks the law in Bangladesh. We may remove any listing without notice." },
  { title: "5. Payments and refunds", text: "Payments are processed by Stripe. If an item is no longer available after payment, the payment is refunded. Admins may refund orders in cases of fraud or disputes." },
  { title: "6. Reviews", text: "Reviews must be honest and respectful. A buyer may review an order once, after delivery. Abusive or fraudulent reviews are removed." },
  { title: "7. Enforcement", text: "We may ban users or suspend sellers who break these rules or harm the community." },
  { title: "8. Changes", text: "We may update these terms. Continuing to use the site means you accept the updated terms." },
];

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-bold text-navy">Terms and Conditions</h1>
      <p className="mb-8 mt-2 text-charcoal">Sample terms for this demo project. They are not legal advice.</p>
      <div className="space-y-6">
        {sections.map((s) => (
          <section key={s.title} className="rounded-2xl border border-teal bg-cream p-5">
            <h2 className="text-lg font-bold text-navy">{s.title}</h2>
            <p className="mt-1 text-charcoal">{s.text}</p>
          </section>
        ))}
      </div>
    </main>
  );
}

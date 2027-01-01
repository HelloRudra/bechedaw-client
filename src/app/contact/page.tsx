import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact | Bechedaw.com",
  description: "Questions about buying, selling or your account? Get in touch.",
};

const info = [
  { icon: Mail, label: "Email", value: "support@bechedaw.com" },
  { icon: Phone, label: "Phone", value: "+880 1700-000000" },
  { icon: MapPin, label: "Address", value: "Dhaka, Bangladesh" },
  { icon: Clock, label: "Hours", value: "Sat to Thu, 10 AM to 6 PM" },
];

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold text-navy">Contact us</h1>
      <p className="mb-10 mt-2 max-w-xl text-charcoal">Questions about buying, selling or your account? Send us a message.</p>

      <div className="grid gap-8 md:grid-cols-[1fr_1.2fr]">
        <div className="grid auto-rows-fr gap-4">
          {info.map((i) => (
            <div key={i.label} className="flex items-center gap-4 rounded-2xl border border-teal bg-cream p-5">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-cream"><i.icon size={22} /></span>
              <div>
                <p className="text-sm text-charcoal">{i.label}</p>
                <p className="font-semibold text-navy">{i.value}</p>
              </div>
            </div>
          ))}
        </div>
        <ContactForm />
      </div>
    </main>
  );
}

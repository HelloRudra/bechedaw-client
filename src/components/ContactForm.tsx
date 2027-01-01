"use client";

import { useState } from "react";
import { toast } from "sonner";

type Values = { name: string; email: string; message: string };

export default function ContactForm() {
  const [v, setV] = useState<Values>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Values>>({});

  function set(field: keyof Values, value: string) {
    setV((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: undefined }));
  }

  // Demo form: nothing is sent to a server
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const found: Partial<Values> = {};
    if (v.name.trim().length < 2) found.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) found.email = "Enter a valid email";
    if (v.message.trim().length < 10) found.message = "Write at least 10 characters";
    setErrors(found);
    if (Object.keys(found).length > 0) return toast.error("Please fix the highlighted fields");

    toast.success("Thanks for reaching out! We will get back to you soon.");
    setV({ name: "", email: "", message: "" });
  }

  const box = (err?: string) =>
    `w-full rounded-lg border bg-cream px-4 py-2 text-charcoal outline-none focus:border-navy ${err ? "border-pink" : "border-teal"}`;

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-teal bg-cream p-6">
      <div>
        <label className="mb-1 block text-sm font-semibold text-navy">Name</label>
        <input className={box(errors.name)} value={v.name} onChange={(e) => set("name", e.target.value)} />
        {errors.name && <p className="mt-1 text-sm font-medium text-pink">{errors.name}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-semibold text-navy">Email</label>
        <input className={box(errors.email)} type="email" value={v.email} onChange={(e) => set("email", e.target.value)} />
        {errors.email && <p className="mt-1 text-sm font-medium text-pink">{errors.email}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-semibold text-navy">Message</label>
        <textarea className={box(errors.message)} rows={5} value={v.message} onChange={(e) => set("message", e.target.value)} maxLength={1000} />
        {errors.message && <p className="mt-1 text-sm font-medium text-pink">{errors.message}</p>}
      </div>
      <button type="submit" className="btn-primary w-full">Send message</button>
    </form>
  );
}

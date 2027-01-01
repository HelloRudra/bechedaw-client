"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { formatDate } from "@/lib/format";
import ImageUploader from "./ImageUploader";

type SessionUser = NonNullable<ReturnType<typeof authClient.useSession>["data"]>["user"];

export default function ProfileForm({ seller }: { seller?: boolean }) {
  const { data, isPending } = authClient.useSession();
  if (isPending || !data) return <div className="h-96 max-w-2xl animate-pulse rounded-2xl bg-teal/30" />;
  return <Form key={data.user.id} user={data.user} seller={seller} />;
}

function Form({ user, seller }: { user: SessionUser; seller?: boolean }) {
  const [v, setV] = useState({
    name: user.name ?? "",
    image: user.image ?? "",
    phone: user.phone ?? "",
    address: user.address ?? "",
    businessName: user.businessName ?? "",
    businessDescription: user.businessDescription ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  function set(field: keyof typeof v, value: string) {
    setV((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: "" }));
  }

  function validate() {
    const e: Record<string, string> = {};
    if (v.name.trim().length < 2) e.name = "Name must be at least 2 characters";
    if (v.phone.trim() && !/^\+?[\d\s-]{7,16}$/.test(v.phone.trim())) e.phone = "Enter a valid phone number";
    if (v.address.length > 200) e.address = "Address is too long";
    if (seller) {
      if (v.businessName.trim().length < 2) e.businessName = "Business name must be at least 2 characters";
      if (v.businessDescription.trim().length < 20) e.businessDescription = "Describe your business in at least 20 characters";
    }
    return e;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return toast.error("Please fix the highlighted fields");

    setSaving(true);
    const { error } = await authClient.updateUser({
      name: v.name.trim(),
      image: v.image || null,
      phone: v.phone.trim(),
      address: v.address.trim(),
      ...(seller ? { businessName: v.businessName.trim(), businessDescription: v.businessDescription.trim() } : {}),
    });
    setSaving(false);

    if (error) return toast.error(error.message ?? "Could not save your profile");
    toast.success("Profile updated");
  }

  const box = (err?: string) =>
    `w-full rounded-lg border bg-cream px-4 py-2 text-charcoal outline-none focus:border-navy ${err ? "border-pink" : "border-teal"}`;
  const label = "mb-1 block text-sm font-semibold text-navy";
  const errorText = "mt-1 text-sm font-medium text-pink";

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold text-navy">Profile</h1>
      <p className="mb-6 mt-1 text-charcoal">
        {user.email} · <span className="capitalize">{user.role}</span> · Member since {formatDate(new Date(user.createdAt).toISOString())}
      </p>

      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-teal bg-cream p-6 md:p-8">
        <div>
          <label className={label}>Profile photo</label>
          <ImageUploader value={v.image ? [v.image] : []} onChange={(urls) => set("image", urls[0] ?? "")} onBusyChange={setUploading} max={1} />
        </div>

        <div>
          <label className={label}>Full name</label>
          <input className={box(errors.name)} value={v.name} onChange={(e) => set("name", e.target.value)} maxLength={80} />
          {errors.name && <p className={errorText}>{errors.name}</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={label}>Phone</label>
            <input className={box(errors.phone)} value={v.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+880 1XXX-XXXXXX" />
            {errors.phone && <p className={errorText}>{errors.phone}</p>}
          </div>
          <div>
            <label className={label}>Email</label>
            <input className={`${box()} opacity-70`} value={user.email} disabled />
          </div>
        </div>

        <div>
          <label className={label}>Address</label>
          <textarea className={box(errors.address)} rows={2} value={v.address} onChange={(e) => set("address", e.target.value)} maxLength={200} />
          {errors.address && <p className={errorText}>{errors.address}</p>}
        </div>

        {seller && (
          <>
            <div>
              <label className={label}>Business name</label>
              <input className={box(errors.businessName)} value={v.businessName} onChange={(e) => set("businessName", e.target.value)} maxLength={80} />
              {errors.businessName && <p className={errorText}>{errors.businessName}</p>}
            </div>
            <div>
              <label className={label}>Business description</label>
              <textarea className={box(errors.businessDescription)} rows={4} value={v.businessDescription} onChange={(e) => set("businessDescription", e.target.value)} maxLength={500} />
              {errors.businessDescription && <p className={errorText}>{errors.businessDescription}</p>}
            </div>
          </>
        )}

        <button type="submit" disabled={saving || uploading} className="btn-primary">
          {saving ? "Saving..." : uploading ? "Uploading photo..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}

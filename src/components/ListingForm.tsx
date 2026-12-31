"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiGet, apiSend, ApiRequestError } from "@/lib/api";
import { CONDITIONS } from "@/lib/format";
import type { Category } from "@/lib/types";
import ImageUploader from "./ImageUploader";

export type ListingFormValues = {
  title: string;
  description: string;
  price: string;
  categoryId: string;
  condition: string;
  location: string;
  images: string[];
};

type Errors = Partial<Record<keyof ListingFormValues, string>>;

const empty: ListingFormValues = {
  title: "", description: "", price: "", categoryId: "", condition: "", location: "", images: [],
};

// Same rules as the server. The server checks again, because forms can be bypassed.
function validate(v: ListingFormValues): Errors {
  const e: Errors = {};
  const title = v.title.trim().length;
  const description = v.description.trim().length;
  const price = Number(v.price);

  if (title < 5) e.title = "Title must be at least 5 characters";
  else if (title > 120) e.title = "Title is too long (max 120)";

  if (description < 20) e.description = "Description must be at least 20 characters";
  else if (description > 2000) e.description = "Description is too long (max 2000)";

  if (!v.price || Number.isNaN(price) || price <= 0) e.price = "Enter a price greater than 0";
  if (!v.categoryId) e.categoryId = "Select a category";
  if (!v.condition) e.condition = "Select the condition";
  if (v.location.trim().length < 2) e.location = "Location is required";
  if (v.images.length < 1) e.images = "Add at least one photo";
  return e;
}

export default function ListingForm({
  mode,
  listingId,
  initial,
}: {
  mode: "create" | "edit";
  listingId?: string;
  initial?: Partial<ListingFormValues>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<ListingFormValues>({ ...empty, ...initial });
  const [errors, setErrors] = useState<Errors>({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiGet<{ data: Category[] }>("/api/categories")
      .then((r) => setCategories(r.data))
      .catch(() => toast.error("Could not load categories"));
  }, []);

  function set<K extends keyof ListingFormValues>(field: K, value: ListingFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSubmitting(true);
    const body = {
      title: values.title.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      categoryId: values.categoryId,
      condition: values.condition,
      location: values.location.trim(),
      images: values.images,
    };

    try {
      if (mode === "create") await apiSend("POST", "/api/listings", body);
      else await apiSend("PATCH", `/api/listings/${listingId}`, body);

      toast.success(mode === "create" ? "Listing submitted for approval" : "Listing updated and sent for re-approval");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      // Show the server's per-field messages under the matching inputs
      if (err instanceof ApiRequestError && err.errors.length > 0) {
        const mapped: Errors = {};
        err.errors.forEach((x) => {
          const key = x.field.split(".")[0] as keyof ListingFormValues;
          if (!mapped[key]) mapped[key] = x.message;
        });
        setErrors(mapped);
      }
      toast.error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  const box = (error?: string) =>
    `w-full rounded-lg border bg-cream px-4 py-2 text-charcoal outline-none focus:border-navy ${error ? "border-pink" : "border-teal"}`;
  const label = "mb-1 block text-sm font-semibold text-navy";
  const errorText = "mt-1 text-sm font-medium text-pink";

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-teal bg-cream p-5 md:p-8">
      <div>
        <label className={label}>Title</label>
        <input className={box(errors.title)} value={values.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Used iPhone 12, 128GB" maxLength={120} />
        {errors.title && <p className={errorText}>{errors.title}</p>}
      </div>

      <div>
        <label className={label}>Description</label>
        <textarea className={box(errors.description)} rows={5} value={values.description} onChange={(e) => set("description", e.target.value)} placeholder="Condition, age, what is included, reason for selling..." maxLength={2000} />
        {errors.description && <p className={errorText}>{errors.description}</p>}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className={label}>Category</label>
          <select className={box(errors.categoryId)} value={values.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          {errors.categoryId && <p className={errorText}>{errors.categoryId}</p>}
        </div>

        <div>
          <label className={label}>Condition</label>
          <select className={box(errors.condition)} value={values.condition} onChange={(e) => set("condition", e.target.value)}>
            <option value="">Select condition</option>
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          {errors.condition && <p className={errorText}>{errors.condition}</p>}
        </div>

        <div>
          <label className={label}>Price (৳)</label>
          <input className={box(errors.price)} type="number" min={1} step="any" value={values.price} onChange={(e) => set("price", e.target.value)} placeholder="e.g. 25000" />
          {errors.price && <p className={errorText}>{errors.price}</p>}
        </div>

        <div>
          <label className={label}>Location</label>
          <input className={box(errors.location)} value={values.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Dhaka" maxLength={100} />
          {errors.location && <p className={errorText}>{errors.location}</p>}
        </div>
      </div>

      <div>
        <label className={label}>Photos</label>
        <ImageUploader value={values.images} onChange={(urls) => set("images", urls)} onBusyChange={setUploading} error={errors.images} />
      </div>

      <p className="rounded-lg bg-teal/20 p-3 text-sm text-charcoal">
        Every new or edited listing is reviewed by an admin before it appears in the marketplace.
      </p>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={submitting || uploading} className="btn-primary">
          {submitting ? "Saving..." : uploading ? "Uploading photos..." : mode === "create" ? "Submit for approval" : "Save changes"}
        </button>
        <Link href="/dashboard/seller/listings" className="btn-outline">Cancel</Link>
      </div>
    </form>
  );
}